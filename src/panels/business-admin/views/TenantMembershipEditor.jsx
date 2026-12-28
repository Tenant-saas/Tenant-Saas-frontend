import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { fieldErrorsFromApi, recordId } from '../../../shared/utils/platformRecords.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import { useBranches, useMemberships, useRoles, useUpdateMembership } from '../../../queries/tenant/tenant.queries.js';
import IdCheckboxList from '../../super-admin/components/IdCheckboxList.jsx';

const LIST_PATH = '/business-admin/users-employees-and-roles/user-list';
const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'invited', label: 'Invited' },
  { value: 'suspended', label: 'Suspended' },
];

function branchIdsFrom(record) {
  if (!Array.isArray(record?.branchIds)) return [];
  return record.branchIds.map((item) => (typeof item === 'object' ? recordId(item) : String(item))).filter(Boolean);
}

export default function TenantMembershipEditor({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  useTenantSession();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id') || '';
  const membershipsQuery = useMemberships({ limit: 100 });
  const rolesQuery = useRoles({ limit: 100 });
  const branchesQuery = useBranches({ limit: 100 });
  const updateMutation = useUpdateMembership();
  const memberships = membershipsQuery.data?.items || [];
  const record = memberships.find((item) => recordId(item) === selectedId) || null;
  const [roleId, setRoleId] = useState('');
  const [status, setStatus] = useState('active');
  const [allBranches, setAllBranches] = useState(true);
  const [branchIds, setBranchIds] = useState([]);
  const [errors, setErrors] = useState({});

  const membershipOptions = useMemo(
    () =>
      memberships.map((item) => ({
        value: recordId(item),
        label: item.user?.name || item.name || item.user?.email || item.email || recordId(item),
      })),
    [memberships],
  );
  const roleOptions = useMemo(
    () => (rolesQuery.data?.items || []).map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [rolesQuery.data],
  );
  const branchOptions = useMemo(
    () =>
      (branchesQuery.data?.items || []).map((item) => ({
        id: recordId(item),
        name: item.name || item.code,
        code: item.code,
      })),
    [branchesQuery.data],
  );

  useEffect(() => {
    if (!record) {
      setRoleId('');
      setStatus('active');
      setAllBranches(true);
      setBranchIds([]);
      return;
    }
    setRoleId(record.roleId || record.role?.id || record.role?._id || '');
    setStatus(String(record.status || 'active').toLowerCase());
    setAllBranches(record.allBranches !== false && !branchIdsFrom(record).length);
    setBranchIds(branchIdsFrom(record));
  }, [record]);

  function selectMembership(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  function handleSubmit() {
    const nextErrors = {};
    if (!record) nextErrors.membership = 'Select a member to update';
    if (!roleId) nextErrors.role = 'Select a role';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the membership fields before updating.', 'warning');
      return;
    }
    updateMutation.mutate(
      {
        id: recordId(record),
        roleId,
        status,
        allBranches,
        branchIds: allBranches ? [] : branchIds,
      },
      {
        onSuccess: () => {
          push('Membership updated');
          navigate(LIST_PATH);
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to update this membership.', 'warning');
        },
      },
    );
  }

  return (
    <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef2f7] pb-4">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-ink md:text-[22px]">{screen.screen}</h2>
        <p className="shrink-0 whitespace-nowrap pt-1 text-sm text-[#8aa0b8]">{formatDisplayDate()}</p>
      </div>
      {membershipsQuery.isLoading ? <LoadingSpinner label="Loading membership form" /> : null}
      {membershipsQuery.error ? <p className="mt-4 text-sm text-warning">{membershipsQuery.error.message}</p> : null}
      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Select
              label="Member"
              placeholder="Select member"
              options={membershipOptions}
              value={selectedId || null}
              onChange={(event) => selectMembership(event.target.value ?? '')}
            />
            {errors.membership ? <p className="mt-1 text-xs text-warning">{errors.membership}</p> : null}
          </div>
          <div>
            <Select
              label="Role"
              placeholder="Select role"
              options={roleOptions}
              value={roleId || null}
              onChange={(event) => setRoleId(event.target.value ?? '')}
            />
            {errors.role ? <p className="mt-1 text-xs text-warning">{errors.role}</p> : null}
          </div>
          <div>
            <Select
              label="Status"
              options={STATUS_OPTIONS}
              value={status || null}
              onChange={(event) => setStatus(event.target.value ?? '')}
            />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" className="h-4 w-4 rounded border-line accent-brand" checked={allBranches} onChange={(event) => setAllBranches(event.target.checked)} />
              Access all branches
            </label>
          </div>
          {!allBranches ? (
            <div className="md:col-span-2">
              <IdCheckboxList label="Branches" items={branchOptions} value={branchIds} onChange={setBranchIds} emptyLabel="No branches available yet." />
            </div>
          ) : null}
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand" onClick={() => navigate(LIST_PATH)}>
            Back to user list
          </button>
          <Button type="submit" disabled={updateMutation.isPending || membershipsQuery.isLoading}>
            {updateMutation.isPending ? 'Saving…' : 'Save changes →'}
          </Button>
        </div>
      </form>
    </section>
  );
}
