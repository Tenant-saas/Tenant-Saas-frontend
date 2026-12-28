import api, { setBranchId, setTenantId } from './axios.js';
import { recordId } from './platform.api.js';

function unwrap(payload) {
  return payload?.data ?? payload ?? {};
}

export function tenantIdFromBootstrap(bootstrap) {
  return String(
    bootstrap?.activeTenant?.id ||
      bootstrap?.activeTenant?._id ||
      bootstrap?.workspaces?.[0]?.id ||
      bootstrap?.workspaces?.[0]?._id ||
      '',
  );
}

export function branchIdFromBootstrap(bootstrap) {
  return String(bootstrap?.activeBranch?.id || bootstrap?.activeBranch?._id || '');
}

export function persistWorkspace(bootstrap) {
  const tenantId = tenantIdFromBootstrap(bootstrap);
  const branchId = branchIdFromBootstrap(bootstrap);
  setTenantId(tenantId);
  setBranchId('');
  return { tenantId, branchId };
}

export async function getSessionBootstrap() {
  const { data } = await api.get('/session/bootstrap');
  const bootstrap = unwrap(data);
  persistWorkspace(bootstrap);
  return bootstrap;
}

export async function switchWorkspace({ tenantId, branchId } = {}) {
  const { data } = await api.post('/session/workspace', {
    tenantId,
    ...(branchId ? { branchId } : {}),
  });
  const bootstrap = unwrap(data);
  persistWorkspace(bootstrap);
  return bootstrap;
}

export function workspaceName(bootstrap) {
  return (
    bootstrap?.activeTenant?.name ||
    bootstrap?.workspaces?.[0]?.name ||
    bootstrap?.activeTenant?.code ||
    ''
  );
}

export function workspaceBranchName(bootstrap) {
  return bootstrap?.activeBranch?.name || bootstrap?.activeBranch?.code || '';
}

export function membershipRole(bootstrap) {
  return bootstrap?.membership?.role?.name || bootstrap?.membership?.roleName || bootstrap?.membership?.role || '';
}

export { recordId };
