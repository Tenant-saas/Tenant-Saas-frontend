import { useState } from 'react';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { fieldErrorsFromApi } from '../../../shared/utils/platformRecords.js';
import { useCreateAdmin } from '../../../queries/platform/platform.queries.js';

export default function CreateAdminPage() {
  const { push } = useToast();
  const createMutation = useCreateAdmin();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = 'Email is required';
    if (!password) nextErrors.password = 'Password is required';
    else if (password.length < 10) nextErrors.password = 'Use at least 10 characters';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the administrator fields.', 'warning');
      return;
    }
    createMutation.mutate(
      {
        email: email.trim(),
        password,
        ...(name.trim() ? { name: name.trim() } : {}),
      },
      {
        onSuccess: (data) => {
          setCreated(data || { email: email.trim(), name: name.trim() });
          setPassword('');
          push('Platform administrator created');
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to create this administrator.', 'warning');
        },
      },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Platform Administrators"
        subtitle="Create another Super Admin account for the platform console"
      />
      <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
        <DashboardCard title="Create admin">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <div>
              <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div>
              <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              {errors.email ? <p className="mt-1 text-xs text-warning">{errors.email}</p> : null}
            </div>
            <div className="md:col-span-2">
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {errors.password ? <p className="mt-1 text-xs text-warning">{errors.password}</p> : null}
            </div>
            <div className="md:col-span-2">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating…' : 'Create admin →'}
              </Button>
            </div>
          </form>
        </DashboardCard>
        <DashboardCard title="Sign-in details">
          {created ? (
            <div className="space-y-2 text-sm text-ink">
              <p>The new Super Admin can sign in at the login page.</p>
              <p>
                <span className="text-muted">Email:</span> {created.email || email}
              </p>
              {created.name || name ? (
                <p>
                  <span className="text-muted">Name:</span> {created.name || name}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted">
              The platform API creates administrators with createAdmin. There is no listAdmin method, so this page is the live admin action.
            </p>
          )}
        </DashboardCard>
      </div>
      <WorkflowBanner
        workflow="Create admin → share credentials securely → the new Super Admin signs in with email and password"
        constraint="createAdmin requires email and password. Name is optional."
      />
    </div>
  );
}
