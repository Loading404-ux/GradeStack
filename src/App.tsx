import { useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { DashboardPage } from './pages/DashboardPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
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

  return (
    <div className="flex min-h-screen bg-[#070B14] text-slate-100">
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
        </Routes>
      </div>
    </div>
  );
}

export function App({ clerkEnabled = false }: AppProps) {
  return (
    <BrowserRouter>
      <AppShell clerkEnabled={clerkEnabled} />
    </BrowserRouter>
  );
}

export default App;
