import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Clerk `user.created` / `user.updated` Webhook Handler.
 * Verifies Svix webhook signatures using CLERK_WEBHOOK_SECRET and upserts
 * public.user_profiles using the server-only SUPABASE_SERVICE_ROLE_KEY.
 *
 * Security invariants:
 * - Always assigns role = 'STUDENT' on user creation (never trusts client input).
 * - Uses Svix HMAC-SHA256 verification with constant-time comparison.
 */
interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    username?: string | null;
    image_url?: string | null;
    primary_email_address_id?: string | null;
    email_addresses?: Array<{ id: string; email_address: string }>;
  };
}

export interface WebhookRequest {
  rawBody: string;
  headers: Record<string, string | undefined>;
}

function inferBatchYear(email: string): number | null {
  const match = email.trim().match(/^(\d{2})\d+@kiit\.ac\.in$/i);
  if (!match) return null;
  return 2000 + parseInt(match[1], 10);
}

export function verifySvixSignature(
  rawBody: string,
  headers: Record<string, string | undefined>,
  secret: string,
): boolean {
  const svixId = headers['svix-id'] ?? headers['Svix-Id'];
  const svixTimestamp = headers['svix-timestamp'] ?? headers['Svix-Timestamp'];
  const svixSignature = headers['svix-signature'] ?? headers['Svix-Signature'];

  if (!svixId || !svixTimestamp || !svixSignature) return false;

  const secretKey = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const keyBytes = Buffer.from(secretKey, 'base64');
  const signedPayload = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expected = createHmac('sha256', keyBytes)
    .update(signedPayload)
    .digest('base64');

  const candidates = svixSignature
    .split(' ')
    .map((part) => part.split(',')[1])
    .filter((v): v is string => Boolean(v));

  return candidates.some((sig) => {
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

export async function handler(req: WebhookRequest) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!webhookSecret || !supabaseUrl || !serviceKey) {
    throw new Error(
      'Missing CLERK_WEBHOOK_SECRET, SUPABASE_URL, or SUPABASE_SERVICE_ROLE_KEY.',
    );
  }

  if (!verifySvixSignature(req.rawBody, req.headers, webhookSecret)) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Invalid webhook signature' }) };
  }

  const event = JSON.parse(req.rawBody) as ClerkWebhookEvent;
  if (event.type !== 'user.created' && event.type !== 'user.updated') {
    return { statusCode: 200, body: JSON.stringify({ ignored: event.type }) };
  }

  const { data } = event;
  const primaryEmail =
    data.email_addresses?.find((e) => e.id === data.primary_email_address_id)
      ?.email_address ?? data.email_addresses?.[0]?.email_address;

  if (!primaryEmail) {
    return { statusCode: 400, body: JSON.stringify({ error: 'User has no email address' }) };
  }

  const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ').trim();
  const displayName = fullName || data.username || primaryEmail.split('@')[0];
  const domain = primaryEmail.split('@')[1]?.toLowerCase() ?? null;
  const batchYear = inferBatchYear(primaryEmail);

  const payload: Record<string, unknown> = {
    clerk_user_id: data.id,
    email: primaryEmail,
    display_name: displayName,
    college_domain: domain,
    batch_year: batchYear,
    avatar_url: data.image_url?.startsWith('https://') ? data.image_url : null,
    updated_at: new Date().toISOString(),
  };

  // Assign STUDENT strictly on initial creation so faculty promotions aren't overwritten
  if (event.type === 'user.created') {
    payload.role = 'STUDENT';
    payload.timezone = 'Asia/Kolkata';
  }

  const res = await fetch(`${supabaseUrl}/rest/v1/user_profiles`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: `Supabase upsert failed (${res.status})` }),
    };
  }

  return { statusCode: 200, body: JSON.stringify({ ok: true, clerkUserId: data.id }) };
}
