import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getTenantId } from '../../api/axios.js';
import {
  createBranch,
  createRole,
  getBranch,
  getSettings,
  inviteMembership,
  listAuditLogs,
  listBranches,
  listMemberships,
  listRoles,
  updateBranch,
  updateMembership,
  updateRole,
  updateSettings,
} from '../../api/tenant.api.js';
import { queryKeys } from '../queryKeys.js';

function tenantReady(options = {}) {
  return Boolean(getTenantId()) && (options.enabled ?? true);
}

function useTenantList(keyFactory, queryFn, params, options = {}) {
  return useQuery({
    queryKey: keyFactory(params),
    queryFn: () => queryFn(params),
    placeholderData: (previous) => previous,
    ...options,
    enabled: tenantReady(options),
  });
}

export function useBranches(params = {}, options = {}) {
  return useTenantList(queryKeys.tenant.branches, listBranches, params, options);
}

export function useRoles(params = {}, options = {}) {
  return useTenantList(queryKeys.tenant.roles, listRoles, params, options);
}

export function useMemberships(params = {}, options = {}) {
  return useTenantList(queryKeys.tenant.memberships, listMemberships, params, options);
}

export function useTenantAuditLogs(params = {}, options = {}) {
  return useTenantList(queryKeys.tenant.auditLogs, listAuditLogs, params, options);
}

export function useBranch(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.tenant.branch(id),
    queryFn: () => getBranch(id),
    ...options,
    enabled: tenantReady(options) && Boolean(id),
  });
}

export function useTenantSettings(options = {}) {
  return useQuery({
    queryKey: queryKeys.tenant.settings(),
    queryFn: getSettings,
    ...options,
    enabled: tenantReady(options),
  });
}

function useInvalidateTenant() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.tenant.all });
}

export function useCreateBranch() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: ({ payload, idempotencyKey }) => createBranch(payload, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useUpdateBranch() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: updateBranch,
    onSuccess: invalidate,
  });
}

export function useCreateRole() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: ({ payload, idempotencyKey }) => createRole(payload, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useUpdateRole() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: updateRole,
    onSuccess: invalidate,
  });
}

export function useInviteMembership() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: ({ payload, idempotencyKey }) => inviteMembership(payload, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useUpdateMembership() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: updateMembership,
    onSuccess: invalidate,
  });
}

export function useUpdateSettings() {
  const invalidate = useInvalidateTenant();
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: invalidate,
  });
}
