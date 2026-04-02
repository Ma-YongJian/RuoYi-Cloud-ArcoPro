import type {LocationQueryRaw, Router} from 'vue-router';
import NProgress from 'nprogress';
import defaultSettings from '@/config/settings.json';
import {usePermissionStore} from '@/store/modules/permission';
import useUserStore from '@/store/modules/user';
import {isLogin} from '@/utils/auth';

export default function setupUserLoginInfoGuard(router: Router) {
  router.beforeEach(async (to, from, next) => {
    NProgress.start();
    const userStore = useUserStore();
    const permissionStore = usePermissionStore();

    if (isLogin()) {
      if (to.name === 'login') {
        next({path: '/'});
        return;
      }
      const needUserInfo = userStore.roles.length === 0;
      const needRoutes =
          defaultSettings.menuFromServer &&
          !permissionStore.dynamicRoutesInjected;

      if (needUserInfo || needRoutes) {
        try {
          if (needUserInfo) {
            await userStore.populateAfterLogin();
          }
          if (
              defaultSettings.menuFromServer &&
              !permissionStore.dynamicRoutesInjected
          ) {
            await permissionStore.generateRoutes();
          }
          // 勿使用 next({ ...to })：首次解析时可能已落到 notFound，会把 name/matched 一并带去，replace 后仍停在 404
          next({
            path: to.path,
            query: to.query,
            hash: to.hash,
            replace: true,
          });
        } catch {
          await userStore.logout();
          next({
            name: 'login',
            query: {
              redirect: to.fullPath,
              ...to.query,
            } as LocationQueryRaw,
          });
        }
        return;
      }
      next();
    } else {
      if (to.name === 'login') {
        next();
        return;
      }
      next({
        name: 'login',
        query: {
          redirect: to.fullPath,
          ...to.query,
        } as LocationQueryRaw,
      });
    }
  });
}
