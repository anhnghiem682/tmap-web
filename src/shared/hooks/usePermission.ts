import { useAuthStore } from '../stores/authStore';
import type { Permission } from '../types/auth';

/**
 * Hook kiểm tra RBAC permission cho current user.
 * @param permission - permission string (vd: 'PLOT_READ', 'ADMIN_ACCESS')
 * @returns boolean
 */
export function usePermission(permission: Permission): boolean {
  return useAuthStore((s) => s.hasPermission(permission));
}

/**
 * Hook kiểm tra nhiều permissions (ALL phải có).
 */
export function usePermissions(permissions: Permission[]): boolean {
  const user = useAuthStore((s) => s.user);
  if (!user) return false;
  return permissions.every((p) => user.permissions.includes(p));
}

/**
 * Hook kiểm tra ít nhất 1 trong các permissions.
 */
export function useAnyPermission(permissions: Permission[]): boolean {
  const user = useAuthStore((s) => s.user);
  if (!user) return false;
  return permissions.some((p) => user.permissions.includes(p));
}
