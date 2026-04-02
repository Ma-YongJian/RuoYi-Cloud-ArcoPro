import {createApp} from 'vue';
import ArcoVue from '@arco-design/web-vue';
import ArcoVueIcon from '@arco-design/web-vue/es/icon';
import globalComponents from '@/components';
import {setAppRouter} from '@/utils/app-router-bridge';
import router from './router';
import store, {useAppStore} from './store';
import directive from './directive';
import App from './App.vue';
import '@arco-design/web-vue/dist/arco.css';
import '@/assets/style/global.less';
import '@/api/interceptor';

setAppRouter(router);

const app = createApp(App);

app.use(ArcoVue, {});
app.use(ArcoVueIcon);

app.use(router);
app.use(store);
const appStore = useAppStore();
appStore.toggleTheme(appStore.theme === 'dark');
document.body.style.filter = appStore.colorWeak ? 'invert(80%)' : 'none';
app.use(globalComponents);
app.use(directive);

// 等初始导航（含拉用户信息、注入动态路由）完成后再挂载，避免刷新深链时先匹配到 404 再纠正的闪断
router.isReady().then(() => {
  app.mount('#app');
});
