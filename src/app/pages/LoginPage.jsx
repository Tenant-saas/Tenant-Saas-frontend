import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, Layers3, ShieldCheck } from 'lucide-react';
import Button from '../../shared/components/Button.jsx';
import CaptchaWidget from '../../shared/components/CaptchaWidget.jsx';
import Input from '../../shared/components/Input.jsx';
import ToastHost from '../../shared/components/ToastHost.jsx';
import { SUPER_ADMIN_HOME, homeForSession, useAuth } from '../../shared/hooks/useAuth.jsx';
import { getAuthToken } from '../../api/axios.js';
import { loginRequiresCaptcha } from '../../api/auth.api.js';
import { useToast } from '../../shared/hooks/useToast.jsx';
import { useLogin } from '../../queries/auth/auth.queries.js';


const FEATURES = [
  { icon: Building2, title: 'Tenant operations', text: 'Review businesses, plans, and billing from one console.' },
  { icon: Layers3, title: 'Module control', text: 'Manage catalogues, flags, and platform access.' },
  { icon: ShieldCheck, title: 'Secure entry', text: 'Open Super Admin first, then continue into the other panels.' },
];

function BrandMark({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-end justify-center gap-0.5 rounded-3xl bg-brand-bright px-1.5 pb-1.5 shadow-[0_8px_18px_rgba(88,102,237,0.35)]">
        <span className="h-3 w-1.5 rounded-sm bg-white" />
        <span className="h-4.5 w-1.5 rounded-sm bg-white" />
        <span className="h-6 w-1.5 rounded-sm bg-white" />
      </div>
      <div>
        <p className={`text-[22px] font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>tenantSaaS</p>
        <p className={`text-xs ${light ? 'text-[#b7c6e4]' : 'text-muted'}`}>Platform console</p>
      </div>
    </div>
  );
}

function decodeJwtPayload(token) {
  try {
    const segment = token.split('.')[1];
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function sessionFromAccessToken() {
  const token = getAuthToken();
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  if (!payload?.sub) return null;
  if (payload.exp && payload.exp * 1000 < Date.now()) return null;
  const platformAdmin = Boolean(payload.padm);
  return {
    id: payload.sub,
    platformAdmin,
    user: { id: payload.sub, platformAdmin },
  };
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { session, login } = useAuth();
  const { push } = useToast();
  const loginMutation = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [needsCaptcha, setNeedsCaptcha] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  if (session) {
    return <Navigate to={homeForSession(session)} replace />;
  }

  const restored = sessionFromAccessToken();
  if (restored) {
    login({
      user: restored.user,
      platformAdmin: restored.platformAdmin,
    });
    return <Navigate to={SUPER_ADMIN_HOME} replace />;
  }

  function submitLogin(token = captchaToken) {
    loginMutation.mutate(
      { email: email.trim(), password, turnstileToken: token || undefined },
      {
        onSuccess: (result) => {
          const next = login({
            user: result.user,
            token: result.accessToken,
            csrfToken: result.csrfToken,
            platformAdmin: result.platformAdmin,
            email: email.trim(),
          });
          push('Signed in');
          navigate(homeForSession(next), { replace: true });
        },
        onError: (error) => {
          if (loginRequiresCaptcha(error)) {
            setNeedsCaptcha(true);
            setCaptchaToken('');
            if (needsCaptcha) setCaptchaResetKey((value) => value + 1);
          } else if (needsCaptcha) {
            setCaptchaToken('');
            setCaptchaResetKey((value) => value + 1);
          }
          push(error.message || 'Unable to sign in.', 'warning');
        },
      },
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !password) {
      push('Email and password are required.', 'warning');
      return;
    }
    if (needsCaptcha && !captchaToken) {
      push('Complete the CAPTCHA to continue.', 'warning');
      return;
    }
    submitLogin();
  }

  function handleCaptchaChange(token) {
    setCaptchaToken(token);
  }

  return (
    <div className="h-screen overflow-y-auto bg-white">
      <div className="grid min-h-full lg:grid-cols-2">
        <section className="relative flex min-h-[42vh] flex-col justify-between overflow-hidden bg-navy px-6 py-7 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-12">
          <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-brand-bright/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[44px_44px]" />

          <div className="relative">
            <BrandMark light />
          </div>

          <div className="relative my-8 max-w-xl lg:my-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs font-semibold text-[#d7f6ee]">
              <span className="h-2 w-2 rounded-full bg-[#3dcea8]" />
              All services online
            </div>
            <h1 className="mt-5 text-[34px] font-semibold tracking-tight sm:text-5xl sm:leading-[1.08]">
              Welcome back to the platform console
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-[#c5d2ea] sm:text-base">
              Sign in with your Super Admin account to open platform overview, tenants, billing, and system health.
            </p>

            <div className="mt-8 hidden space-y-3 lg:block">
              {FEATURES.map((feature) => {
                const FeatureIcon = feature.icon;
                return (
                  <div key={feature.title} className="flex gap-3 rounded-2xl border border-white/8 bg-white/6 px-4 py-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                      <FeatureIcon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{feature.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[#c5d2ea]">{feature.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </section>

        <section className="relative flex min-h-[58vh] items-center justify-center bg-[#f7f9fd] px-6 py-8 sm:px-10 lg:min-h-screen lg:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(70,84,217,0.08),transparent_32%)]" />
          <form className="relative w-full max-w-105" onSubmit={handleSubmit}>
            <p className="text-xs font-semibold tracking-[0.16em] text-brand">SUPER ADMIN</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Sign in</h2>
            <p className="mt-2 text-sm text-muted">Enter your work email and password to continue.</p>

            <div className="mt-8 space-y-4">
              <Input
                label="Email address"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-medium text-ink">Password</span>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <Input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  aria-label="Password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
              <div className="text-right">
                <Link to="/forgot-password" className="text-sm font-medium text-brand">
                  Forgot password?
                </Link>
              </div>
              {needsCaptcha ? (
                <CaptchaWidget
                  resetKey={captchaResetKey}
                  onChange={handleCaptchaChange}
                  onError={(error) => push(error.message || 'CAPTCHA could not be loaded.', 'warning')}
                />
              ) : null}
            </div>

            <Button type="submit" className="mt-6 w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Signing in…' : 'Sign in →'}
            </Button>
          </form>
        </section>
      </div>
      <ToastHost />
    </div>
  );
}
