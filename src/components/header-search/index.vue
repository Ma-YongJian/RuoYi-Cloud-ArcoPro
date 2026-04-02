<template>
  <div class="header-search">
    <a-tooltip content="菜单搜索">
      <a-button
        class="nav-btn"
        type="outline"
        shape="circle"
        @click="show = true"
      >
        <template #icon>
          <icon-search />
        </template>
      </a-button>
    </a-tooltip>
    <a-modal
      v-model:visible="show"
      :footer="false"
      :mask-closable="true"
      :closable="true"
      :align-center="false"
      :style="{ top: '0px' }"
      width="600px"
      unmount-on-close
      body-class="header-search-modal-body"
      @cancel="onModalCancel"
    >
      <a-input
        ref="inputRef"
        v-model="search"
        size="large"
        allow-clear
        placeholder="菜单搜索，支持标题、路径模糊查询"
        @keydown.up.prevent="navigateResult('up')"
        @keydown.down.prevent="navigateResult('down')"
        @keydown.enter.prevent="selectActiveResult"
        @keydown.esc.prevent="show = false"
      >
        <template #prefix>
          <icon-search />
        </template>
      </a-input>
      <div v-if="search && options.length > 0" class="result-count">
        找到 <strong>{{ options.length }}</strong> 个结果
      </div>
      <div class="result-wrap">
        <a-scrollbar style="height: 280px; overflow: auto">
          <div
            v-for="(item, index) in options"
            :key="item.path + (item.query || '')"
            class="search-item"
            :class="{ 'is-active': index === activeIndex }"
            :style="activeStyle(index)"
            @mouseenter="activeIndex = index"
            @mouseleave="activeIndex = -1"
            @click="change(item)"
          >
            <div class="left">
              <functional-icons
                v-if="item.icon"
                class="menu-icon"
                :icon="item.icon"
              />
              <icon-menu v-else />
            </div>
            <div class="search-info">
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div class="menu-title" v-html="highlightText(item.titleStr)" />
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div class="menu-path" v-html="highlightText(item.path)" />
            </div>
            <icon-arrow-right
              v-show="index === activeIndex"
              class="enter-icon"
            />
          </div>
          <div v-if="search && options.length === 0" class="empty-state">
            <icon-search class="empty-icon" />
            <p class="empty-text">
              未找到 "<strong>{{ search }}</strong
              >" 相关菜单
            </p>
            <p class="empty-tip">试试其他关键词或路径</p>
          </div>
        </a-scrollbar>
      </div>
      <div class="search-footer">
        <span class="shortcut-item"><kbd>↑</kbd><kbd>↓</kbd> 切换</span>
        <span class="shortcut-item"><kbd>↵</kbd> 选择</span>
        <span class="shortcut-item"><kbd>Esc</kbd> 关闭</span>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import Fuse from 'fuse.js';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import {
  IconArrowRight,
  IconMenu,
  IconSearch,
} from '@arco-design/web-vue/es/icon';
import useAppStore from '@/store/modules/app';
import { usePermissionStore } from '@/store/modules/permission';
import appClientMenus from '@/router/app-menus';
import { openWindow } from '@/utils/index';
import { getNormalPath, isHttp } from '@/utils/ruoyi-path';
import FunctionalIcons from '@/components/functional-icons/index.vue';

interface SearchItem {
  path: string;
  titleStr: string;
  titleParts: string[];
  icon?: string;
  query?: string;
}

const router = useRouter();
const appStore = useAppStore();
const permissionStore = usePermissionStore();

const search = ref('');
const options = ref<SearchItem[]>([]);
const searchPool = ref<SearchItem[]>([]);
const activeIndex = ref(-1);
const show = ref(false);
const fuse = ref<Fuse<SearchItem> | undefined>();
const inputRef = ref();

const routeSource = computed(() =>
  appStore.menuFromServer ? permissionStore.sidebarRouters : appClientMenus
);

function isHidden(r: RouteRecordRaw) {
  return Boolean((r as { hidden?: boolean }).hidden || r.meta?.hideInMenu);
}

function generateRoutes(
  routes: RouteRecordRaw[],
  basePath = '',
  prefixTitle: string[] = []
): SearchItem[] {
  return routes.flatMap((r) => {
    if (isHidden(r)) {
      return [];
    }
    const rawPath =
      r.path?.length && r.path[0] === '/' ? r.path : `/${r.path || ''}`;
    const data: SearchItem = {
      path: !isHttp(r.path || '')
        ? getNormalPath(basePath + rawPath)
        : (r.path as string),
      titleParts: [...prefixTitle],
      titleStr: '',
      icon: (r.meta?.icon as string) || '',
    };
    if (r.meta?.title) {
      data.titleParts = [...data.titleParts, String(r.meta.title)];
      data.titleStr = data.titleParts.join(' / ');
    }
    if ((r as { query?: string }).query) {
      data.query = (r as { query?: string }).query;
    }
    const red = r.redirect;
    const redStr = typeof red === 'string' ? red : '';
    const self: SearchItem[] =
      r.meta?.title && redStr !== 'noRedirect' ? [data] : [];
    const child = r.children?.length
      ? generateRoutes(r.children, data.path, data.titleParts)
      : [];
    return [...self, ...child];
  });
}

function initFuse(list: SearchItem[]) {
  fuse.value = new Fuse(list, {
    shouldSort: true,
    threshold: 0.2,
    distance: 100,
    minMatchCharLength: 1,
    keys: [
      { name: 'titleStr', weight: 0.7 },
      { name: 'path', weight: 0.3 },
    ],
  });
}

function querySearch(query: string) {
  activeIndex.value = -1;
  if (query !== '') {
    const q = query.toLowerCase();
    const pathMatches = searchPool.value.filter((item) =>
      item.path.toLowerCase().includes(q)
    );
    const fuseMatches = fuse.value?.search(query).map((x) => x.item) || [];
    const merged: SearchItem[] = [...pathMatches];
    fuseMatches.forEach((item) => {
      if (!merged.find((m) => m.path === item.path && m.query === item.query)) {
        merged.push(item);
      }
    });
    options.value = merged;
  } else {
    options.value = searchPool.value;
  }
}

function rebuildPool() {
  const raw = routeSource.value || [];
  searchPool.value = generateRoutes(raw as RouteRecordRaw[]);
  initFuse(searchPool.value);
  if (!search.value) {
    options.value = searchPool.value;
  } else {
    querySearch(search.value);
  }
}

watch(
  routeSource,
  () => {
    rebuildPool();
  },
  { deep: true }
);

onMounted(() => {
  rebuildPool();
});

function focusSearchInput() {
  nextTick(() => {
    const root = inputRef.value?.$el as HTMLElement | undefined;
    const el = root?.querySelector?.('input') as HTMLInputElement | undefined;
    el?.focus();
  });
}

function onModalCancel() {
  search.value = '';
  options.value = searchPool.value;
  activeIndex.value = -1;
}

function change(val: SearchItem) {
  const { path: p, query } = val;
  if (isHttp(p)) {
    const idx = p.indexOf('http');
    openWindow(p.slice(idx));
  } else if (query) {
    try {
      router.push({ path: p, query: JSON.parse(query) });
    } catch {
      router.push(p);
    }
  } else {
    router.push(p);
  }
  show.value = false;
  onModalCancel();
}

function activeStyle(index: number) {
  if (index !== activeIndex.value) {
    return {};
  }
  return {
    backgroundColor: 'rgb(var(--primary-6))',
    color: '#fff',
  };
}

function navigateResult(direction: 'up' | 'down') {
  if (direction === 'up') {
    activeIndex.value =
      activeIndex.value <= 0 ? options.value.length - 1 : activeIndex.value - 1;
  } else {
    activeIndex.value =
      activeIndex.value >= options.value.length - 1 ? 0 : activeIndex.value + 1;
  }
}

function selectActiveResult() {
  if (options.value.length > 0 && activeIndex.value >= 0) {
    change(options.value[activeIndex.value]);
  }
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text: string) {
  if (!text) {
    return '';
  }
  if (!search.value) {
    return text;
  }
  const keyword = escapeRegExp(search.value);
  const reg = new RegExp(`(${keyword})`, 'gi');
  return text.replace(reg, '<span class="header-search-highlight">$1</span>');
}

watch(show, (v) => {
  if (v) {
    if (!search.value) {
      options.value = searchPool.value;
    }
    focusSearchInput();
  }
});

watch(search, (q) => {
  querySearch(q || '');
});
</script>

<style scoped lang="less">
.header-search {
  display: inline-flex;
  align-items: center;
}

.nav-btn {
  border-color: rgb(var(--gray-2));
  color: rgb(var(--gray-8));
  font-size: 16px;
}

:deep(.header-search-highlight) {
  color: rgb(var(--red-6));
  font-weight: 600;
}

.is-active :deep(.header-search-highlight) {
  color: rgba(255, 255, 255, 0.95);
}

.result-count {
  padding: 8px 0 0;
  font-size: 12px;
  color: var(--color-text-3);

  strong {
    color: rgb(var(--red-6));
  }
}

.result-wrap {
  margin: 8px 0 0;
}

.search-item {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 8px 10px 8px 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
  transition: background 0.15s;

  .left {
    width: 48px;
    text-align: center;
    flex-shrink: 0;
    display: flex;
    justify-content: center;
    color: var(--color-text-2);

    .menu-icon {
      font-size: 18px;
    }
  }

  .search-info {
    flex: 1;
    min-width: 0;
    padding-left: 4px;
  }

  .menu-title,
  .menu-path {
    line-height: 20px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .menu-path {
    font-size: 11px;
    color: var(--color-text-3);
  }

  .enter-icon {
    flex-shrink: 0;
    font-size: 14px;
  }
}

.is-active .menu-path {
  color: rgba(255, 255, 255, 0.85);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 240px;
  color: var(--color-text-3);

  .empty-icon {
    font-size: 40px;
    margin-bottom: 12px;
    opacity: 0.35;
  }

  .empty-text {
    margin: 0 0 6px;
    font-size: 14px;
  }

  .empty-tip {
    margin: 0;
    font-size: 12px;
    opacity: 0.8;
  }
}

.search-footer {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border-2);
  font-size: 12px;
  color: var(--color-text-3);

  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    margin: 0 2px;
    padding: 0 5px;
    border: 1px solid var(--color-border-3);
    border-radius: 4px;
    background: var(--color-fill-2);
    font-size: 11px;
    font-family: inherit;
  }
}
</style>

<style lang="less">
.header-search-modal-body {
  padding-top: 8px;
}
</style>
