import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App';
import './index.css';

const clerkPublishableKey = (
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
)?.trim();

const isPreviewMode = import.meta.env.DEV || import.meta.env.VITE_PREVIEW_MODE === 'true';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found in index.html');
}

const root = createRoot(rootEl);

root.render(
  <StrictMode>
    {clerkPublishableKey ? (
      <ClerkProvider publishableKey={clerkPublishableKey} afterSignOutUrl="/">
        <App clerkEnabled />
      </ClerkProvider>
    ) : isPreviewMode ? (
      <App clerkEnabled={false} />
    ) : (
      <main className="flex min-h-screen items-center justify-center bg-[#070B14] p-6 text-slate-100">
        <div className="max-w-md rounded-xl border border-red-500/30 bg-[#0D1321] p-6 text-center">
          <h1 className="text-lg font-semibold text-white">Missing Clerk configuration</h1>
          <p className="mt-2 text-xs text-slate-400">
            Set <code className="font-mono text-red-300">VITE_CLERK_PUBLISHABLE_KEY</code>{' '}
            before deploying to production.
          </p>
        </div>
      </main>
    )}
  </StrictMode>,
);
