import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from './Button.jsx';
import Input from './Input.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { useRequestPasswordReset } from '../../queries/auth/auth.queries.js';


export default function ForgotPasswordForm({ loginTo = '/login' }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const resetMutation = useRequestPasswordReset();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');

  function sendReset(event) {
    event.preventDefault();
    if (!email.trim()) {
      push('Email is required.', 'warning');
      return;
    }

    resetMutation.mutate(
      { email: email.trim() },
      {
        onSuccess: (data) => {
          setSent(true);
          const token = data?.resetToken || '';
          setResetToken(token);
          // navigate(`/reset-password?token=${encodeURIComponent(resetToken)}`);
          navigate(loginTo);
          push('Password reset requested. Check your email.');
        },
        onError: (error) => {
          push(error.message || 'Unable to request a password reset.', 'warning');
        },
      },
    );
  }

  function changeEmail() {
    setSent(false);
    setResetToken('');
  }

  return (
    <form className="w-full" onSubmit={sendReset}>
      <p className="text-xs font-semibold tracking-[0.16em] text-brand">ACCOUNT RECOVERY</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Forgot password</h2>
      <p className="mt-2 text-sm text-muted">
        {sent ? 'Check your email for the reset link.' : 'Enter your work email to receive a password reset link.'}
      </p>

      <div className="mt-8 space-y-4">
        <div>
          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            disabled={sent}
            onChange={(event) => setEmail(event.target.value)}
          />
          {sent ? (
            <button type="button" className="mt-2 text-sm font-medium text-brand" onClick={changeEmail}>
              Change email
            </button>
          ) : null}
        </div>
      </div>

      <Button type="submit" className="mt-6 w-full" disabled={resetMutation.isPending}>
          {resetMutation.isPending ? 'Sending…' : 'Send reset link →'}
        </Button>
      <Link to={loginTo} className="mt-4 block text-center text-sm font-medium text-brand">
        Back to sign in
      </Link>
    </form>
  );
}
