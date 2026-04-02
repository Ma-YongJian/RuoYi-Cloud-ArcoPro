import type {RouteRecordRaw} from 'vue-router';
import {DEFAULT_LAYOUT} from '@/router/routes/base';
import ruoyiMenuIconToArco from '@/utils/ruoyi-menu-icon';
import ParentView from '@/components/ParentView/index.vue';
import InnerLink from '@/components/InnerLink/index.vue';

const viewModules = import.meta.glob('../views/**/*.vue');

export type RuoYiRouteRecord = RouteRecordRaw & {
  hidden?: boolean;
  permissions?: string[];
  roles?: string[];
  children?: RuoYiRouteRecord[];
};

function filterChildren(
    childrenMap: RuoYiRouteRecord[],
    lastRouter: RuoYiRouteRecord | false = false
): RuoYiRouteRecord[] {
  const children: RuoYiRouteRecord[] = [];
  childrenMap.forEach((el) => {
    el.path = lastRouter ? `${lastRouter.path}/${el.path}` : el.path;
    if (
        el.children &&
        el.children.length &&
        el.component === 'ParentView'
    ) {
      children.push(...filterChildren(el.children, el));
    } else {
      children.push(el);
    }
  });
  return children;
}

export function loadView(view: string) {
  let resolver: (() => Promise<unknown>) | undefined;
  Object.keys(viewModules).some((path) => {
    const dir = path.split('views/')[1]?.split('.vue')[0];
    if (dir === view) {
      resolver = viewModules[path] as () => Promise<unknown>;
      return true;
    }
    return false;
  });
  if (resolver) {
    return resolver;
  }
  return () =>
      import('@/views/not-found/index.vue').then((m) => m.default || m);
}

function normalizeMeta(route: RuoYiRouteRecord) {
  const meta = (route.meta || {}) as Record<string, unknown>;
  if (route.hidden) {
    meta.hideInMenu = true;
  }
  meta.requiresAuth = true;
  meta.roles = (meta.roles as string[]) || ['*'];
  if (typeof meta.icon === 'string' || meta.icon == null) {
    meta.icon = ruoyiMenuIconToArco(meta.icon as string | undefined);
  }
  route.meta = meta;
}

export function filterAsyncRouter(
    routes: RuoYiRouteRecord[],
    lastRouter: RuoYiRouteRecord | false = false,
    type = false
): RuoYiRouteRecord[] {
  return routes.filter((route) => {
    normalizeMeta(route);
    if (type && route.children?.length) {
      route.children = filterChildren(route.children);
    }
    if (route.component !== undefined && route.component !== null) {
      const c = route.component as unknown as string;
      if (c === 'Layout') {
        route.component = DEFAULT_LAYOUT;
      } else if (c === 'ParentView') {
        route.component = ParentView;
      } else if (c === 'InnerLink') {
        route.component = InnerLink;
      } else if (typeof c === 'string') {
        route.component = loadView(c);
      }
    }
    if (route.children != null && route.children.length) {
      route.children = filterAsyncRouter(route.children, route, type);
    } else {
      delete route.children;
      delete route.redirect;
    }
    return true;
  });
}

/** 纯函数，避免依赖 Pinia / plugins/auth，防止与 user、permission store 循环引用 */
export function filterDynamicRoutes(
    routes: RuoYiRouteRecord[],
    permissions: string[],
    roles: string[]
) {
  const ALL_PERM = '*:*:*';
  const SUPER_ROLE = 'admin';
  const hasPermiOr = (perms: string[]) =>
      perms.some(
          (item) =>
              permissions.includes(ALL_PERM) || permissions.includes(item)
      );
  const hasRoleOr = (rs: string[]) =>
      rs.some((item) => roles.includes(SUPER_ROLE) || roles.includes(item));

  const res: RuoYiRouteRecord[] = [];
  routes.forEach((route) => {
    if (route.permissions?.length) {
      if (hasPermiOr(route.permissions)) {
        res.push(route);
      }
    } else if (route.roles?.length) {
      if (hasRoleOr(route.roles)) {
        res.push(route);
      }
    } else {
      res.push(route);
    }
  });
  return res;
}
