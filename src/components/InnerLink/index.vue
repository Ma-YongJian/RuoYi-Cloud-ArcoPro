<template>
  <div :style="{ height }">
    <a-spin v-if="loading" :loading="loading" tip="正在加载页面，请稍候！" style="width: 100%; height: 100%"/>
    <iframe
        v-show="!loading"
        :id="iframeId"
        ref="iframeRef"
        :src="frameSrc"
        style="width: 100%; height: 100%; border: none"
    />
  </div>
</template>

<script lang="ts" setup>
import {computed, onMounted, ref} from 'vue';
import {useRoute} from 'vue-router';

const props = withDefaults(
    defineProps<{
      src?: string;
      iframeId?: string;
    }>(),
    {
      src: '',
      iframeId: 'ruoyi-inner',
    }
);

const route = useRoute();
const frameSrc = computed(
    () => props.src || (route.meta?.link as string) || '/'
);

const loading = ref(true);
const height = ref(`${document.documentElement.clientHeight - 94.5}px`);
const iframeRef = ref<HTMLIFrameElement | null>(null);

onMounted(() => {
  const el = iframeRef.value;
  if (el) {
    el.onload = () => {
      loading.value = false;
    };
  }
});
</script>
