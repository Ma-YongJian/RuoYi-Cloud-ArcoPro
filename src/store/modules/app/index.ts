import {defineStore} from 'pinia';
import {Notification} from '@arco-design/web-vue';
import type {NotificationReturn} from '@arco-design/web-vue/es/notification/interface';
import type {RouteRecordNormalized} from 'vue-router';
import defaultSettings from '@/config/settings.json';
import {getMenuList} from '@/api/user';
import {AppState} from './types';

/** 页面配置「确定」后写入本地，刷新后仍生效（不写 settings.json） */
const APP_UI_STORAGE_KEY = 'ruoyi-arco-app-ui-settings';

const PERSIST_UI_KEYS = [
  'theme',
  'colorWeak',
  'navbar',
  'menu',
  'hideMenu',
  'menuCollapse',
  'footer',
  'themeColor',
  'menuWidth',
  'device',
  'tabBar',
] as const;

function loadPersistedUi(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(APP_UI_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return PERSIST_UI_KEYS.reduce<Partial<AppState>>((out, k) => {
      if (k in parsed) {
        (out as Record<string, unknown>)[k] = parsed[k];
      }
      return out;
    }, {});
  } catch {
    return {};
  }
}

const useAppStore = defineStore('app', {
  state: (): AppState => ({
    ...defaultSettings,
    ...loadPersistedUi(),
    serverMenu: [],
    globalSettings: false,
  }),

  getters: {
    appCurrentSetting(state: AppState): AppState {
      return {...state};
    },
    appDevice(state: AppState) {
      return state.device;
    },
    appAsyncMenus(state: AppState): RouteRecordNormalized[] {
      return state.serverMenu as unknown as RouteRecordNormalized[];
    },
  },

  actions: {
    // Update app settings
    updateSettings(partial: Partial<AppState>) {
      // @ts-ignore-next-line
      this.$patch(partial);
    },

    // Change theme color
    toggleTheme(dark: boolean) {
      if (dark) {
        this.theme = 'dark';
        document.body.setAttribute('arco-theme', 'dark');
      } else {
        this.theme = 'light';
        document.body.removeAttribute('arco-theme');
      }
    },
    toggleDevice(device: string) {
      this.device = device;
    },
    toggleMenu(value: boolean) {
      this.hideMenu = value;
    },
    async fetchServerMenuConfig() {
      let notifyInstance: NotificationReturn | null = null;
      try {
        notifyInstance = Notification.info({
          id: 'menuNotice', // Keep the instance id the same
          content: 'loading',
          closable: true,
        });
        const {data} = await getMenuList();
        this.serverMenu = data;
      } catch (error) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        notifyInstance = Notification.error({
          id: 'menuNotice',
          content: 'error',
          closable: true,
        });
      }
    },
    clearServerMenu() {
      this.serverMenu = [];
    },

    persistUiSettingsToStorage() {
      const payload = PERSIST_UI_KEYS.reduce<Record<string, unknown>>(
        (acc, k) => {
          acc[k] = this[k as keyof AppState];
          return acc;
        },
        {},
      );
      localStorage.setItem(APP_UI_STORAGE_KEY, JSON.stringify(payload));
    },
  },
});

export default useAppStore;
