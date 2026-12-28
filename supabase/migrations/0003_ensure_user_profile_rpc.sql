-- Safe self-provisioning RPC for Clerk sign-in on localhost or production
-- (no webhook deployment required for user_profiles row creation).
--
-- Security invariants:
-- - Reads clerk_user_id STRICTLY from auth.jwt() ->> 'sub' (cannot spoof another user).
-- - Always sets role = 'STUDENT' on first insert (never trusts client input).
-- - Never overwrites existing rows or promoted FACULTY roles (ON CONFLICT DO NOTHING).

create or replace function public.ensure_user_profile(
  p_email text,
  p_display_name text,
  p_avatar_url text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id text;
  v_domain text;
  v_batch_year integer;
begin
  v_user_id := public.clerk_user_id();
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  v_domain := nullif(lower(split_part(p_email, '@', 2)), '');
  if p_email ~* '^[0-9]{2}[0-9]+@kiit\.ac\.in$' then
    v_batch_year := 2000 + substring(p_email from '^([0-9]{2})')::integer;
  end if;

  insert into public.user_profiles (
    clerk_user_id,
    email,
    display_name,
    role,
    college_domain,
    batch_year,
    timezone,
    avatar_url
  )
  values (
    v_user_id,
    p_email,
    coalesce(nullif(trim(p_display_name), ''), split_part(p_email, '@', 1)),
    'STUDENT',
    v_domain,
    v_batch_year,
    'Asia/Kolkata',
    case when p_avatar_url ~* '^https://' then p_avatar_url else null end
  )
  on conflict (clerk_user_id) do nothing;
end;
$$;

revoke execute on function public.ensure_user_profile(text, text, text) from public, anon;
grant execute on function public.ensure_user_profile(text, text, text) to authenticated;
