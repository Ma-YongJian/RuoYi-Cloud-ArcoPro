import {createPinia} from 'pinia';

const pinia = createPinia();

export {default as useAppStore} from './modules/app';
export {usePermissionStore} from './modules/permission';
export {default as useUserStore} from './modules/user';
export {default as useTabBarStore} from './modules/tab-bar';

export default pinia;
