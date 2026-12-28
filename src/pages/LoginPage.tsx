import { useState } from 'react';
import { SignUpButton } from '@clerk/react';
import { useSignIn } from '@clerk/react/legacy';
import {
  BellRing,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Info,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { HeroConstellation } from '../components/HeroConstellation';

interface LoginPageProps {
  clerkEnabled: boolean;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function LoginShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="hero-glow relative flex min-h-screen flex-col overflow-hidden bg-[#070B14] text-slate-100">
      <HeroConstellation />

      {/* Minimal Top Bar */}
      <header className="relative z-10 flex h-16 shrink-0 items-center gap-6 border-b border-white/[0.06] bg-[#070B14]/60 px-6 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B82F6] font-mono text-xs font-bold text-white shadow-lg shadow-blue-500/30">
            GS
          </div>
          <div className="leading-tight">
            <span className="block text-xs font-bold tracking-wide text-white">GREAT</span>
            <span className="block text-[10px] font-semibold tracking-widest text-[#60A5FA]">
              STACK
            </span>
          </div>
        </Link>

        <div className="hidden h-5 w-px bg-white/10 sm:block" />

        <span className="hidden rounded-full border border-white/10 bg-[#0D1321]/80 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#60A5FA] sm:inline-flex">
          SIH 2027
        </span>

        <nav className="hidden items-center gap-5 text-xs font-medium text-slate-400 sm:flex">
          <Link to="/" className="transition hover:text-white">
            Dashboard
          </Link>
          <Link to="/analyzer" className="transition hover:text-white">
            RAG Analyzer
          </Link>
        </nav>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-10 px-6 py-10 lg:flex-row lg:gap-14">
        {/* Left Feature Showcase */}
        <section className="w-full max-w-lg space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#3B82F6] font-mono text-xl font-bold text-white shadow-xl shadow-blue-600/35">
              GS
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                GREAT <span className="text-[#60A5FA]">STACK</span>
              </h1>
              <p className="mt-0.5 text-sm text-slate-300">
                Academic Intelligence &amp; Coding Lab
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0D1321]/75 p-4 backdrop-blur-md">
            {/* Card 1: Grounded RAG Evaluation */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111827]/70 p-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Grounded RAG Evaluation
                </h2>
                <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-slate-400">
                  Handwritten answer sheet grading anchored to official syllabus citations.
                </p>
              </div>
              <div className="hidden w-32 shrink-0 rounded-lg border border-white/10 bg-slate-100 p-2 text-[9px] text-slate-700 shadow-sm sm:block">
                <div className="flex items-center justify-between border-b border-slate-300 pb-1 font-mono font-bold">
                  <span>CS2004</span>
                  <span className="text-emerald-600">4/4</span>
                </div>
                <div className="mt-1.5 space-y-1">
                  <div className="h-1.5 w-full rounded bg-slate-300" />
                  <div className="h-1.5 w-5/6 rounded bg-slate-300" />
                  <div className="flex items-center gap-1 pt-0.5 text-[8px] font-semibold text-emerald-700">
                    <FileCheck2 className="h-2.5 w-2.5" />
                    p.14 cited
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Structured DSA & Labs */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111827]/70 p-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Structured DSA &amp; Labs
                </h2>
                <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-slate-400">
                  Folder-wise practice for C Lab, DBMS, OOPs, and coding interviews.
                </p>
              </div>
              <div className="hidden w-32 shrink-0 rounded-lg border border-white/10 bg-[#070B14] p-2 sm:block">
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </div>
                <div className="mt-2 grid grid-cols-6 gap-1">
                  {[0, 1, 2, 3, 2, 1, 2, 3, 3, 1, 0, 2].map((lvl, idx) => (
                    <span
                      key={idx}
                      className="aspect-square rounded-[2px]"
                      style={{
                        backgroundColor:
                          lvl === 0
                            ? '#1F2937'
                            : lvl === 1
                              ? '#14532D'
                              : lvl === 2
                                ? '#15803D'
                                : '#22C55E',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Card 3: Google Classroom Alarms */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111827]/70 p-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Google Classroom Alarms
                </h2>
                <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-slate-400">
                  Smart 48h, 24h, and 3h deadline alerts with direct submission links.
                </p>
              </div>
              <div className="hidden w-32 shrink-0 rounded-lg border border-white/10 bg-[#070B14] p-2.5 sm:block">
                <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-amber-400">
                  <BellRing className="h-2.5 w-2.5" />
                  Deadline
                </div>
                <p className="mt-1 truncate text-[10px] font-semibold text-white">
                  DBMS Lab 4
                </p>
                <p className="font-mono text-[9px] text-slate-400">Due in 21h</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0D1321]/80 px-4 py-1.5 text-xs text-slate-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Smart India Hackathon 2027 · Theme: Smart Education
            </span>
          </div>
        </section>

        {/* Right Sign-In Card */}
        <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0D1321]/90 p-7 shadow-2xl shadow-blue-950/50 backdrop-blur-xl">
          {children}
        </section>
      </main>
    </div>
  );
}

function ClerkLoginForm() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [roleView, setRoleView] = useState<'STUDENT' | 'FACULTY'>('STUDENT');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleLogin = async () => {
    if (!isLoaded || !signIn) return;
    setError(null);
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/login',
        redirectUrlComplete: '/',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signIn) return;
    setError(null);
    setSubmitting(true);

    try {
      if (authMode === 'PASSWORD') {
        const result = await signIn.create({
          identifier: email.trim(),
          password,
        });
        if (result.status === 'complete' && result.createdSessionId) {
          await setActive({ session: result.createdSessionId });
          navigate('/');
        } else {
          setError('Additional verification is required to complete sign in.');
        }
      } else if (!otpSent) {
        const created = await signIn.create({ identifier: email.trim() });
        const emailFactor = created.supportedFirstFactors?.find(
          (f) => f.strategy === 'email_code',
        );
        if (!emailFactor || !('emailAddressId' in emailFactor)) {
          setError('Email OTP is not enabled for this account.');
          setSubmitting(false);
          return;
        }
        await signIn.prepareFirstFactor({
          strategy: 'email_code',
          emailAddressId: emailFactor.emailAddressId,
        });
        setOtpSent(true);
      } else {
        const result = await signIn.attemptFirstFactor({
          strategy: 'email_code',
          code: otpCode.trim(),
        });
        if (result.status === 'complete' && result.createdSessionId) {
          await setActive({ session: result.createdSessionId });
          navigate('/');
        } else {
          setError('Invalid verification code. Please try again.');
        }
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: Array<{ longMessage?: string; message?: string }> };
      setError(
        clerkErr.errors?.[0]?.longMessage ||
          clerkErr.errors?.[0]?.message ||
          'Sign in failed. Please check your credentials.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">Sign in to GreatStack</h2>
        <p className="mt-1.5 text-xs text-slate-400">
          Enter your college email or personal account to continue
        </p>
      </div>

      {/* Google SSO */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={!isLoaded || submitting}
        className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/10 bg-[#151D2F] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#3B82F6]/50 hover:bg-[#1B253B] disabled:opacity-60"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-white/10" />
        <span>or sign in with email</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-slate-300"
          >
            College or Personal Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. 25051528@kiit.ac.in or student@gmail.com"
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
          />
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="h-3 w-3 shrink-0 text-[#60A5FA]" />
            KIIT / University domain enables full campus features
          </p>
        </div>

        {authMode === 'PASSWORD' ? (
          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-white/10 bg-[#070B14] py-2.5 pl-3.5 pr-10 text-sm text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        ) : otpSent ? (
          <div>
            <label
              htmlFor="login-otp"
              className="block text-xs font-medium text-slate-300"
            >
              One-Time Verification Code
            </label>
            <input
              id="login-otp"
              type="text"
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit code from email"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#070B14] px-3.5 py-2.5 font-mono text-sm tracking-widest text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        ) : null}

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-white/20 bg-[#070B14] text-[#3B82F6] focus:ring-[#3B82F6]"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => {
              setAuthMode('OTP');
              setOtpSent(false);
              setError(null);
            }}
            className="font-medium text-[#60A5FA] hover:text-blue-300"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={!isLoaded || submitting}
          className="w-full rounded-lg bg-[#3B82F6] py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 disabled:opacity-60"
        >
          {submitting
            ? 'Please wait...'
            : authMode === 'OTP'
              ? otpSent
                ? 'Verify Code & Sign In'
                : 'Send OTP Code'
              : 'Sign In'}
        </button>

        <div className="grid grid-cols-2 rounded-lg border border-white/10 bg-[#070B14] p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setAuthMode('OTP');
              setOtpSent(false);
              setError(null);
            }}
            className={`rounded-md py-1.5 font-medium transition ${
              authMode === 'OTP'
                ? 'bg-[#151D2F] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign in with OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('PASSWORD');
              setError(null);
            }}
            className={`rounded-md py-1.5 font-medium transition ${
              authMode === 'PASSWORD'
                ? 'bg-[#151D2F] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Password
          </button>
        </div>
      </form>

      <p className="mt-5 text-center text-xs text-slate-400">
        Don&apos;t have an account?{' '}
        <SignUpButton mode="modal">
          <button
            type="button"
            className="font-semibold text-[#60A5FA] hover:text-blue-300"
          >
            Sign up
          </button>
        </SignUpButton>
      </p>

      {/* Role preference toggle (server enforces real RBAC) */}
      <div className="mt-5 flex justify-center">
        <div className="inline-flex rounded-full border border-white/10 bg-[#070B14] p-1 text-[11px]">
          <button
            type="button"
            onClick={() => setRoleView('STUDENT')}
            className={`rounded-full px-3 py-1 font-medium transition ${
              roleView === 'STUDENT'
                ? 'bg-[#151D2F] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => setRoleView('FACULTY')}
            className={`rounded-full px-3 py-1 font-medium transition ${
              roleView === 'FACULTY'
                ? 'bg-[#151D2F] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Faculty / Admin
          </button>
        </div>
      </div>
    </div>
  );
}

export function LoginPage({ clerkEnabled }: LoginPageProps) {
  return (
    <LoginShell>
      {clerkEnabled ? (
        <ClerkLoginForm />
      ) : (
        <div className="py-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#60A5FA]" />
          <h2 className="mt-4 text-xl font-bold text-white">Preview Mode</h2>
          <p className="mt-2 text-xs text-slate-400">
            Add <code className="font-mono text-[#60A5FA]">VITE_CLERK_PUBLISHABLE_KEY</code>{' '}
            to <code className="font-mono">.env</code> and restart the dev server to enable live
            Clerk sign in.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-lg bg-[#3B82F6] px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Go to Dashboard
          </Link>
        </div>
      )}
    </LoginShell>
  );
}
