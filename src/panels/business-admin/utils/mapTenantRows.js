import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';

const LIVE_MODULES = new Set([
  'Users Employees and Roles',
  'Business Audit and Activity',
]);

const LIVE_SETTINGS = new Set(['Profile', 'Currency', 'Timezone', 'Translation preferences']);

export function isLiveTenantScreen(screen) {
  if (!screen) return false;
  if (screen.module === 'Branches and Warehouses' && /branch|assigned staff/i.test(screen.screen)) return true;
  if (LIVE_MODULES.has(screen.module)) return true;
  if (screen.module === 'Business Settings and Branding' && LIVE_SETTINGS.has(screen.screen)) return true;
  return false;
}

export function mapTenantRow(dataKey, record, lookups = {}) {
  const id = recordId(record);

  if (dataKey === 'branches') {
    return {
      id,
      name: pick(record, ['name']),
      code: pick(record, ['code']),
      address: pick(record, ['address', 'city']),
      phone: pick(record, ['phone']),
      city: pick(record, ['city', 'address']),
      staff: pick(record, ['staff', 'staffCount', 'memberCount'], '—'),
      status: titleCase(pick(record, ['status'], 'Active')),
      raw: record,
    };
  }

  if (dataKey === 'roles') {
    return {
      id,
      name: pick(record, ['name']),
      code: pick(record, ['code']),
      permissions: pick(record, ['permissions']),
      status: titleCase(pick(record, ['status'], 'Active')),
      raw: record,
    };
  }

  if (dataKey === 'memberships' || dataKey === 'employees') {
    const roleId = pick(record, ['roleId', 'role.id', 'role._id'], '');
    const roleName =
      lookups.roles?.[roleId] ||
      pick(record, ['role.name', 'roleName', 'role'], roleId || '—');
    const branchIds = Array.isArray(record.branchIds) ? record.branchIds : [];
    const branchLabel = record.allBranches
      ? 'All branches'
      : branchIds.length
        ? branchIds.map((branchId) => lookups.branches?.[branchId] || branchId).join(', ')
        : pick(record, ['branch.name', 'branchName', 'branch'], '—');
    return {
      id,
      name: pick(record, ['user.name', 'name', 'user.email', 'email']),
      email: pick(record, ['user.email', 'email']),
      role: roleName,
      roleId,
      branch: branchLabel,
      status: titleCase(pick(record, ['status'], 'Active')),
      raw: record,
    };
  }

  if (dataKey === 'auditLogs') {
    return {
      id,
      name: pick(record, ['action', 'event', 'method', 'type', 'name']),
      actor: pick(record, ['actor.email', 'actor.name', 'actorType', 'actorId', 'userId']),
      target: pick(record, ['resourceType', 'target', 'resource', 'resourceId']),
      time: formatWhen(record.at || record.createdAt || record.time),
      status: titleCase(pick(record, ['result', 'status'], 'Recorded')),
      raw: record,
    };
  }

  return { id, name: pick(record, ['name']), raw: record };
}

export function tenantUnavailableMessage() {
  return 'Sign in as a business admin to load this workspace from POST /api/v1/tenant.';
}
