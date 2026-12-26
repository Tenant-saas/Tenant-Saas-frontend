import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { demoUser, workspaces } from '../../mock-data/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import Button from '../Button.jsx';
import ForgotPasswordForm from '../ForgotPasswordForm.jsx';
import Input from '../Input.jsx';

export default function AuthView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [email, setEmail] = useState(demoUser.email);
  const [password, setPassword] = useState('password');
  const name = screen.screen.toLowerCase();

  if (name === 'login') {
    return (
      <div className="grid overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-2">
        <div className="bg-navy p-8 text-white">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-9 w-9 items-end justify-center gap-0.5 rounded-[11px] bg-brand-bright px-1.5 pb-1.5">
              <span className="h-3 w-1.5 rounded-sm bg-white" />
              <span className="h-4 w-1.5 rounded-sm bg-white" />
              <span className="h-5 w-1.5 rounded-sm bg-white" />
            </div>
            <span className="text-2xl font-bold">tenantSaaS</span>
          </div>
          <h2 className="text-4xl font-semibold">Welcome back</h2>
          <p className="mt-3 text-[#ccd7ee]">Sign in to choose your business and branch.</p>
          <ul className="mt-10 space-y-5 text-sm">
            <li>Verify your identity</li>
            <li>Choose your workspace</li>
            <li>Open your assigned panel</li>
          </ul>
        </div>
        <form
          className="p-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (!email || !password) {
              push('Email and password are required.', 'warning');
              return;
            }
            push('Demo sign-in successful');
            navigate('/shared-account/authentication-and-onboarding/tenant-selection');
          }}
        >
          <h3 className="text-3xl font-semibold text-ink">Sign in</h3>
          <p className="mt-2 text-sm text-muted">Use your work email to continue.</p>
          <div className="mt-8 space-y-4">
            <Input label="Email address" value={email} onChange={(event) => setEmail(event.target.value)} />
            <Input label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <div className="mt-3 text-right">
            <Link to="/shared-account/authentication-and-onboarding/reset" className="text-sm font-medium text-brand">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" className="mt-6 w-full">
            Sign in →
          </Button>
          <Link to="/shared-account/authentication-and-onboarding/invite" className="mt-4 block text-center text-sm font-medium text-brand">
            Accept a business invitation
          </Link>
        </form>
      </div>
    );
  }

  if (name.includes('tenant selection')) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {workspaces.map((workspace) => (
          <button key={workspace.id} type="button" onClick={() => navigate(workspace.panel)} className="rounded-2xl border border-line bg-white p-6 text-left hover:border-brand">
            <p className="text-lg font-semibold text-ink">{workspace.name}</p>
            <p className="mt-2 text-sm text-muted">Open workspace</p>
          </button>
        ))}
      </div>
    );
  }

  if (name.includes('reset')) {
    return (
      <div className="rounded-2xl border border-line bg-white p-6 md:p-8">
        <div className="max-w-md">
          <ForgotPasswordForm loginTo="/shared-account/authentication-and-onboarding/login" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <h3 className="text-2xl font-semibold text-ink">{screen.screen}</h3>
      <p className="mt-2 text-sm text-muted">{screen.subtitle || 'Complete this demonstration authentication step.'}</p>
      <div className="mt-6 max-w-md space-y-4">
        <Input label="Email address" defaultValue={demoUser.email} />
        {name.includes('mfa') ? <Input label="Authentication code" defaultValue="123456" /> : null}
        <Button
          onClick={() => {
            push(`${screen.screen} completed in demo state`);
            navigate('/shared-account/authentication-and-onboarding/login');
          }}
        >
          Continue →
        </Button>
      </div>
    </div>
  );
}
