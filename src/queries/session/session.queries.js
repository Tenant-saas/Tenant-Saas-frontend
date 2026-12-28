import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAuthToken } from '../../api/axios.js';
import { getSessionBootstrap, switchWorkspace } from '../../api/session.api.js';
import { queryKeys } from '../queryKeys.js';

export function useSessionBootstrap(options = {}) {
  return useQuery({
    queryKey: queryKeys.session.bootstrap(),
    queryFn: getSessionBootstrap,
    ...options,
    enabled: Boolean(getAuthToken()) && (options.enabled ?? true),
  });
}

export function useSwitchWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: switchWorkspace,
    onSuccess: (bootstrap) => {
      queryClient.setQueryData(queryKeys.session.bootstrap(), bootstrap);
      queryClient.invalidateQueries({ queryKey: queryKeys.tenant.all });
    },
  });
}
