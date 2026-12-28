import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Search,
  Shuffle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { FolderAccordion } from '../components/FolderAccordion';
import { HeroConstellation } from '../components/HeroConstellation';
import { ProgressPanel } from '../components/ProgressPanel';
import { useSupabase } from '../hooks/useSupabase';
import { MOCK_DEADLINE, MOCK_FOLDERS, buildMockStreakDays } from '../lib/mockData';
import { fetchDashboardData } from '../lib/supabaseQueries';
import type { Difficulty, FolderCategory, FolderGroup, StreakDay } from '../types';

interface DashboardPageProps {
  defaultCategory?: 'ALL' | FolderCategory;
  highlight?: string;
  title?: string;
  subtitle?: string;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

export function DashboardPage({
  defaultCategory = 'ALL',
  highlight = 'DSA Prep',
  title = '- Structured Practice & Lab Workspace',
  subtitle = 'Every core DSA pattern, semester lab folder, and syllabus-aligned problem in one focused workspace.',
  searchInputRef,
}: DashboardPageProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'ALL' | Difficulty>('ALL');
  const [category, setCategory] = useState<'ALL' | FolderCategory>(defaultCategory);
  const [folders, setFolders] = useState<FolderGroup[]>(MOCK_FOLDERS);
  const [streakDays, setStreakDays] = useState<StreakDay[]>(() => buildMockStreakDays());
  const { supabase, isReady } = useSupabase();

  useEffect(() => {
    if (!isReady || !supabase) return;
    let active = true;

    fetchDashboardData(supabase)
      .then((result) => {
        if (!active) return;
        if (result.folders.length > 0) {
          setFolders(result.folders);
        }
        if (result.streakDays.length > 0) {
          setStreakDays(result.streakDays);
        }
      })
      .catch(() => {
        // Keep preview data until migrations and seed rows are applied in Supabase
      });

    return () => {
      active = false;
    };
  }, [supabase, isReady]);

  const filteredFolders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return folders.filter((f) => category === 'ALL' || f.category === category)
      .map((folder) => ({
        ...folder,
        problems: folder.problems.filter((p) => {
          const matchesDiff = difficulty === 'ALL' || p.difficulty === difficulty;
          const matchesSearch =
            !query ||
            p.title.toLowerCase().includes(query) ||
            folder.title.toLowerCase().includes(query);
          return matchesDiff && matchesSearch;
        }),
      }))
      .filter((folder) => folder.problems.length > 0);
  }, [folders, search, difficulty, category]);

  const allProblems = useMemo(() => folders.flatMap((f) => f.problems), [folders]);
  const visibleCount = filteredFolders.reduce((acc, f) => acc + f.problems.length, 0);

  const handleShuffle = () => {
    const pool = filteredFolders.flatMap((f) => f.problems);
    const targetList = pool.length > 0 ? pool : allProblems;
    if (targetList.length === 0) return;
    const picked = targetList[Math.floor(Math.random() * targetList.length)];
    navigate(`/solve/${picked.slug}`);
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 xl:flex-row">
      {/* Center Main Canvas */}
      <main className="min-w-0 flex-1 space-y-5">
        {/* Hero Banner with Constellation Mesh */}
        <header className="hero-glow relative overflow-hidden rounded-2xl border border-white/[0.08] px-7 py-8">
          <HeroConstellation />

          <div className="relative z-10 max-w-2xl">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              <span className="text-[#3B82F6]">{highlight}</span> {title}
            </h1>
            <p className="mt-3 text-sm text-slate-300">{subtitle}</p>

            {/* Large Stat Callout */}
            <div className="mt-6 flex items-center gap-4">
              <span className="font-mono text-4xl font-bold tracking-tight text-[#3B82F6] sm:text-5xl">
                {allProblems.length}
              </span>
              <p className="max-w-[240px] text-xs leading-relaxed text-slate-300">
                curated problems tailored to your semester labs and coding interviews.
              </p>
            </div>

            {/* Action Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link
                to="/course"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0D1321]/85 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-[#3B82F6]/50 hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#60A5FA]" />
                Course Labs
              </Link>
              <Link
                to="/analyzer"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0D1321]/85 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-[#3B82F6]/50 hover:text-white"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#60A5FA]" />
                Answer Sheet Analyzer
              </Link>
            </div>
          </div>
        </header>

        {/* Horizontal Roadmap Strip Card */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0D1321] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-white">
              Your Personalized <span className="text-[#3B82F6]">Academic Roadmap</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Turn syllabus labs and DSA folders into a daily streak plan with grounded RAG feedback.
            </p>
          </div>
          <Link
            to="/dsa"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 transition hover:text-[#60A5FA]"
          >
            Explore Sheets
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        {/* Sleek Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0D1321] p-3">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'ALL' | Difficulty)}
              aria-label="Filter by difficulty"
              className="rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="ALL">Difficulty: All</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'ALL' | FolderCategory)}
              aria-label="Filter by category"
              className="rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="ALL">Category: All</option>
              <option value="DSA">DSA Prep</option>
              <option value="COURSE">Course / Semester</option>
            </select>

            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                ref={searchInputRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problems or folders..."
                className="w-full rounded-lg border border-white/10 bg-[#070B14] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs text-slate-400">
              <strong className="text-slate-100">{visibleCount}</strong> problems
            </span>
            <button
              type="button"
              onClick={handleShuffle}
              title="Open a random problem"
              aria-label="Open a random problem"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#070B14] text-slate-300 transition hover:border-[#3B82F6]/50 hover:text-[#60A5FA]"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Folder Accordions */}
        <div className="space-y-4">
          {filteredFolders.length > 0 ? (
            filteredFolders.map((folder, index) => (
              <FolderAccordion
                key={folder.id}
                folder={folder}
                defaultOpen={index === 0}
                forceOpen={Boolean(search.trim()) || difficulty !== 'ALL'}
              />
            ))
          ) : (
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1321] p-8 text-center">
              <p className="text-sm font-medium text-slate-300">No matching problems found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing your search or switching difficulty/category filters.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Right Sticky Progress & Streak Panel */}
      <ProgressPanel
        folders={folders}
        streakDays={streakDays}
        deadline={MOCK_DEADLINE}
      />
    </div>
  );
}
