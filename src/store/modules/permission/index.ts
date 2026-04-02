import {defineStore} from 'pinia';
import {getMenuList} from '@/api/user';
import {
  filterAsyncRouter,
  filterDynamicRoutes,
  type RuoYiRouteRecord,
} from '@/utils/ruoyi-dynamic-router';
import {ruoyiHiddenRoutes} from '@/router/ruoyi-hidden-routes';
import {NOT_FOUND_ROUTE} from '@/router/routes/base';
import type {RouteRecordNormalized, RouteRecordRaw} from 'vue-router';
import {getAppRouter} from '@/utils/app-router-bridge';
import getRegisteredStore from '@/utils/pinia-internal';

const indexMenuEntry: RouteRecordRaw = {
  path: '/index',
  name: 'Index',
  meta: {
    title: '首页',
    icon: 'IconHome',
    requiresAuth: true,
    roles: ['*'],
    hideInMenu: false,
  },
};

export const usePermissionStore = defineStore('permission', {
  state: () => ({
    sidebarRouters: [] as RouteRecordRaw[],
    /** 是否已注入后端动态路由（刷新后应为 false，避免仅靠 roles 误判跳过 generateRoutes） */
    dynamicRoutesInjected: false,
  }),

  actions: {
    reset() {
      this.sidebarRouters = [];
      this.dynamicRoutesInjected = false;
    },

    setSidebarRouters(routes: RouteRecordRaw[]) {
      this.sidebarRouters = routes;
    },

    async generateRoutes(): Promise<RouteRecordNormalized[]> {
      const router = getAppRouter();
      if (!router) {
        throw new Error('Router 未注入，请确认 main.ts 已调用 setAppRouter');
      }
      /*
       * 初始路由里的 `/:pathMatch(.*)*` 会先吃掉 /system/xxx 等路径，导致刷新时一直命中 404。
       * 先移除通配路由，注入后端菜单后再挂回，保证动态路由优先匹配。
       */
      if (router.hasRoute('notFound')) {
        router.removeRoute('notFound');
      }

      const res = (await getMenuList()) as { data?: RuoYiRouteRecord[] };
      const raw = res.data;
      if (!raw || !Array.isArray(raw)) {
        throw new Error('getRouters 返回数据无效');
      }
      const sdata = JSON.parse(JSON.stringify(raw)) as RuoYiRouteRecord[];
      const rdata = JSON.parse(JSON.stringify(raw)) as RuoYiRouteRecord[];

      const sidebarRoutes = filterAsyncRouter(sdata);
      const rewriteRoutes = filterAsyncRouter(rdata, false, true);

      const userSnap = getRegisteredStore<{ permissions: string[]; roles: string[] }>(
          'user'
      );
      if (!userSnap) {
        throw new Error('user store 未就绪');
      }
      const asyncHidden = filterDynamicRoutes(
          ruoyiHiddenRoutes as RuoYiRouteRecord[],
          userSnap.permissions,
          userSnap.roles
      );
      asyncHidden.forEach((r) => {
        router.addRoute(r as RouteRecordRaw);
      });

      rewriteRoutes.forEach((r) => {
        const rec = r as RouteRecordRaw;
        if (!/^https?:\/\//.test(rec.path || '')) {
          router.addRoute(rec);
        }
      });

      router.addRoute(NOT_FOUND_ROUTE as RouteRecordRaw);

      this.dynamicRoutesInjected = true;
      this.setSidebarRouters([indexMenuEntry, ...sidebarRoutes]);
      return rewriteRoutes as unknown as RouteRecordNormalized[];
    },
  },
});

export default usePermissionStore;
