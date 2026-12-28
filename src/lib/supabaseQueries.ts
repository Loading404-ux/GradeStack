import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Difficulty,
  FolderCategory,
  FolderGroup,
  ProgressStatus,
  StreakDay,
} from '../types';

interface FolderRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: FolderCategory;
  order_index: number;
  semester: number | null;
}

interface ProblemRow {
  id: string;
  folder_id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  statement_markdown: string;
  hints_json: string[] | null;
  sample_tests_json: unknown[];
  order_index: number;
}

interface ProgressRow {
  problem_id: string;
  status: ProgressStatus;
}

interface StreakRow {
  date: string;
  unique_solved_count: number;
}

/**
 * Fetches public folder/problem metadata plus the caller's own progress and streaks.
 * Never queries `problem_hidden_tests` (isolated server-only table).
 */
export async function fetchDashboardData(
  supabase: SupabaseClient,
): Promise<{ folders: FolderGroup[]; streakDays: StreakDay[] }> {
  const [foldersRes, problemsRes, progressRes, streaksRes] = await Promise.all([
    supabase
      .from('folders')
      .select('id, slug, title, description, category, order_index, semester')
      .order('order_index', { ascending: true }),
    supabase
      .from('problems')
      .select(
        'id, folder_id, slug, title, difficulty, statement_markdown, hints_json, sample_tests_json, order_index',
      )
      .order('order_index', { ascending: true }),
    supabase.from('user_progress').select('problem_id, status'),
    supabase
      .from('daily_streaks')
      .select('date, unique_solved_count')
      .order('date', { ascending: true })
      .limit(84),
  ]);

  if (foldersRes.error || problemsRes.error) {
    throw foldersRes.error ?? problemsRes.error;
  }

  const progressMap = new Map<string, ProgressStatus>();
  for (const row of (progressRes.data ?? []) as ProgressRow[]) {
    progressMap.set(row.problem_id, row.status);
  }

  const folders: FolderGroup[] = ((foldersRes.data ?? []) as FolderRow[]).map(
    (folder) => ({
      id: folder.id,
      slug: folder.slug,
      title: folder.title,
      description: folder.description ?? '',
      category: folder.category,
      semester: folder.semester ?? undefined,
      problems: ((problemsRes.data ?? []) as ProblemRow[])
        .filter((p) => p.folder_id === folder.id)
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          difficulty: p.difficulty,
          status: progressMap.get(p.id) ?? 'UNSOLVED',
          hints: Array.isArray(p.hints_json) ? p.hints_json : [],
          statementPreview: p.statement_markdown.slice(0, 140),
          sampleTestCount: Array.isArray(p.sample_tests_json)
            ? p.sample_tests_json.length
            : 0,
        })),
    }),
  );

  const streakDays: StreakDay[] = ((streaksRes.data ?? []) as StreakRow[]).map(
    (row) => ({
      date: row.date,
      uniqueSolvedCount: row.unique_solved_count,
    }),
  );

  return { folders, streakDays };
}
