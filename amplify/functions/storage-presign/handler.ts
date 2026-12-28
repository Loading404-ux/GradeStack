/**
 * Server-side S3 upload key validator & presign contract.
 * Enforces Clerk identity + Supabase role checks because Cognito is NOT used.
 *
 * Required env vars in deployed Lambda:
 *   GREATSTACK_BUCKET_NAME
 *   (Uses AWS SDK S3Client + getSignedUrl at deploy time.)
 */
export type UploadScope = 'SYLLABUS' | 'RUBRIC' | 'ANSWER_SHEET';

export interface PresignRequest {
  scope: UploadScope;
  courseCode: string;
  fileName: string;
  contentType: string;
  clerkUserId: string;
  userRole: 'STUDENT' | 'FACULTY';
}

export interface PresignValidationResult {
  s3Key: string;
  bucket: string;
  contentType: string;
  expiresInSeconds: number;
}

const ALLOWED_PDF = 'application/pdf';
const ALLOWED_IMAGE_PREFIX = 'image/';

export function sanitizeFileName(raw: string): string {
  return raw
    .replace(/\\/g, '/')
    .split('/')
    .pop()!
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
}

export function buildAuthorizedS3Key(req: PresignRequest): PresignValidationResult {
  if (!req.clerkUserId || req.clerkUserId.includes('..')) {
    throw new Error('Unauthorized: missing or invalid Clerk user id.');
  }

  const safeCourse = req.courseCode.replace(/[^A-Za-z0-9_-]/g, '').toUpperCase();
  const safeName = sanitizeFileName(req.fileName);

  if (!safeName || safeName.includes('..')) {
    throw new Error('Invalid file name.');
  }

  if (req.scope === 'SYLLABUS' || req.scope === 'RUBRIC') {
    if (req.userRole !== 'FACULTY') {
      throw new Error('Forbidden: FACULTY role required for syllabus and rubric uploads.');
    }
    if (req.contentType !== ALLOWED_PDF) {
      throw new Error('Only application/pdf is allowed for syllabus and rubric documents.');
    }
    const prefix = req.scope === 'RUBRIC' ? 'rubrics' : 'syllabus-docs';
    return {
      s3Key: `${prefix}/${safeCourse}/${safeName}`,
      bucket: process.env.GREATSTACK_BUCKET_NAME ?? 'greatstack-storage',
      contentType: req.contentType,
      expiresInSeconds: 300,
    };
  }

  if (
    req.contentType !== ALLOWED_PDF &&
    !req.contentType.startsWith(ALLOWED_IMAGE_PREFIX)
  ) {
    throw new Error('Only PDF or image scans are allowed for handwritten answer sheets.');
  }

  return {
    s3Key: `answer-sheets/${req.clerkUserId}/${safeCourse}/${Date.now()}_${safeName}`,
    bucket: process.env.GREATSTACK_BUCKET_NAME ?? 'greatstack-storage',
    contentType: req.contentType,
    expiresInSeconds: 300,
  };
}
