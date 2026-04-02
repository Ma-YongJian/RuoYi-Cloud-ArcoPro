import {createRouter, createWebHistory, type RouteRecordRaw} from 'vue-router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

import defaultSettings from '@/config/settings.json';
import {appDynamicRoutes, appRoutes} from './routes';
import {
  DEFAULT_LAYOUT,
  NOT_FOUND_ROUTE,
  REDIRECT_MAIN,
  EXCEPTION_403,
  EXCEPTION_404,
  EXCEPTION_500,
} from './routes/base';
import createRouteGuard from './guard';

NProgress.configure({showSpinner: false});

const withServerMenu = defaultSettings.menuFromServer;

const serverConstantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      requiresAuth: false,
    },
  },
  {
    path: '/',
    component: DEFAULT_LAYOUT,
    redirect: '/index',
    children: [
      {
        path: 'index',
        name: 'Index',
        component: () => import('@/views/index.vue'),
        meta: {
          title: '首页',
          requiresAuth: true,
          roles: ['*'],
          icon: 'IconHome',
        },
      },
    ],
  },
  {
    path: '/user',
    component: DEFAULT_LAYOUT,
    meta: {requiresAuth: true, hideInMenu: true},
    children: [
      {
        path: 'profile/:activeTab?',
        name: 'Profile',
        component: () => import('@/views/user/info/index.vue'),
        meta: {
          title: '个人中心',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
      {
        path: 'info',
        name: 'Info',
        component: () => import('@/views/user/info/index.vue'),
        meta: {
          title: '用户信息',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
      {
        path: 'setting',
        name: 'Setting',
        component: () => import('@/views/user/setting/index.vue'),
        meta: {
          title: '用户设置',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
    ],
  },
];

const clientRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      requiresAuth: false,
    },
  },
  ...(appRoutes as RouteRecordRaw[]),
  ...(appDynamicRoutes as RouteRecordRaw[]),
];

const router = createRouter({
  // 与 Vite `base` 一致；子目录部署时需在 .env / vite 中设置 base，否则刷新深链会 404
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...(withServerMenu ? serverConstantRoutes : clientRoutes),
    REDIRECT_MAIN,
    NOT_FOUND_ROUTE,
    EXCEPTION_403,
    EXCEPTION_404,
    EXCEPTION_500,
  ],
  scrollBehavior() {
    return {top: 0};
  },
});

router.afterEach(() => {
  NProgress.done();
});

createRouteGuard(router);

export default router;
