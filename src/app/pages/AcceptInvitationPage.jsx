import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../shared/components/Button.jsx';
import Input from '../../shared/components/Input.jsx';
import ToastHost from '../../shared/components/ToastHost.jsx';
import { acceptInvitation } from '../../api/auth.api.js';
import { useToast } from '../../shared/hooks/useToast.jsx';

export default function AcceptInvitationPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params] = useSearchParams();
  const initialToken = useMemo(() => params.get('token') || '', [params]);
  const [token, setToken] = useState(initialToken);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!token.trim() || !name.trim()) {
      push('Invitation token and name are required.', 'warning');
      return;
    }
    if (password && password.length < 10) {
      push('Password must be at least 10 characters.', 'warning');
      return;
    }
    setPending(true);
    try {
      await acceptInvitation({
        token: token.trim(),
        name: name.trim(),
        ...(password ? { password } : {}),
      });
      push('Invitation accepted. Sign in with the owner email.');
      navigate('/login', { replace: true });
    } catch (error) {
      push(error.message || 'Unable to accept this invitation.', 'warning');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f9fd] px-6 py-10">
      <form className="w-full max-w-md rounded-3xl bg-white p-8 shadow-[0_16px_40px_rgba(20,40,80,0.08)]" onSubmit={handleSubmit}>
        <p className="text-xs font-semibold tracking-[0.16em] text-brand">OWNER INVITATION</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Accept invitation</h1>
        <p className="mt-2 text-sm text-muted">Set the owner name and a password of at least 10 characters, then sign in.</p>
        <div className="mt-6 space-y-4">
          <Input label="Invitation token" value={token} onChange={(event) => setToken(event.target.value)} />
          <Input label="Owner name" value={name} onChange={(event) => setName(event.target.value)} />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={pending}>
          {pending ? 'Accepting…' : 'Accept invitation →'}
        </Button>
        <p className="mt-4 text-center text-sm text-muted">
          Already activated?{' '}
          <Link to="/login" className="font-medium text-brand">
            Sign in
          </Link>
        </p>
      </form>
      <ToastHost />
    </div>
  );
}
