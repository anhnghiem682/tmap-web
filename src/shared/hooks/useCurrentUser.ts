import { useAuthStore } from '../stores/authStore';

/**
 * Hook để access thông tin user hiện tại.
 * Wrapper nhỏ trên authStore để component không phụ thuộc trực tiếp vào store.
 */
export function useCurrentUser() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return { user, isAuthenticated };
}
