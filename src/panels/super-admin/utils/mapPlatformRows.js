import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';

const LIVE_DATA = new Set(['tenants', 'businessTypes', 'modules', 'auditLogs']);

export function isLiveData(dataKey) {
  return LIVE_DATA.has(dataKey);
}

export function mapPlatformRow(dataKey, record, lookups = {}) {
  const id = recordId(record);
  if (dataKey === 'tenants') {
    const businessTypeId = pick(record, ['businessTypeId', 'businessType.id'], '');
    const typeName =
      lookups.businessTypes?.[businessTypeId] ||
      pick(record, ['businessType.name', 'businessTypeName', 'type', 'businessType'], businessTypeId || '—');
    return {
      id,
      name: pick(record, ['name', 'businessName']),
      type: typeName,
      plan: pick(record, ['plan', 'planName'], typeName),
      code: pick(record, ['code']),
      slug: pick(record, ['slug']),
      businessTypeId,
      businessType: typeName,
      ownerId: pick(record, ['ownerId', 'owner.id', 'owner._id'], typeof record.owner === 'string' ? record.owner : '—'),
      updated: formatWhen(record.updatedAt || record.createdAt || record.at),
      status: titleCase(pick(record, ['status'], 'Active')),
      raw: record,
    };
  }

  if (dataKey === 'businessTypes') {
    const moduleIds = Array.isArray(record.defaultModuleIds) ? record.defaultModuleIds : [];
    const modules = moduleIds.length
      ? moduleIds.map((moduleId) => lookups.modules?.[moduleId] || moduleId).join(', ')
      : pick(record, ['modules', 'defaultModules']);
    return {
      id,
      name: pick(record, ['name']),
      code: pick(record, ['code']),
      modules,
      tenants: pick(record, ['tenants', 'tenantCount'], '—'),
      description: pick(record, ['description']),
      status: titleCase(pick(record, ['status'], 'Active')),
      raw: record,
    };
  }

  if (dataKey === 'modules') {
    return {
      id,
      name: pick(record, ['name']),
      code: pick(record, ['code']),
      plans: pick(record, ['plans'], '—'),
      permissions: pick(record, ['permissions']),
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

export function unavailableMessage(screen) {
  return `POST /api/v1/platform has no method for ${screen.screen.toLowerCase()} yet. This page stays in place and shows no demonstration records.`;
}
