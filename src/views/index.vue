<template>
  <div class="container">
    <a-row :gutter="20">
      <a-col :xs="24" :lg="14">
        <a-space direction="vertical" size="large" fill>
          <a-typography-title :heading="4">
            若依后台管理框架
          </a-typography-title>
          <a-typography-paragraph>
            基于 Spring Boot 与 Vue3 的前后端分离权限管理系统；本页为对接
            RuoYi-Cloud 后端的 Arco Design 管理端首页。
          </a-typography-paragraph>
          <a-space>
            <a-tag color="red">免费开源</a-tag>
            <a-typography-text type="secondary"
              >当前版本 v{{ version }}</a-typography-text
            >
          </a-space>
          <a-space>
            <a-button
              type="primary"
              @click="
                go('https://gitee.com/Maverick_Ma/ruoyi-cloud-arco-pro.git')
              "
            >
              访问码云
            </a-button>
            <a-button
              @click="
                go('https://gitee.com/Maverick_Ma/ruoyi-cloud-arco-pro.git')
              "
              >访问主页</a-button
            >
          </a-space>
        </a-space>
      </a-col>
    </a-row>
  </div>
</template>

<script lang="ts" setup>
const version = '3.9.2';

function go(url: string) {
  window.open(url, '_blank');
}
</script>

<style scoped lang="less">
.container {
  padding: 20px 24px;
}
</style>
