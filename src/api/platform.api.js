import api from './axios.js';

const LIST_KEYS = [
  'items',
  'results',
  'records',
  'docs',
  'tenants',
  'modules',
  'businessTypes',
  'logs',
  'auditLogs',
  'entries',
];

function unwrap(payload) {
  return payload?.data ?? payload ?? {};
}

export function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of LIST_KEYS) {
    if (Array.isArray(data[key])) return data[key];
  }
  return [];
}

export function recordId(record) {
  return String(record?.id ?? record?._id ?? record?.membershipId ?? record?.tenantId ?? record?.businessTypeId ?? '');
}

function compact(body) {
  return Object.fromEntries(
    Object.entries(body).filter(([, value]) => {
      if (value == null) return false;
      if (typeof value === 'string' && !value.trim()) return false;
      if (Array.isArray(value) && !value.length) return false;
      return true;
    }),
  );
}

export async function platformAction(body, { idempotencyKey } = {}) {
  const { data } = await api.post('/platform', compact(body), {
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
  });
  return {
    data: unwrap(data),
    meta: data?.meta ?? null,
    requestId: data?.requestId ?? null,
    raw: data,
  };
}

export async function listPlatform(method, params = {}) {
  const result = await platformAction({ method, ...params });
  return {
    items: extractList(result.data),
    meta: result.meta,
    data: result.data,
    requestId: result.requestId,
  };
}

export function listBusinessTypes(params) {
  return listPlatform('listBusinessTypes', params);
}

export function listModules(params) {
  return listPlatform('listModules', params);
}

export function listTenants(params) {
  return listPlatform('listTenants', params);
}

export function listAuditLogs(params) {
  return listPlatform('listAuditLogs', params);
}

export async function createBusinessType(payload) {
  const result = await platformAction({ method: 'createBusinessType', ...payload });
  return result.data;
}

export async function updateBusinessType(payload) {
  const { data } = await api.post('/platform', {
    method: 'updateBusinessType',
    id: payload.id || payload.businessTypeId,
    name: payload.name,
    code: payload.code,
    description: payload.description ?? '',
    defaultModuleIds: Array.isArray(payload.defaultModuleIds) ? payload.defaultModuleIds : [],
  });
  return unwrap(data);
}

export async function createModule(payload) {
  const result = await platformAction({ method: 'createModule', ...payload });
  return result.data;
}

export async function updateModule(payload) {
  const { data } = await api.post('/platform', {
    method: 'updateModule',
    id: payload.id || payload.moduleId,
    name: payload.name,
    code: payload.code,
    permissions: Array.isArray(payload.permissions) ? payload.permissions : [],
    dependencyIds: Array.isArray(payload.dependencyIds) ? payload.dependencyIds : [],
  });
  return unwrap(data);
}

export async function onboardTenant(payload, idempotencyKey) {
  const key = String(idempotencyKey || '').trim() || createIdempotencyKey();
  const owner = payload.owner || {};
  const branch = payload.branch || {};
  const body = {
    method: 'onboardTenant',
    name: payload.name,
    code: payload.code,
    slug: payload.slug,
    businessTypeId: payload.businessTypeId,
    owner: {
      name: owner.name,
      email: owner.email,
      ...(owner.phone ? { phone: owner.phone } : {}),
    },
    branch: {
      name: branch.name || 'Main Branch',
      code: branch.code || 'main',
    },
    ...(Array.isArray(payload.moduleIds) && payload.moduleIds.length ? { moduleIds: payload.moduleIds } : {}),
  };
  const result = await platformAction(body, { idempotencyKey: key });
  return result.data;
}

export async function updateTenant(payload) {
  const body = {
    method: 'updateTenant',
    tenantId: payload.tenantId || payload.id,
  };
  if (payload.name != null) body.name = payload.name;
  if (payload.slug != null) body.slug = payload.slug;
  if (payload.status != null) body.status = payload.status;
  const { data } = await api.post('/platform', body);
  return unwrap(data);
}

export async function suspendTenant(tenantId) {
  const result = await platformAction({ method: 'suspendTenant', tenantId });
  return result.data;
}

export async function createAdmin(payload) {
  const result = await platformAction({ method: 'createAdmin', ...payload });
  return result.data;
}

export function createIdempotencyKey(prefix = 'onboard') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
