/**
 * Phase 2 RAG PDF Ingestion Lambda Handler.
 * Chunks extracted syllabus/rubric PDF pages, generates 768-dim embeddings via
 * Gemini text-embedding-004, and stores rows in Supabase pgvector using the
 * server-only SUPABASE_SERVICE_ROLE_KEY.
 */
export interface PageInput {
  pageNumber: number;
  sectionTitle?: string;
  text: string;
}

export interface IngestRequest {
  courseCode: string;
  courseTitle: string;
  docType: 'SYLLABUS' | 'RUBRIC';
  s3Key: string;
  uploadedBy: string;
  pages: PageInput[];
}

export interface TextChunk {
  pageNumber: number;
  sectionTitle: string | null;
  content: string;
}

const DEFAULT_CHUNK_CHARS = 900;
const DEFAULT_OVERLAP_CHARS = 150;

export function assertValidDocPrefix(docType: 'SYLLABUS' | 'RUBRIC', s3Key: string): void {
  if (!s3Key || s3Key.includes('..')) {
    throw new Error('Invalid s3Key: path traversal is not allowed.');
  }
  if (docType === 'SYLLABUS' && !s3Key.startsWith('syllabus-docs/')) {
    throw new Error('SYLLABUS documents must use the syllabus-docs/ S3 prefix.');
  }
  if (docType === 'RUBRIC' && !s3Key.startsWith('rubrics/')) {
    throw new Error('RUBRIC documents must use the rubrics/ S3 prefix.');
  }
}

export function chunkPages(
  pages: PageInput[],
  chunkSize = DEFAULT_CHUNK_CHARS,
  overlap = DEFAULT_OVERLAP_CHARS,
): TextChunk[] {
  const chunks: TextChunk[] = [];
  for (const page of pages) {
    const cleaned = page.text.replace(/\s+/g, ' ').trim();
    if (!cleaned) continue;

    let start = 0;
    while (start < cleaned.length) {
      const end = Math.min(cleaned.length, start + chunkSize);
      chunks.push({
        pageNumber: page.pageNumber,
        sectionTitle: page.sectionTitle ?? null,
        content: cleaned.slice(start, end),
      });
      if (end >= cleaned.length) break;
      start = Math.max(start + 1, end - overlap);
    }
  }
  return chunks;
}

export async function generateGeminiEmbedding(
  text: string,
  apiKey: string,
): Promise<number[]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: { parts: [{ text }] },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini embedding request failed (${res.status}).`);
  }

  const json = (await res.json()) as { embedding?: { values?: number[] } };
  const values = json.embedding?.values;
  if (!values || values.length !== 768) {
    throw new Error('Expected 768-dimensional embedding from Gemini.');
  }
  return values;
}

export async function handler(event: IngestRequest) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!geminiKey || !supabaseUrl || !serviceKey) {
    throw new Error('Missing GEMINI_API_KEY, SUPABASE_URL, or SUPABASE_SERVICE_ROLE_KEY.');
  }

  assertValidDocPrefix(event.docType, event.s3Key);
  const chunks = chunkPages(event.pages);
  if (chunks.length === 0) {
    return { ok: false, reason: 'No extractable text chunks found.' };
  }

  // Upsert course_documents row via Supabase REST using service role
  const docRes = await fetch(`${supabaseUrl}/rest/v1/course_documents`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation,resolution=merge-duplicates',
    },
    body: JSON.stringify({
      course_code: event.courseCode,
      course_title: event.courseTitle,
      doc_type: event.docType,
      s3_key: event.s3Key,
      uploaded_by: event.uploadedBy,
      page_count: event.pages.length,
      ingested_at: new Date().toISOString(),
    }),
  });

  if (!docRes.ok) {
    throw new Error(`Failed to upsert course_documents (${docRes.status}).`);
  }

  const [docRow] = (await docRes.json()) as Array<{ id: string }>;
  const rowsToInsert = [];

  for (const chunk of chunks) {
    const embedding = await generateGeminiEmbedding(chunk.content, geminiKey);
    rowsToInsert.push({
      document_id: docRow.id,
      page_number: chunk.pageNumber,
      section_title: chunk.sectionTitle,
      content: chunk.content,
      embedding,
    });
  }

  const chunkRes = await fetch(`${supabaseUrl}/rest/v1/document_chunks`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(rowsToInsert),
  });

  if (!chunkRes.ok) {
    throw new Error(`Failed to insert document_chunks (${chunkRes.status}).`);
  }

  return {
    ok: true,
    documentId: docRow.id,
    chunksIndexed: rowsToInsert.length,
  };
}
