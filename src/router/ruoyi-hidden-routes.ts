import type {RouteRecordRaw} from 'vue-router';
import {DEFAULT_LAYOUT} from '@/router/routes/base';

export type HiddenParentRoute = RouteRecordRaw & {
  hidden?: boolean;
  permissions?: string[];
};

/**
 * 与 RuoYi-Vue3 `router/index.js` 中 dynamicRoutes 路径、权限一致，组件指向 Arco 视图。
 */
export const ruoyiHiddenRoutes: HiddenParentRoute[] = [
  {
    path: '/system/user-auth',
    component: DEFAULT_LAYOUT,
    hidden: true,
    permissions: ['system:user:edit'],
    meta: {requiresAuth: true, hideInMenu: true, roles: ['*']},
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole.vue'),
        name: 'AuthRole',
        meta: {
          title: '分配角色',
          activeMenu: '/system/user',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
    ],
  },
  {
    path: '/system/role-auth',
    component: DEFAULT_LAYOUT,
    hidden: true,
    permissions: ['system:role:edit'],
    meta: {requiresAuth: true, hideInMenu: true, roles: ['*']},
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser.vue'),
        name: 'AuthUser',
        meta: {
          title: '分配用户',
          activeMenu: '/system/role',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
    ],
  },
  {
    path: '/system/dict-data',
    component: DEFAULT_LAYOUT,
    hidden: true,
    permissions: ['system:dict:list'],
    meta: {requiresAuth: true, hideInMenu: true, roles: ['*']},
    children: [
      {
        path: 'index/:dictId(\\d+)',
        component: () => import('@/views/system/dict/data.vue'),
        name: 'Data',
        meta: {
          title: '字典数据',
          activeMenu: '/system/dict',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
    ],
  },
  {
    path: '/monitor/job-log',
    component: DEFAULT_LAYOUT,
    hidden: true,
    permissions: ['monitor:job:list'],
    meta: {requiresAuth: true, hideInMenu: true, roles: ['*']},
    children: [
      {
        path: 'index/:jobId(\\d+)',
        component: () => import('@/views/monitor/job/log.vue'),
        name: 'JobLog',
        meta: {
          title: '调度日志',
          activeMenu: '/monitor/job',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
    ],
  },
  {
    path: '/tool/gen-edit',
    component: DEFAULT_LAYOUT,
    hidden: true,
    permissions: ['tool:gen:edit'],
    meta: {requiresAuth: true, hideInMenu: true, roles: ['*']},
    children: [
      {
        path: 'index/:tableId(\\d+)',
        component: () => import('@/views/tool/gen/editTable.vue'),
        name: 'GenEdit',
        meta: {
          title: '修改生成配置',
          activeMenu: '/tool/gen',
          requiresAuth: true,
          roles: ['*'],
          hideInMenu: true,
        },
      },
    ],
  },
];
