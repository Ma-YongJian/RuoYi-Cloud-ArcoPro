<template>
  <component :is="iconComponent" v-if="iconComponent"/>
</template>

<script lang="ts" setup>
import {computed, resolveDynamicComponent} from 'vue';
import {IconMenu} from '@arco-design/web-vue/es/icon';
import ruoyiMenuIconToArco from '@/utils/ruoyi-menu-icon';

const props = defineProps<{
  icon?: string;
}>();

const iconComponent = computed(() => {
  const name = ruoyiMenuIconToArco(props.icon);
  const resolved = resolveDynamicComponent(name);
  if (typeof resolved === 'string' || !resolved) {
    return IconMenu;
  }
  return resolved;
});
</script>
