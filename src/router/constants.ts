export const WHITE_LIST = [
    {name: 'notFound', children: []},
    {name: 'login', children: []},
    {name: 'Redirect', children: []},
    {
        name: 'dashboard', children: [
            {name: 'Workplace',},
            {name: 'DashboardMonitor',},
        ]
    },
    {
        name: 'user', children: [
            {name: 'Info',},
            {name: 'Setting',}
        ]
    },
];

/** 服务端动态路由模式下，不依赖扁平菜单匹配时的路由名白名单 */
export const SERVER_ROUTE_NAME_WHITE_LIST = new Set<string>([
    'login',
    'notFound',
    '403',
    '404',
    '500',
    'Redirect',
    'redirectWrapper',
    'Index',
    'Profile',
]);

export const NOT_FOUND = {
    name: 'notFound',
};

export const REDIRECT_ROUTE_NAME = 'Redirect';

/** 多页签固定第一项、关闭全部后回到的路由（与若依默认首页 /index 一致，非 Arco 原模板的「工作台」） */
export const DEFAULT_ROUTE_NAME = 'Index';

export const DEFAULT_ROUTE = {
    title: '首页',
    name: DEFAULT_ROUTE_NAME,
    fullPath: '/index',
};
