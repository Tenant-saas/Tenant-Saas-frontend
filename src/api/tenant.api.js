import api, { getTenantId } from './axios.js';
import { recordId } from './platform.api.js';

export { recordId };

const LIST_KEYS = [
  'items',
  'results',
  'records',
  'docs',
  'branches',
  'roles',
  'memberships',
  'users',
  'members',
  'logs',
  'auditLogs',
  'entries',
];

export function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of LIST_KEYS) {
    if (Array.isArray(data[key])) return data[key];
  }
  return [];
}

function unwrap(payload) {
  return payload?.data ?? payload ?? {};
}

function compact(body) {
  return Object.fromEntries(
    Object.entries(body).filter(([, value]) => {
      if (value == null) return false;
      if (typeof value === 'string' && !value.trim()) return false;
      return true;
    }),
  );
}

function unwrapRecord(data, keys = []) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data;
  for (const key of keys) {
    if (data[key] && typeof data[key] === 'object' && !Array.isArray(data[key])) return data[key];
  }
  return data;
}

export function createIdempotencyKey(prefix = 'tenant') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function tenantAction(body, { idempotencyKey } = {}) {
  if (!getTenantId()) {
    throw new Error('Select a business workspace before calling tenant actions.');
  }
  const { data } = await api.post('/tenant', compact(body), {
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
  });
  return {
    data: unwrap(data),
    meta: data?.meta ?? null,
    requestId: data?.requestId ?? null,
    raw: data,
  };
}

export async function listTenant(method, params = {}) {
  const result = await tenantAction({ method, ...params });
  return {
    items: extractList(result.data),
    meta: result.meta,
    data: result.data,
    requestId: result.requestId,
  };
}

export function listBranches(params) {
  return listTenant('listBranches', params);
}

export function listRoles(params) {
  return listTenant('listRoles', params);
}

export function listMemberships(params) {
  return listTenant('listMemberships', params);
}

export function listAuditLogs(params) {
  return listTenant('listAuditLogs', params);
}

export async function getBranch(id) {
  const result = await tenantAction({ method: 'getBranch', id });
  return unwrapRecord(result.data, ['branch', 'record', 'item']);
}

export async function createBranch(payload, idempotencyKey) {
  const result = await tenantAction({ method: 'createBranch', ...payload }, { idempotencyKey });
  return unwrapRecord(result.data, ['branch', 'record', 'item']);
}

export async function updateBranch(payload) {
  const body = { method: 'updateBranch', id: payload.id };
  if (payload.name != null) body.name = payload.name;
  if (payload.code != null) body.code = payload.code;
  if (payload.address != null) body.address = payload.address;
  if (payload.phone != null) body.phone = payload.phone;
  if (payload.status != null) body.status = payload.status;
  const result = await tenantAction(body);
  return unwrapRecord(result.data, ['branch', 'record', 'item']);
}

export async function createRole(payload, idempotencyKey) {
  const result = await tenantAction({ method: 'createRole', ...payload }, { idempotencyKey });
  return unwrapRecord(result.data, ['role', 'record', 'item']);
}

export async function updateRole(payload) {
  const body = { method: 'updateRole', id: payload.id };
  if (payload.name != null) body.name = payload.name;
  if (payload.code != null) body.code = payload.code;
  if (payload.permissions != null) body.permissions = payload.permissions;
  if (payload.status != null) body.status = payload.status;
  const result = await tenantAction(body);
  return unwrapRecord(result.data, ['role', 'record', 'item']);
}

export async function inviteMembership(payload, idempotencyKey) {
  const body = {
    method: 'inviteMembership',
    email: payload.email,
    roleId: payload.roleId,
  };
  if (payload.allBranches != null) body.allBranches = payload.allBranches;
  if (payload.branchIds != null) body.branchIds = payload.branchIds;
  const result = await tenantAction(body, { idempotencyKey });
  return result.data;
}

export async function updateMembership(payload) {
  const body = { method: 'updateMembership', id: payload.id };
  if (payload.roleId != null) body.roleId = payload.roleId;
  if (payload.status != null) body.status = payload.status;
  if (payload.allBranches != null) body.allBranches = payload.allBranches;
  if (payload.branchIds != null) body.branchIds = payload.branchIds;
  const result = await tenantAction(body);
  return unwrapRecord(result.data, ['membership', 'record', 'item']);
}

export async function getSettings() {
  const result = await tenantAction({ method: 'getSettings' });
  return unwrapRecord(result.data, ['settings', 'record', 'item']);
}

export async function updateSettings(payload) {
  const body = { method: 'updateSettings' };
  if (payload.name != null) body.name = payload.name;
  if (payload.address != null) body.address = payload.address;
  if (payload.phone != null) body.phone = payload.phone;
  if (payload.email != null) body.email = payload.email;
  if (payload.currency != null) body.currency = payload.currency;
  if (payload.timezone != null) body.timezone = payload.timezone;
  if (payload.language != null) body.language = payload.language;
  if (payload.version != null) body.version = payload.version;
  const result = await tenantAction(body);
  return unwrapRecord(result.data, ['settings', 'record', 'item']);
}
