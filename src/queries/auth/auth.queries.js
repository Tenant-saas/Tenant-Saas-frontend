import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  changePassword,
  confirmPasswordReset,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshSession,
  requestPasswordReset,
} from '../../api/auth.api.js';
import { getAuthToken } from '../../api/axios.js';
import { queryKeys } from '../queryKeys.js';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginUser,
    onSuccess: (result) => {
      queryClient.setQueryData(queryKeys.auth.currentUser(), {
        ...result.user,
        platformAdmin: result.platformAdmin,
      });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutUser,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useRefreshSession() {
  return useMutation({
    mutationFn: refreshSession,
  });
}

export function useCurrentUser(options = {}) {
  return useQuery({
    queryKey: queryKeys.auth.currentUser(),
    queryFn: getCurrentUser,
    enabled: Boolean(getAuthToken()) && (options.enabled ?? true),
    ...options,
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: requestPasswordReset,
  });
}

export function useConfirmPasswordReset() {
  return useMutation({
    mutationFn: confirmPasswordReset,
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.currentUser() });
    },
  });
}
