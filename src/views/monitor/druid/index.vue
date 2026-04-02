<template>
  <div class="container">
    <Breadcrumb :items="['系统监控', '数据监控']"></Breadcrumb>
    <i-frame :src="state.url"></i-frame>
  </div>
</template>

<script lang="ts" setup>
import IFrame from '@/components/iframe/index.vue';

const env = import.meta.env.VITE_APP_BASE_API || '/dev-api';
const state = {
  url: `${env}/druid/index.html`,
};
</script>

<style scoped>
.container {
  padding: 0 20px 20px 20px;
}
</style>
