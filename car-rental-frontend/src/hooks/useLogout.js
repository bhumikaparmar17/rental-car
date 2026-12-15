import { useLogoutMutation } from '../services/api';

export function useLogout() {
  const [logout] = useLogoutMutation();
  return () =>
    logout()
      .unwrap()
      .catch((error) => {
        // Already signed out. Anything else means the cookie is still there.
        if (error.status !== 401) throw error;
      });
}
