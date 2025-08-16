import type { Role, User } from '@/types/domain';

export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  USER: 'user',
} as const;

export type RoleConst = typeof ROLES[keyof typeof ROLES];

export const PERMS: Record<
  'VIEW_DONORS' | 'VIEW_REQUESTS' | 'VIEW_INVENTORY' | 'VIEW_FRIDGES',
  Role[]
> = {
  VIEW_DONORS:    [ROLES.ADMIN, ROLES.DOCTOR],
  VIEW_REQUESTS:  [ROLES.ADMIN, ROLES.DOCTOR],
  VIEW_INVENTORY: [ROLES.ADMIN, ROLES.DOCTOR],
  VIEW_FRIDGES:   [ROLES.ADMIN],
};

export const can = (userRoles: User['roles'] | undefined, allowed?: Role[]): boolean =>
  !allowed?.length || !!userRoles?.some((r: Role) => allowed.includes(r));
