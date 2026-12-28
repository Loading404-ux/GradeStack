import { UserButton, useAuth } from '@clerk/react';
import { Moon, Search, Sun, User } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

interface TopNavProps {
  clerkEnabled: boolean;
  onFocusSearch?: () => void;
}

const CENTER_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/dsa', label: 'DSA Prep', end: false },
  { to: '/course', label: 'Course Labs', end: false },
  { to: '/analyzer', label: 'Answer Sheet Analyzer', end: false },
];

export function TopNav({ clerkEnabled, onFocusSearch }: TopNavProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#070B14]/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-2 md:hidden">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6] font-mono text-xs font-bold text-white">
          GS
        </div>
        <span className="text-sm font-bold text-white">GreatStack</span>
      </div>

      <div className="hidden w-24 lg:block" aria-hidden="true" />

      <nav
        aria-label="Primary navigation"
        className="hidden items-center gap-1 md:flex sm:gap-2"
      >
        {CENTER_LINKS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onFocusSearch}
          aria-label="Search problems"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#0F1625] text-slate-300 transition hover:border-white/20 hover:text-white"
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#0F1625] text-slate-300 transition hover:border-white/20 hover:text-white"
        >
          {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        {clerkEnabled ? (
          <ClerkTopNavActions />
        ) : (
          <span
            title="Set VITE_CLERK_PUBLISHABLE_KEY in .env.local to enable Clerk sign in"
            className="rounded-full border border-white/10 bg-[#0F1625] px-3.5 py-1.5 text-xs font-medium text-slate-400"
          >
            Preview
          </span>
        )}
      </div>
    </header>
  );
}

function ClerkTopNavActions() {
  const { isSignedIn } = useAuth();
  const navigate = useNavigate();

  if (!isSignedIn) {
    return (
      <Link
        to="/login"
        className="rounded-full bg-[#3B82F6] px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500"
      >
        Sign In
      </Link>
    );
  }

  return (
    <UserButton>
      <UserButton.MenuItems>
        <UserButton.Action
          label="Academic Profile"
          labelIcon={<User className="h-4 w-4" />}
          onClick={() => navigate('/profile')}
        />
      </UserButton.MenuItems>
    </UserButton>
  );
}
