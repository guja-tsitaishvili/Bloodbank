// src/utils/roles.js
export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  USER: 'user',
};

// App-level permissions (easy to tweak)
export const PERMS = {
  VIEW_DONORS:      [ROLES.ADMIN, ROLES.DOCTOR],
  VIEW_REQUESTS:    [ROLES.ADMIN, ROLES.DOCTOR],
  VIEW_INVENTORY:   [ROLES.ADMIN, ROLES.DOCTOR],
  VIEW_FRIDGES:     [ROLES.ADMIN],            // fridge admin-only (change if you like)
};

export const can = (userRoles, allowed) =>
  !allowed?.length || userRoles?.some(r => allowed.includes(r));
