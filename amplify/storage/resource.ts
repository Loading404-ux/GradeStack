import { defineStorage } from '@aws-amplify/backend';

/**
 * Private IAM-only S3 bucket for GreatStack.
 * Auth is handled by Clerk (not Amazon Cognito), so no Cognito `access` rules
 * are attached here. All uploads and downloads are gated through server-side
 * Lambda / Edge Functions that verify the Clerk JWT, check `user_profiles.role`
 * in Supabase, enforce prefix policies (`syllabus-docs/*`, `rubrics/*`,
 * `answer-sheets/{clerk_user_id}/*`), and mint short-lived presigned URLs.
 */
export const storage = defineStorage({
  name: 'greatstackStorage',
});
