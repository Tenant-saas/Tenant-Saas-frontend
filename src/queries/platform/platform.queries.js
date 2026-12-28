import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdmin,
  createBusinessType,
  createModule,
  listAuditLogs,
  listBusinessTypes,
  listModules,
  listTenants,
  onboardTenant,
  suspendTenant,
  updateBusinessType,
  updateModule,
  updateTenant,
} from '../../api/platform.api.js';
import { queryKeys } from '../queryKeys.js';

function usePlatformList(keyFactory, queryFn, params, options = {}) {
  return useQuery({
    queryKey: keyFactory(params),
    queryFn: () => queryFn(params),
    placeholderData: (previous) => previous,
    ...options,
  });
}

export function useTenants(params = {}, options = {}) {
  return usePlatformList(queryKeys.platform.tenants, listTenants, params, options);
}

export function useBusinessTypes(params = {}, options = {}) {
  return usePlatformList(queryKeys.platform.businessTypes, listBusinessTypes, params, options);
}

export function useModules(params = {}, options = {}) {
  return usePlatformList(queryKeys.platform.modules, listModules, params, options);
}

export function useAuditLogs(params = {}, options = {}) {
  return usePlatformList(queryKeys.platform.auditLogs, listAuditLogs, params, options);
}

function useInvalidatePlatform() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
}

export function useCreateBusinessType() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: createBusinessType,
    onSuccess: invalidate,
  });
}

export function useUpdateBusinessType() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: updateBusinessType,
    onSuccess: invalidate,
  });
}

export function useCreateModule() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: createModule,
    onSuccess: invalidate,
  });
}

export function useUpdateModule() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: updateModule,
    onSuccess: invalidate,
  });
}

export function useOnboardTenant() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: ({ payload, idempotencyKey }) => onboardTenant(payload, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useUpdateTenant() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: updateTenant,
    onSuccess: invalidate,
  });
}

export function useSuspendTenant() {
  const invalidate = useInvalidatePlatform();
  return useMutation({
    mutationFn: suspendTenant,
    onSuccess: invalidate,
  });
}

export function useCreateAdmin() {
  return useMutation({
    mutationFn: createAdmin,
  });
}
