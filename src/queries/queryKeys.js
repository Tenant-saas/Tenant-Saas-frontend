export const queryKeys = {
  auth: {
    all: ['auth'],
    currentUser: () => [...queryKeys.auth.all, 'current-user'],
  },
};
