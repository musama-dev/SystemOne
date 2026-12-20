import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import MicrosoftStyleLoader from '../components/common/MicrosoftStyleLoader';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('email'); // 'email' | 'password'
  const [direction, setDirection] = useState('forward');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [advancing, setAdvancing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    if (submitting || advancing) return;
    if (step === 'email') {
      emailRef.current?.focus();
    } else {
      passwordRef.current?.focus();
    }
  }, [step, submitting, advancing]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleNext(e) {
    e.preventDefault();
    if (advancing) return;

    const cleaned = email.trim();
    if (!cleaned) {
      setError('Enter your email address to continue.');
      return;
    }
    if (!EMAIL_PATTERN.test(cleaned)) {
      setError('Enter a valid work email address.');
      return;
    }

    setEmail(cleaned);
    setError('');
    setAdvancing(true);

    // Brief UI transition so the circular loader visibly runs before sliding to password step
    transitionTimerRef.current = setTimeout(() => {
      setAdvancing(false);
      setDirection('forward');
      setStep('password');
    }, 240);
  }

  function handleBack() {
    if (submitting || advancing) return;
    setError('');
    setDirection('back');
    setStep('email');
  }

  async function handleSignIn(e) {
    e.preventDefault();
    if (submitting) return;
    if (!password) {
      setError('Enter your password to sign in.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Check your email and password and try again.');
      setSubmitting(false);
      setTimeout(() => passwordRef.current?.focus(), 0);
    }
  }

  const slideClass = direction === 'forward' ? 'animate-step-forward' : 'animate-step-back';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden bg-[#F4F8FF] px-4 py-10">
      {/* Abstract System One Blue-Arc Background Artwork (separate from interactive UI) */}
      <img
        src="/brand/system-one-login-bg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full select-none object-cover"
      />

      <main className="relative z-10 w-full max-w-[432px]">
        <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-surface px-7 py-9 shadow-[0_14px_38px_-12px_rgba(23,37,84,0.14),0_2px_8px_-2px_rgba(23,37,84,0.06)] sm:px-10 sm:py-10">
          {/* Centered System One Brand Header */}
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="light" size="md" />
          </div>

          <div className="min-h-[252px]">
            {submitting ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
                <h1 className="text-xl font-semibold tracking-tight text-ink">
                  Trying to sign you in
                </h1>
                <p className="mt-1.5 text-xs text-muted">{email}</p>
                <div className="mt-7">
                  <MicrosoftStyleLoader size="lg" tone="brand" />
                </div>
              </div>
            ) : step === 'email' ? (
              <form
                key="step-email"
                onSubmit={handleNext}
                noValidate
                className={`${slideClass} space-y-5`}
              >
                <div className="text-center">
                  <h1 className="text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
                  <p className="mt-1.5 text-sm text-muted">Use your System One account.</p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-danger"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="relative pt-1">
                  <label
                    htmlFor="email"
                    className="absolute left-2.5 top-0 z-10 bg-surface px-1 text-[11px] font-medium text-muted"
                  >
                    Email address
                  </label>
                  <input
                    ref={emailRef}
                    id="email"
                    type="email"
                    autoComplete="username"
                    disabled={advancing}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="name@company.com"
                    className="block h-11 w-full rounded-md border border-line-strong bg-surface px-3.5 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15 disabled:bg-canvas"
                  />
                </div>

                <button
                  type="submit"
                  disabled={advancing}
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:bg-subtle disabled:text-brand-accent cursor-pointer"
                >
                  {advancing ? <MicrosoftStyleLoader size="button" tone="brand" /> : 'Next'}
                </button>

                <p className="pt-2 text-center text-xs text-muted">
                  Account access is managed by your organization administrator.
                </p>
              </form>
            ) : (
              <form
                key="step-password"
                onSubmit={handleSignIn}
                noValidate
                className={`${slideClass} space-y-5`}
              >
                <div className="flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="mb-3 inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-subtle hover:text-ink cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-muted" />
                    <span className="truncate">{email}</span>
                  </button>
                  <h1 className="text-2xl font-semibold tracking-tight text-ink">Enter password</h1>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-danger"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="relative pt-1">
                  <label
                    htmlFor="password"
                    className="absolute left-2.5 top-0 z-10 bg-surface px-1 text-[11px] font-medium text-muted"
                  >
                    Password
                  </label>
                  <input
                    ref={passwordRef}
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your password"
                    className="block h-11 w-full rounded-md border border-line-strong bg-surface px-3.5 pr-10 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 top-1 flex items-center px-3 text-muted transition hover:text-ink cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover cursor-pointer"
                >
                  Sign in
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-xs font-medium text-brand-accent hover:underline cursor-pointer"
                  >
                    Use a different account
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
