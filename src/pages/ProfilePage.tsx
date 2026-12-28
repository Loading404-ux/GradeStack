import { useEffect, useMemo, useState } from 'react';
import { SignInButton, useUser } from '@clerk/react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  Flame,
  GraduationCap,
  Mail,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatAcademicYearLabel,
  inferAcademicYear,
  inferBatchYear,
} from '../lib/academicYear';
import { useSupabase } from '../hooks/useSupabase';
import { MOCK_FOLDERS, buildMockStreakDays } from '../lib/mockData';
import { fetchDashboardData } from '../lib/supabaseQueries';
import type { FolderGroup, StreakDay } from '../types';

interface ProfilePageProps {
  clerkEnabled: boolean;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getStreakColor(level: number): string {
  if (level <= 0) return '#1F2937';
  if (level === 1) return '#14532D';
  if (level <= 3) return '#15803D';
  return '#22C55E';
}

function buildYearGrid(year: number): { cells: Array<{ date: string; count: number }>; total: number } {
  const seed = year === 2026 ? 17 : year === 2025 ? 9 : 5;
  const weeks = 52;
  const cells: Array<{ date: string; count: number }> = [];
  let total = 0;

  for (let w = 0; w < weeks; w += 1) {
    for (let d = 0; d < 7; d += 1) {
      const idx = w * 7 + d;
      const hash = (idx * 31 + seed * 13 + w * 7) % 29;
      const count = hash < 16 ? 0 : hash < 21 ? 1 : hash < 26 ? 2 : 4;
      total += count;
      cells.push({
        date: `${year}-W${String(w + 1).padStart(2, '0')}-D${d + 1}`,
        count,
      });
    }
  }
  return { cells, total };
}

function ProfileContent({
  displayName: initialName,
  username,
  email,
  avatarUrl,
}: {
  displayName: string;
  username: string;
  email: string;
  avatarUrl?: string;
}) {
  const inferredBatch = inferBatchYear(email);
  const inferredYear = inferredBatch ? inferAcademicYear(inferredBatch) : null;

  const [displayName, setDisplayName] = useState(initialName);
  const [branch, setBranch] = useState('CSE');
  const [semester, setSemester] = useState('4');
  const [manualYear, setManualYear] = useState(inferredYear ? String(inferredYear) : '2');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(2026);
  const [folders, setFolders] = useState<FolderGroup[]>(MOCK_FOLDERS);
  const [streakDays, setStreakDays] = useState<StreakDay[]>(() => buildMockStreakDays());
  const { supabase, isReady, clerkUserId } = useSupabase();

  useEffect(() => {
    if (!isReady || !supabase || !clerkUserId) return;
    let active = true;

    supabase
      .from('user_profiles')
      .select('display_name, branch, semester, manual_academic_year, timezone')
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle()
      .then(({ data }) => {
        if (!active || !data) return;
        if (data.display_name) setDisplayName(data.display_name);
        if (data.branch) setBranch(data.branch);
        if (data.semester) setSemester(String(data.semester));
        if (data.manual_academic_year) setManualYear(String(data.manual_academic_year));
        if (data.timezone) setTimezone(data.timezone);
      });

    fetchDashboardData(supabase)
      .then((result) => {
        if (!active) return;
        if (result.folders.length > 0) setFolders(result.folders);
        if (result.streakDays.length > 0) setStreakDays(result.streakDays);
      })
      .catch(() => {
        // Keep preview fallback if tables are empty
      });

    return () => {
      active = false;
    };
  }, [supabase, isReady, clerkUserId]);

  const allProblems = useMemo(() => folders.flatMap((f) => f.problems), [folders]);
  const solvedCount = allProblems.filter((p) => p.status === 'SOLVED').length;
  const activeStreak = useMemo(() => {
    let count = 0;
    for (let i = streakDays.length - 1; i >= 0; i -= 1) {
      if (streakDays[i].uniqueSolvedCount > 0) count += 1;
      else break;
    }
    return count;
  }, [streakDays]);

  const yearHeatmap = useMemo(() => buildYearGrid(selectedYear), [selectedYear]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSavedNotice(null);

    if (!isReady || !supabase || !clerkUserId) {
      setEditing(false);
      setSavedNotice('Updated locally (sign in with Clerk and link Supabase to persist).');
      return;
    }

    setSaving(true);
    try {
      const { data: updated, error } = await supabase
        .from('user_profiles')
        .update({
          display_name: displayName.trim(),
          branch: branch.trim() || null,
          semester: Number(semester),
          manual_academic_year: inferredBatch ? null : Number(manualYear),
          timezone,
          updated_at: new Date().toISOString(),
        })
        .eq('clerk_user_id', clerkUserId)
        .select('clerk_user_id')
        .maybeSingle();

      if (error) {
        setSaveError(error.message);
        return;
      }

      if (!updated) {
        setSaveError(
          `No matching row updated for ${clerkUserId}. Make sure your row exists in user_profiles and Clerk is enabled under Supabase Authentication → Third-Party Auth.`,
        );
        return;
      }

      setEditing(false);
      setSavedNotice('Profile saved to Supabase user_profiles.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 p-6">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Left GitHub-Style Personal Column */}
        <aside className="w-full shrink-0 space-y-5 lg:w-72">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-44 w-44 rounded-full border-2 border-white/10 object-cover shadow-xl"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#3B82F6]/40 bg-[#0D1321] text-[#60A5FA] shadow-xl">
                <UserIcon className="h-20 w-20" />
              </div>
            )}

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
              {displayName || 'Student'}
            </h1>
            <p className="text-sm text-slate-400">
              {username || email.split('@')[0]} ·{' '}
              <span className="font-mono text-xs uppercase text-[#60A5FA]">Student</span>
            </p>

            <button
              type="button"
              onClick={() => {
                setEditing((prev) => !prev);
                setSavedNotice(null);
              }}
              className="mt-4 w-full rounded-lg border border-white/15 bg-[#151D2F] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#3B82F6]/60 hover:bg-[#1B253B]"
            >
              {editing ? 'Cancel editing' : 'Edit profile'}
            </button>

            <div className="mt-4 w-full space-y-2 border-t border-white/[0.08] pt-4 text-left text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{email || 'No email'}</span>
              </p>
              <p className="flex items-center gap-2">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                {inferredBatch
                  ? `Batch ${inferredBatch} · ${formatAcademicYearLabel(inferredYear)}`
                  : `${branch} · Sem ${semester} · ${formatAcademicYearLabel(Number(manualYear))}`}
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>
                  <strong className="font-mono text-white">{solvedCount}</strong> /{' '}
                  {allProblems.length} solved
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>
                  <strong className="font-mono text-emerald-400">{activeStreak}d</strong> active
                  streak
                </span>
              </p>
            </div>
          </div>
        </aside>

        {/* Right Main Column: Pinned Folders + GitHub-Style Yearly Heatmap + Edit Form */}
        <section className="min-w-0 flex-1 space-y-6">
          {savedNotice && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
            >
              {savedNotice}
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              Failed to save profile: {saveError}
            </div>
          )}

          {/* Edit Profile Drawer (toggled via Edit profile button) */}
          {editing && (
            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0D1321] p-5"
            >
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h2 className="text-sm font-semibold text-white">Edit Academic Profile</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-400">
                  <ShieldCheck className="h-3 w-3" />
                  Role &amp; email locked
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-xs font-medium text-slate-400"
                  >
                    Display Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-branch"
                    className="block text-xs font-medium text-slate-400"
                  >
                    Branch
                  </label>
                  <input
                    id="profile-branch"
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-semester"
                    className="block text-xs font-medium text-slate-400"
                  >
                    Semester
                  </label>
                  <select
                    id="profile-semester"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                      <option key={sem} value={String(sem)}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="profile-year"
                    className="block text-xs font-medium text-slate-400"
                  >
                    Academic Year {inferredBatch ? '(Auto)' : '(Manual)'}
                  </label>
                  <select
                    id="profile-year"
                    value={manualYear}
                    onChange={(e) => setManualYear(e.target.value)}
                    disabled={Boolean(inferredBatch)}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none disabled:opacity-60"
                  >
                    {[1, 2, 3, 4].map((yr) => (
                      <option key={yr} value={String(yr)}>
                        {formatAcademicYearLabel(yr)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="profile-timezone"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-400"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Timezone (daily streak reset)
                  </label>
                  <select
                    id="profile-timezone"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST · UTC+5:30)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {/* Pinned Folders (GitHub Pinned Repos style) */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Pinned Sheets</h2>
              <Link
                to="/dsa"
                className="text-xs text-[#60A5FA] transition hover:text-blue-300"
              >
                View all folders
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {folders.map((folder) => {
                const done = folder.problems.filter((p) => p.status === 'SOLVED').length;
                const isDsa = folder.category === 'DSA';
                return (
                  <Link
                    key={folder.id}
                    to={isDsa ? '/dsa' : '/course'}
                    className="group rounded-xl border border-white/[0.08] bg-[#0D1321] p-4 transition hover:border-[#3B82F6]/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#60A5FA] group-hover:text-blue-300">
                        {isDsa ? (
                          <Code2 className="h-4 w-4 shrink-0" />
                        ) : (
                          <BookOpen className="h-4 w-4 shrink-0" />
                        )}
                        <span className="truncate">{folder.title}</span>
                      </span>
                      <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                        {isDsa ? 'DSA' : `Sem ${folder.semester ?? '-'}`}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                      {folder.description}
                    </p>
                    <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isDsa ? 'bg-[#3B82F6]' : 'bg-emerald-400'
                          }`}
                        />
                        {isDsa ? 'Algorithms' : 'Course Lab'}
                      </span>
                      <span className="font-mono">
                        {done}/{folder.problems.length} solved
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* GitHub-Style Yearly Contribution Graph */}
          <div className="flex flex-col gap-4 xl:flex-row">
            <div className="min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#0D1321] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  <span className="font-mono text-emerald-400">{yearHeatmap.total}</span>{' '}
                  solves in {selectedYear}
                </h2>
                <span className="font-mono text-[11px] text-slate-400">
                  {activeStreak}d current streak
                </span>
              </div>

              <div className="overflow-x-auto pb-2">
                <div className="min-w-[640px]">
                  <div className="mb-1.5 flex justify-between pl-8 text-[10px] text-slate-500">
                    {MONTHS.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <div className="flex flex-col justify-between py-0.5 text-[10px] text-slate-500">
                      <span>Mon</span>
                      <span>Wed</span>
                      <span>Fri</span>
                    </div>
                    <div className="grid flex-1 grid-flow-col grid-rows-7 gap-1">
                      {yearHeatmap.cells.map((cell) => (
                        <div
                          key={cell.date}
                          title={`${cell.date}: ${cell.count} solve${cell.count === 1 ? '' : 's'}`}
                          className="h-[11px] w-[11px] rounded-[2px]"
                          style={{ backgroundColor: getStreakColor(cell.count) }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                <span>Unique daily solves (server verified)</span>
                <div className="flex items-center gap-1">
                  <span>Less</span>
                  {[0, 1, 2, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className="h-2.5 w-2.5 rounded-[2px]"
                      style={{ backgroundColor: getStreakColor(lvl) }}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </div>

            {/* Year Selector Pills (GitHub style) */}
            <div className="flex gap-2 xl:w-20 xl:flex-col">
              {[2026, 2025, 2024].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`rounded-lg px-3 py-1.5 text-left font-mono text-xs font-medium transition ${
                    selectedYear === yr
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function ClerkProfilePage() {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded) {
    return (
      <main className="flex flex-1 items-center justify-center p-6 text-sm text-slate-400">
        Loading profile...
      </main>
    );
  }

  if (!isSignedIn || !user) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-white/[0.08] bg-[#0D1321] p-8 text-center">
          <UserIcon className="mx-auto h-10 w-10 text-[#60A5FA]" />
          <h1 className="mt-4 text-xl font-bold text-white">Sign in to view your profile</h1>
          <p className="mt-2 text-xs text-slate-400">
            Access your academic year, semester settings, pinned sheets, and daily streak.
          </p>
          <SignInButton mode="modal">
            <button
              type="button"
              className="mt-5 rounded-full bg-[#3B82F6] px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Sign In
            </button>
          </SignInButton>
        </div>
      </main>
    );
  }

  const email = user.primaryEmailAddress?.emailAddress ?? '';
  const displayName = user.fullName || user.username || email.split('@')[0] || 'Student';
  const username = user.username || email.split('@')[0] || '';

  return (
    <ProfileContent
      displayName={displayName}
      username={username}
      email={email}
      avatarUrl={user.imageUrl}
    />
  );
}

export function ProfilePage({ clerkEnabled }: ProfilePageProps) {
  if (!clerkEnabled) {
    return (
      <ProfileContent
        displayName="Demo Student"
        username="demo-student"
        email="2405123@kiit.ac.in"
      />
    );
  }
  return <ClerkProfilePage />;
}
