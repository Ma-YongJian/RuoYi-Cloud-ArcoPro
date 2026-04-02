<template>
  <div v-if="!appStore.navbar" class="fixed-settings" @click="setVisible">
    <a-button type="primary">
      <template #icon>
        <icon-settings/>
      </template>
    </a-button>
  </div>
  <a-drawer
      :width="300"
      unmount-on-close
      :visible="visible"
      :cancel-text="'关闭'"
      :ok-text="'确定'"
      @ok="confirmSettings"
      @cancel="cancel"
  >
    <template #title> {{ '页面配置' }}</template>
    <Block :options="contentOpts" :title="'内容区域'"/>
    <Block :options="othersOpts" :title="'其他设置'"/>
    <a-alert>{{ '配置修改后点击"确定"按钮即可保存并生效。' }}</a-alert>
  </a-drawer>
</template>

<script lang="ts" setup>
import {computed} from 'vue';
import {Message} from '@arco-design/web-vue';
import {useAppStore} from '@/store';
import Block from './block.vue';

const emit = defineEmits(['cancel']);

const appStore = useAppStore();
const visible = computed(() => appStore.globalSettings);
const contentOpts = computed(() => [
  {name: '导航栏', key: 'navbar', defaultVal: appStore.navbar},
  {
    name: '菜单栏',
    key: 'menu',
    defaultVal: appStore.menu,
  },
  {name: '底部', key: 'footer', defaultVal: appStore.footer},
  {name: '多页签', key: 'tabBar', defaultVal: appStore.tabBar},
  {
    name: '菜单宽度 (px)',
    key: 'menuWidth',
    defaultVal: appStore.menuWidth,
    type: 'number',
  },
]);
const othersOpts = computed(() => [
  {
    name: '色弱模式',
    key: 'colorWeak',
    defaultVal: appStore.colorWeak,
  },
]);

const cancel = () => {
  appStore.updateSettings({globalSettings: false});
  emit('cancel');
};
const confirmSettings = () => {
  appStore.persistUiSettingsToStorage();
  Message.success('已保存并生效');
  cancel();
};
const setVisible = () => {
  appStore.updateSettings({globalSettings: true});
};
</script>

<style scoped lang="less">
.fixed-settings {
  position: fixed;
  top: 280px;
  right: 0;

  svg {
    font-size: 18px;
    vertical-align: -4px;
  }
}
</style>
