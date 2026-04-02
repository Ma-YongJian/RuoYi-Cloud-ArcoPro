import useUserStore from '@/store/modules/user';

const ALL_PERMISSION = '*:*:*';
const SUPER_ROLE = 'admin';

function authPermission(permission: string) {
  const permissions = useUserStore().permissions;
  if (permission) {
    return permissions.some((v) => ALL_PERMISSION === v || v === permission);
  }
  return false;
}

function authRole(role: string) {
  const roles = useUserStore().roles;
  if (role) {
    return roles.some((v) => SUPER_ROLE === v || v === role);
  }
  return false;
}

export default {
  hasPermi(permission: string) {
    return authPermission(permission);
  },
  hasPermiOr(permissions: string[]) {
    return permissions.some((item) => authPermission(item));
  },
  hasPermiAnd(permissions: string[]) {
    return permissions.every((item) => authPermission(item));
  },
  hasRole(role: string) {
    return authRole(role);
  },
  hasRoleOr(roles: string[]) {
    return roles.some((item) => authRole(item));
  },
  hasRoleAnd(roles: string[]) {
    return roles.every((item) => authRole(item));
  },
};
