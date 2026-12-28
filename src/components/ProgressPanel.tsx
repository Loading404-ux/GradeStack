import { ArrowUpRight, Clock, Flame, Sparkles } from 'lucide-react';
import type { FolderGroup, StreakDay, UpcomingDeadline } from '../types';

interface ProgressPanelProps {
  folders: FolderGroup[];
  streakDays: StreakDay[];
  deadline: UpcomingDeadline;
}

function getStreakColor(count: number): string {
  if (count <= 0) return '#1F2937';
  if (count === 1) return '#14532D';
  if (count <= 3) return '#15803D';
  return '#22C55E';
}

export function ProgressPanel({ folders, streakDays, deadline }: ProgressPanelProps) {
  const allProblems = folders.flatMap((f) => f.problems);
  const total = allProblems.length;
  const solved = allProblems.filter((p) => p.status === 'SOLVED').length;
  const remaining = Math.max(0, total - solved);
  const percent = total > 0 ? Math.round((solved / total) * 100) : 0;

  const byDifficulty = (diff: 'EASY' | 'MEDIUM' | 'HARD') => {
    const items = allProblems.filter((p) => p.difficulty === diff);
    const done = items.filter((p) => p.status === 'SOLVED').length;
    return {
      done,
      total: items.length,
      pct: items.length ? Math.round((done / items.length) * 100) : 0,
    };
  };

  const easy = byDifficulty('EASY');
  const medium = byDifficulty('MEDIUM');
  const hard = byDifficulty('HARD');

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (percent / 100) * circumference;

  const activeStreak = (() => {
    let count = 0;
    for (let i = streakDays.length - 1; i >= 0; i -= 1) {
      if (streakDays[i].uniqueSolvedCount > 0) count += 1;
      else break;
    }
    return count;
  })();

  const headline = solved === 0 ? "Let's get started!" : 'Keep the momentum!';
  const subline =
    solved === 0
      ? 'Solve your first problem to begin the journey.'
      : `${remaining} problem${remaining === 1 ? '' : 's'} left to finish these folders.`;

  return (
    <aside className="w-full shrink-0 space-y-4 xl:sticky xl:top-20 xl:w-80 xl:self-start">
      {/* Total Progress Card (matches screenshot aesthetic) */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0D1321] p-5">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
          <div>
            <h3 className="text-sm font-semibold text-white">{headline}</h3>
            <p className="mt-0.5 text-xs text-slate-400">{subline}</p>
          </div>
        </div>

        <div className="my-5 flex items-center gap-4">
          <div
            className="relative h-28 w-28 shrink-0"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Total problem completion percentage"
          >
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112">
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="#1F2937"
                strokeWidth="8"
              />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-xl font-bold text-white">{percent}%</span>
              <span className="font-mono text-[11px] text-slate-400">
                {solved}/{total}
              </span>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">Total progress</p>
            <p className="mt-0.5 text-xs text-slate-400">
              {remaining} question{remaining === 1 ? '' : 's'} to go
            </p>
          </div>
        </div>

        <div className="space-y-3 border-t border-white/[0.06] pt-4">
          {[
            { label: 'Easy', stats: easy, barColor: '#22C55E', textColor: 'text-emerald-400' },
            { label: 'Medium', stats: medium, barColor: '#F59E0B', textColor: 'text-amber-400' },
            { label: 'Hard', stats: hard, barColor: '#EF4444', textColor: 'text-red-400' },
          ].map(({ label, stats, barColor, textColor }) => (
            <div key={label}>
              <div className="flex items-center justify-between text-xs">
                <span className={`font-medium ${textColor}`}>{label}</span>
                <span className="font-mono text-slate-400">
                  {stats.done}/{stats.total}{' '}
                  <span className="text-slate-500">{stats.pct}%</span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1F2937]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${stats.pct}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Assignment Deadline Card (styled like Problem Of The Day card) */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0D1321] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Next Deadline</h3>
          <a
            href={deadline.classroomUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Google Classroom"
            className="text-[#60A5FA] transition hover:text-blue-300"
          >
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <p className="mt-2 truncate text-xs font-medium text-slate-200">{deadline.title}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">{deadline.course}</p>

        <div className="mt-4 flex items-center gap-2">
          <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 font-mono text-xs text-slate-300">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            {deadline.dueLabel}
          </span>
          <a
            href={deadline.classroomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center rounded-lg border border-white/15 bg-[#151D2F] px-3 py-2 text-xs font-semibold text-white transition hover:border-[#3B82F6]/60 hover:bg-[#3B82F6]/15"
          >
            Open Classroom
          </a>
        </div>
      </div>

      {/* GitHub-style Green Streak Heatmap */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0D1321] p-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Flame className="h-3.5 w-3.5 text-emerald-400" />
            Solve Streak
          </h3>
          <span className="font-mono text-xs font-semibold text-emerald-400">
            {activeStreak}d active
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-12 gap-1.5">
          {streakDays.map((day) => (
            <div
              key={day.date}
              title={`${day.date}: ${day.uniqueSolvedCount} unique solve${
                day.uniqueSolvedCount === 1 ? '' : 's'
              }`}
              className="aspect-square rounded-[3px] transition-transform hover:scale-110"
              style={{ backgroundColor: getStreakColor(day.uniqueSolvedCount) }}
            />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-slate-500">
          <span>Less</span>
          {[0, 1, 2, 4].map((val) => (
            <span
              key={val}
              className="h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: getStreakColor(val) }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </aside>
  );
}
