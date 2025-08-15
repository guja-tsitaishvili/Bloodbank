export type Role = 'admin' | 'doctor' | 'user';

export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  USER: 'user',
} as const satisfies Record<Uppercase<Role>, Role>;

export const PERMS: Record<
  'VIEW_DONORS' | 'VIEW_REQUESTS' | 'VIEW_INVENTORY' | 'VIEW_FRIDGES',
  Role[]
> = {
  VIEW_DONORS: ['admin', 'doctor'],
  VIEW_REQUESTS: ['admin', 'doctor'],
  VIEW_INVENTORY: ['admin', 'doctor'],
  VIEW_FRIDGES: ['admin'], // fridge admin-only (change if you like)
};

export const can = (userRoles: Role[] | undefined, allowed: Role[] | undefined): boolean =>
  !allowed?.length || !!userRoles?.some((r) => allowed.includes(r));
