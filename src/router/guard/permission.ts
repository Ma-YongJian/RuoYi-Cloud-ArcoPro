import type {Router} from 'vue-router';
import usePermission from '@/hooks/permission';
import {useAppStore, useUserStore} from '@/store';
import {appRoutes} from '../routes';
import {NOT_FOUND, SERVER_ROUTE_NAME_WHITE_LIST} from '../constants';

export default function setupPermissionGuard(router: Router) {
  router.beforeEach(async (to, from, next) => {
    const appStore = useAppStore();
    const userStore = useUserStore();
    const Permission = usePermission();
    const permissionsAllow = Permission.accessRouter(to);

    if (appStore.menuFromServer) {
      if (
        SERVER_ROUTE_NAME_WHITE_LIST.has(String(to.name)) ||
        to.matched.length > 0
      ) {
        if (permissionsAllow) {
          next();
        } else {
          next(NOT_FOUND);
        }
      } else {
        next(NOT_FOUND);
      }
      return;
    }

    if (permissionsAllow) {
      next();
    } else {
      const destination =
          Permission.findFirstPermissionRoute(appRoutes, userStore.roles) ||
          NOT_FOUND;
      next(destination);
    }
  });
}
