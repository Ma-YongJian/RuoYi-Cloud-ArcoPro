import {defineStore} from 'pinia';
import {Modal} from '@arco-design/web-vue';
import defaultAvatarUrl from '@/assets/logo.svg?url';
import {
  getUserInfo,
  login as userLogin,
  LoginData,
  logout as userLogout,
} from '@/api/user';
import {clearToken, setToken} from '@/utils/auth';
import {removeRouteListener} from '@/utils/route-listener';
import {getAppRouter} from '@/utils/app-router-bridge';
import getRegisteredStore from '@/utils/pinia-internal';
import defaultSettings from '@/config/settings.json';
import {UserAction} from './types';
import useAppStore from '../app';

const env = import.meta.env.VITE_APP_BASE_API || '/dev-api';

function isHttp(url: string) {
  return /^(https?:|\/\/)/.test(url);
}

const useUserStore = defineStore('user', {
  state: (): UserAction => ({
    permissions: [],
    roles: [],
    user: {
      avatar: '',
      dept: {
        deptName: '',
      },
    },
  }),

  getters: {
    userInfo(state: UserAction): UserAction {
      return {...state};
    },
  },

  actions: {
    setInfo(partial: Partial<UserAction>) {
      if (partial.user?.avatar !== undefined) {
        const av = partial.user.avatar;
        if (av && !isHttp(av)) {
          partial.user.avatar = env + av;
        } else if (!av) {
          partial.user.avatar = defaultAvatarUrl;
        }
      }
      this.$patch(partial);
    },

    resetInfo() {
      this.$reset();
    },

    /** 登录后首次拉取用户信息（与 RuoYi-Vue3 getInfo 字段一致） */
    async populateAfterLogin() {
      const res = (await getUserInfo()) as Record<string, unknown>;
      const roles = (res.roles as string[])?.length
          ? [...(res.roles as string[])]
          : ['ROLE_DEFAULT'];
      const permissions = [...((res.permissions as string[]) || [])];
      this.setInfo({
        user: (res.user || this.user) as UserAction['user'],
        roles,
        permissions,
      });

      const goProfile = () => {
        getAppRouter()?.push({name: 'Setting', query: {tab: 'password'}});
      };
      if (res.isDefaultModifyPwd) {
        Modal.warning({
          title: '安全提示',
          content: '您的密码还是初始密码，请修改密码！',
          okText: '确定',
          onOk: goProfile,
        });
      } else if (res.isPasswordExpired) {
        Modal.warning({
          title: '安全提示',
          content: '您的密码已过期，请尽快修改密码！',
          okText: '确定',
          onOk: goProfile,
        });
      }
    },

    /** 兼容旧调用：与 populateAfterLogin 相同 */
    async info() {
      await this.populateAfterLogin();
    },

    async login(loginForm: LoginData) {
      try {
        const res = (await userLogin(loginForm)) as { data?: { access_token?: string }; token?: string };
        const token = res?.data?.access_token || res?.token;
        if (!token) {
          throw new Error('登录响应缺少 token');
        }
        setToken(token);
      } catch (err) {
        clearToken();
        throw err;
      }
    },

    logoutCallBack() {
      getRegisteredStore<{ reset: () => void }>('permission')?.reset();
      const appStore = useAppStore();
      this.resetInfo();
      clearToken();
      removeRouteListener();
      appStore.clearServerMenu();
      if (defaultSettings.menuFromServer) {
        window.location.href = `${window.location.origin}/login`;
      }
    },

    async logout() {
      try {
        await userLogout();
      } finally {
        this.logoutCallBack();
      }
    },
  },
});

export default useUserStore;
