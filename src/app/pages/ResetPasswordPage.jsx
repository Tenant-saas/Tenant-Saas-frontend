import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../shared/components/Button.jsx';
import Input from '../../shared/components/Input.jsx';
import ToastHost from '../../shared/components/ToastHost.jsx';
import { useToast } from '../../shared/hooks/useToast.jsx';
import { useConfirmPasswordReset } from '../../queries/auth/auth.queries.js';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const confirmMutation = useConfirmPasswordReset();
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!token.trim() || !password) {
      push('Reset token and new password are required.', 'warning');
      return;
    }
    if (password.length < 10) {
      push('Password must be at least 10 characters.', 'warning');
      return;
    }

    confirmMutation.mutate(
      { token: token.trim(), password },
      {
        onSuccess: () => {
          push('Password updated. Sign in with the new password.');
          navigate('/login', { replace: true });
        },
        onError: (error) => {
          push(error.message || 'Unable to reset the password.', 'warning');
        },
      },
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f9fd] px-6 py-10">
      <form className="w-full max-w-[420px] rounded-3xl border border-line bg-white p-8 shadow-[0_12px_32px_rgba(20,40,80,0.04)]" onSubmit={handleSubmit}>
        <p className="text-xs font-semibold tracking-[0.16em] text-brand">ACCOUNT RECOVERY</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Reset password</h1>
        <p className="mt-2 text-sm text-muted">Enter the reset token and a new password of at least 10 characters.</p>
        <div className="mt-8 space-y-4">
          <Input label="Reset token" name="token" value={token} onChange={(event) => setToken(event.target.value)} />
          <Input
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={confirmMutation.isPending}>
          {confirmMutation.isPending ? 'Updating…' : 'Update password →'}
        </Button>
        <Link to="/login" className="mt-4 block text-center text-sm font-medium text-brand">
          Back to sign in
        </Link>
      </form>
      <ToastHost />
    </div>
  );
}
