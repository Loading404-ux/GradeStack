import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Code2,
  Lightbulb,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Difficulty, FolderGroup, ProblemSummary, ProgressStatus } from '../types';

interface FolderAccordionProps {
  folder: FolderGroup;
  defaultOpen?: boolean;
  forceOpen?: boolean;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  EASY: 'bg-emerald-500/20 text-emerald-400 ring-1 ring-inset ring-emerald-500/30',
  MEDIUM: 'bg-amber-500/20 text-amber-400 ring-1 ring-inset ring-amber-500/30',
  HARD: 'bg-red-500/20 text-red-400 ring-1 ring-inset ring-red-500/30',
};

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

function StatusIcon({ status }: { status: ProgressStatus }) {
  if (status === 'SOLVED') {
    return <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-label="Solved" />;
  }
  if (status === 'ATTEMPTED') {
    return <Clock className="h-4 w-4 text-amber-400" aria-label="Attempted" />;
  }
  return <Circle className="h-4 w-4 text-slate-600" aria-label="Unsolved" />;
}

export function FolderAccordion({
  folder,
  defaultOpen = false,
  forceOpen = false,
}: FolderAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [activeHintProblem, setActiveHintProblem] = useState<ProblemSummary | null>(null);
  const isExpanded = forceOpen || open;

  const solvedCount = folder.problems.filter((p) => p.status === 'SOLVED').length;
  const totalCount = folder.problems.length;

  return (
    <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D1321] shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.025]"
        aria-expanded={isExpanded}
      >
        <div className="flex min-w-0 items-center gap-3">
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          )}
          <div className="flex min-w-0 items-center gap-2.5">
            <h2 className="truncate text-[15px] font-semibold text-slate-100">
              {folder.title}
            </h2>
            <span className="hidden rounded-full border border-white/10 bg-[#070B14] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:inline-flex">
              {folder.category === 'DSA' ? 'DSA Prep' : `Sem ${folder.semester ?? '-'}`}
            </span>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-white/10 bg-[#070B14] px-3 py-1 font-mono text-xs text-slate-200">
          {solvedCount}/{totalCount}
        </span>
      </button>

      {isExpanded && (
        <div className="border-t border-white/[0.08]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#090E1A] text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="w-16 px-5 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Problem Title</th>
                  <th className="w-28 px-3 py-3 text-center font-medium">Difficulty</th>
                  <th className="w-28 px-3 py-3 text-center font-medium">Practice</th>
                  <th className="w-24 px-5 py-3 text-center font-medium">Hints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {folder.problems.map((problem) => {
                  const isHintOpen = activeHintProblem?.id === problem.id;
                  return (
                    <tr
                      key={problem.id}
                      className={`transition hover:bg-white/[0.025] ${
                        isHintOpen ? 'bg-[#3B82F6]/[0.05]' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <StatusIcon status={problem.status} />
                      </td>
                      <td className="px-3 py-3.5 font-medium text-slate-100">
                        <Link
                          to={`/solve/${problem.slug}`}
                          className="transition hover:text-[#60A5FA]"
                        >
                          {problem.title}
                        </Link>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <span
                          className={`inline-flex min-w-[68px] justify-center rounded-md px-2.5 py-1 text-xs font-semibold ${DIFFICULTY_STYLES[problem.difficulty]}`}
                        >
                          {DIFFICULTY_LABEL[problem.difficulty]}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <Link
                          to={`/solve/${problem.slug}`}
                          aria-label={`Practice ${problem.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#070B14] text-slate-300 transition hover:border-[#3B82F6]/60 hover:bg-[#3B82F6]/10 hover:text-[#60A5FA]"
                        >
                          <Code2 className="h-4 w-4" />
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveHintProblem((prev) =>
                              prev?.id === problem.id ? null : problem,
                            )
                          }
                          aria-expanded={isHintOpen}
                          aria-label={`View hints for ${problem.title}`}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
                            isHintOpen
                              ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                              : 'border-white/10 bg-[#070B14] text-amber-400 hover:border-amber-500/40 hover:bg-amber-500/10'
                          }`}
                        >
                          <Lightbulb className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {activeHintProblem && (
            <div className="border-t border-white/[0.08] bg-[#070B14]/90 px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Hints · {activeHintProblem.title}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-300">
                    {activeHintProblem.hints.map((hint, idx) => (
                      <li key={hint.slice(0, 24) + idx}>{hint}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHintProblem(null)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
