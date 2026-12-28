import { useEffect, useRef, useState } from 'react';
import { useAuth, useUser } from '@clerk/react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AmbientBackground } from './components/AmbientBackground';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { useSupabase } from './hooks/useSupabase';
import { DashboardPage } from './pages/DashboardPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

interface AppProps {
  clerkEnabled: boolean;
}

function AppShell({ clerkEnabled }: AppProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleFocusSearch = () => {
    const isSearchRoute = ['/', '/dsa', '/course'].includes(location.pathname);
    if (!isSearchRoute) {
      navigate('/');
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return;
    }
    searchInputRef.current?.focus();
  };

  if (location.pathname === '/login') {
    return <LoginPage clerkEnabled={clerkEnabled} />;
  }

  const shell = (
    <div className="relative flex min-h-screen bg-[#050811] text-slate-100">
      <AmbientBackground />
      <div className="relative z-10 flex min-h-screen w-full">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav clerkEnabled={clerkEnabled} onFocusSearch={handleFocusSearch} />

        <Routes>
          <Route
            path="/"
            element={<DashboardPage key="all" searchInputRef={searchInputRef} />}
          />
          <Route
            path="/course"
            element={
              <DashboardPage
                key="course"
                defaultCategory="COURSE"
                highlight="Course Labs"
                title="- Semester Practical Sheets"
                subtitle="Curriculum aligned lab sheets for C Lab, OOPs, and DBMS with guided hints."
                searchInputRef={searchInputRef}
              />
            }
          />
          <Route
            path="/dsa"
            element={
              <DashboardPage
                key="dsa"
                defaultCategory="DSA"
                highlight="DSA Prep"
                title="- Core Problem Solving Sheet"
                subtitle="Original faculty curated data structures and algorithms problem folders."
                searchInputRef={searchInputRef}
              />
            }
          />
          <Route path="/analyzer" element={<AnalyzerPage />} />
          <Route path="/profile" element={<ProfilePage clerkEnabled={clerkEnabled} />} />
          <Route
            path="/alarms"
            element={
              <PlaceholderPage
                phase="Phase 4 · EventBridge"
                title="Classroom Assignment Alarms"
                description="Automated 48h, 24h, and 3h deadline alerts synced from Google Classroom with direct redirect links."
              />
            }
          />
          <Route
            path="/solve/:slug"
            element={
              <PlaceholderPage
                phase="Phase 3 · Split-Screen Editor"
                title="Coding Lab Problem"
                description="Monaco/CodeMirror split-screen solver wired to Lambda -> Judge0 / OnlineCompiler.io for Run (3 sample tests) and Submit (hidden test suite)."
              />
            }
          />
          <Route
            path="*"
            element={<DashboardPage key="fallback" searchInputRef={searchInputRef} />}
          />
        </Routes>
      </div>
      </div>
    </div>
  );

  if (!clerkEnabled) {
    return shell;
  }

  return <ClerkAuthGate>{shell}</ClerkAuthGate>;
}

function ClerkAuthGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const { supabase, isReady } = useSupabase();

  useEffect(() => {
    if (!isReady || !supabase || !user) return;
    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) return;

    const displayName =
      user.fullName || user.username || email.split('@')[0] || 'Student';

    supabase
      .rpc('ensure_user_profile', {
        p_email: email,
        p_display_name: displayName,
        p_avatar_url: user.imageUrl ?? null,
      })
      .then(({ error }) => {
        if (error) {
          console.error('[GreatStack] ensure_user_profile failed:', error.message, error);
        }
      });
  }, [isReady, supabase, user]);

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070B14] text-sm text-slate-400">
        Loading GreatStack...
      </main>
    );
  }

  if (!isSignedIn) {
    return <LoginPage clerkEnabled />;
  }

  return <>{children}</>;
}

export function App({ clerkEnabled = false }: AppProps) {
  return (
    <BrowserRouter>
      <AppShell clerkEnabled={clerkEnabled} />
    </BrowserRouter>
  );
}

export default App;
