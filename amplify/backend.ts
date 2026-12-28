import { defineBackend } from '@aws-amplify/backend';
import { storage } from './storage/resource';

/**
 * GreatStack AWS Amplify Gen 2 Backend Definition.
 * Auth is handled by Clerk and the database is handled by Supabase Postgres.
 * Amplify here manages S3 storage only (`syllabus-docs/*`, `rubrics/*`,
 * `answer-sheets/{entity_id}/*`).
 */
export const backend = defineBackend({
  storage,
});
