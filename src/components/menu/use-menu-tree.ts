import {computed} from 'vue';
import {RouteRecordNormalized, RouteRecordRaw} from 'vue-router';
import usePermission from '@/hooks/permission';
import useAppStore from '@/store/modules/app';
import {usePermissionStore} from '@/store/modules/permission';
import appClientMenus from '@/router/app-menus';

export default function useMenuTree() {
  const permission = usePermission();
  const appStore = useAppStore();
  const permissionStore = usePermissionStore();

  const appRoute = computed(() => {
    if (appStore.menuFromServer) {
      return [...permissionStore.sidebarRouters];
    }
    return appClientMenus;
  });

  const menuTree = computed(() => {
    const copyRouter = JSON.parse(JSON.stringify(appRoute.value));
    copyRouter.sort((a: RouteRecordNormalized, b: RouteRecordNormalized) => {
      return (a.meta?.order || 0) - (b.meta?.order || 0);
    });

    function travel(_routes: RouteRecordRaw[], layer: number) {
      if (!_routes) return null;

      const collector: any = _routes.map((element) => {
        if (!permission.accessRouter(element)) {
          return null;
        }

        if (element.meta?.hideChildrenInMenu || !element.children) {
          element.children = [];
          return element;
        }

        element.children = element.children.filter(
            (x) => x.meta?.hideInMenu !== true
        );

        const subItem = travel(element.children, layer + 1);

        if (subItem.length) {
          element.children = subItem;
          return element;
        }
        if (layer > 1) {
          element.children = subItem;
          return element;
        }

        if (element.meta?.hideInMenu === false) {
          return element;
        }

        return null;
      });
      return collector.filter(Boolean);
    }

    return travel(copyRouter, 0);
  });

  return {
    menuTree,
  };
}
