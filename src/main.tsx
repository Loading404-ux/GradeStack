import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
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
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        afterSignOutUrl="/"
        appearance={{
          variables: {
            colorPrimary: '#3B82F6',
            colorBackground: '#0D1321',
            colorInput: '#070B14',
            colorInputForeground: '#F1F5F9',
            colorForeground: '#F1F5F9',
            colorMutedForeground: '#94A3B8',
            colorNeutral: '#F1F5F9',
            borderRadius: '0.75rem',
            fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif",
          },
          elements: {
            modalBackdrop: 'backdrop-blur-sm bg-[#070B14]/75',
            card: 'bg-[#0D1321] border border-white/10 shadow-2xl shadow-blue-950/40',
            headerTitle: 'text-white font-bold',
            headerSubtitle: 'text-slate-400',
            socialButtonsBlockButton:
              'bg-[#070B14] border border-white/10 text-slate-100 hover:bg-white/5 hover:border-[#3B82F6]/40',
            socialButtonsBlockButtonText: 'text-slate-100 font-medium',
            dividerLine: 'bg-white/10',
            dividerText: 'text-slate-500',
            formFieldLabel: 'text-slate-300',
            formFieldInput:
              'bg-[#070B14] border border-white/10 text-slate-100 placeholder:text-slate-500 focus:border-[#3B82F6]',
            formButtonPrimary:
              'bg-[#3B82F6] hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25',
            footerActionText: 'text-slate-400',
            footerActionLink: 'text-[#60A5FA] hover:text-blue-300',
            footer: 'bg-[#090E1A] border-t border-white/10',
            modalCloseButton: 'text-slate-400 hover:text-white hover:bg-white/10',
            userButtonPopoverCard:
              'bg-[#0D1321] border border-white/10 text-slate-100 shadow-xl',
            userButtonPopoverActionButton:
              'text-slate-200 hover:bg-white/5 hover:text-white',
            userButtonPopoverActionButtonText: 'text-slate-200',
            userButtonPopoverFooter: 'bg-[#090E1A] border-t border-white/10',
          },
        }}
      >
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
