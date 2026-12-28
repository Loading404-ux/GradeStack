import { useState } from 'react';
import {
  BellRing,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code2,
  FileCheck2,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  User,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const SHEET_ITEMS = [
  { to: '/dsa', label: 'DSA Prep', icon: Code2 },
  { to: '/course', label: 'Course / Semester', icon: BookOpen },
];

const EXTRA_ITEMS = [
  { to: '/analyzer', label: 'Answer Sheet Analyzer', icon: FileCheck2 },
  { to: '/alarms', label: 'Classroom Alarms', icon: BellRing },
  { to: '/profile', label: 'Profile', icon: User },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const [sheetsOpen, setSheetsOpen] = useState(true);

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/[0.08] bg-[#070B14] transition-all duration-200 md:flex ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      {/* Top Brand Header */}
      <div
        className={`flex items-center border-b border-white/[0.08] ${
          collapsed
            ? 'flex-col justify-center gap-2 px-2 py-3'
            : 'h-16 justify-between px-4'
        }`}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6] font-mono text-sm font-bold text-white shadow-lg shadow-blue-500/25">
            GS
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold tracking-wide text-white">
                GREAT
              </span>
              <span className="block truncate text-[11px] font-semibold tracking-widest text-[#60A5FA]">
                STACK
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-md p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-slate-100"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto p-3">
        <NavLink
          to="/"
          end
          title={collapsed ? 'Dashboard' : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-[#3B82F6]/15 text-[#60A5FA] ring-1 ring-inset ring-[#3B82F6]/30'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
            }`
          }
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="truncate">Dashboard</span>}
        </NavLink>

        {/* Collapsible Sheets Group */}
        <div className="space-y-1 pt-1">
          {!collapsed && (
            <button
              type="button"
              onClick={() => setSheetsOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-lg bg-[#111827]/70 px-3 py-2 text-xs font-semibold text-[#60A5FA] ring-1 ring-inset ring-white/[0.06] transition hover:bg-[#111827]"
            >
              <span className="flex items-center gap-2">
                <Code2 className="h-3.5 w-3.5" />
                Sheets
              </span>
              {sheetsOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          {(collapsed || sheetsOpen) && (
            <div className={collapsed ? 'space-y-1' : 'space-y-1 pl-2 pt-1'}>
              {SHEET_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-gradient-to-r from-[#1D4ED8]/35 to-[#3B82F6]/10 text-white shadow-inner ring-1 ring-inset ring-[#3B82F6]/35'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                    }`
                  }
                >
                  {collapsed ? (
                    <Icon className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                  )}
                  {!collapsed && <span className="truncate">{label}</span>}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        <div className="my-2 border-t border-white/[0.06]" />

        {EXTRA_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-[#3B82F6]/15 text-[#60A5FA] ring-1 ring-inset ring-[#3B82F6]/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Accent Pill */}
      {!collapsed && (
        <div className="border-t border-white/[0.08] p-3">
          <div className="flex items-center justify-between rounded-xl bg-[#3B82F6] px-4 py-2.5 text-white shadow-lg shadow-blue-600/25">
            <div>
              <p className="text-xs font-bold tracking-wide">SIH 2027</p>
              <p className="font-mono text-[10px] text-blue-100">Clerk · Supabase</p>
            </div>
            <ChevronUp className="h-4 w-4 text-blue-100" />
          </div>
        </div>
      )}
    </aside>
  );
}
