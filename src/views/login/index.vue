<template>
  <div class="container">
    <video class="bg-video" autoplay muted loop playsinline aria-hidden="true">
      <source :src="loginBgVideo" type="video/mp4" />
    </video>
    <div class="logo">
      <img
        alt="logo"
        src="//p3-armor.byteimg.com/tos-cn-i-49unhts6dw/dfdba5317c0c20ce20e64fac803d52bc.svg~tplv-49unhts6dw-image.image"
      />
      <div class="logo-text">RuoYi - Arco Pro</div>
    </div>
    <div class="content">
      <div class="content-inner">
        <LoginForm />
      </div>
      <div class="footer">
        <Footer />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import loginBgVideo from '@/assets/images/index-back.mp4';
import Footer from '@/components/footer/index.vue';
import LoginForm from './components/login-form.vue';
</script>

<style lang="less" scoped>
.container {
  position: relative;
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.bg-video {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.content {
  position: relative;
  z-index: 2;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 40px 24px 56px;
  box-sizing: border-box;
}

.content-inner {
  width: 100%;
  max-width: 400px;
  padding: 40px 36px 32px;
  background: rgba(255, 255, 255, 0.94);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  backdrop-filter: blur(8px);
}

.footer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;

  :deep(.footer) {
    color: var(--color-text-3);
    background: transparent !important;
  }
}

.logo {
  position: fixed;
  top: 24px;
  left: 22px;
  z-index: 3;
  display: inline-flex;
  align-items: center;

  &-text {
    margin-right: 4px;
    margin-left: 4px;
    color: var(--color-text-1);
    font-size: 20px;
  }
}
</style>

<style lang="less" scoped>
@media (max-width: @screen-lg) {
  .content {
    padding: 24px 16px 48px;
  }

  .content-inner {
    max-width: 100%;
  }
}
</style>
