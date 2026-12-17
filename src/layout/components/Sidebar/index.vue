<template>
  <div class="sidebar-shell" :class="{ 'has-logo': showLogo }" :style="menuStyle">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar :class="sideTheme" wrap-class="scrollbar-wrapper">
      <transition :enter-active-class="animateConfig.menuSearchAnimate.enter" mode="out-in">
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :unique-opened="true"
          :collapse-transition="false"
          :popper-offset="12"
          mode="vertical"
        >
          <sidebar-item v-for="(r, index) in sidebarRouters" :key="r.path + index" :item="r" :base-path="r.path" />
        </el-menu>
      </transition>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { RouteRecordRaw } from 'vue-router';
import animateConfig from '@/animate';
import { constantRoutes } from '@/router';
import { useAppStore } from '@/store/modules/app';
import { usePermissionStore } from '@/store/modules/permission';
import { useSettingsStore } from '@/store/modules/settings';
import Logo from './Logo.vue';
import SidebarItem from './SidebarItem.vue';

const route = useRoute();
const appStore = useAppStore();
const settingsStore = useSettingsStore();
const permissionStore = usePermissionStore();
const merchantFallbackRoutes = computed<RouteRecordRaw[]>(() => {
  const xiyeRoute = constantRoutes.find((item) => item.path === '/xiye');
  return (xiyeRoute?.children || [])
    .filter((item) => !item.hidden)
    .map((item) => ({
      ...item,
      path: item.path?.startsWith('/') ? item.path : `/xiye/${item.path}`
    }));
});
const platformFallbackRoutes = computed<RouteRecordRaw[]>(() => {
  const platformRoute = constantRoutes.find((item) => item.path === '/xiye-platform');
  return (platformRoute?.children || [])
    .filter((item) => !item.hidden)
    .map((item) => ({
      ...item,
      path: item.path?.startsWith('/') ? item.path : `/xiye-platform/${item.path}`
    }));
});
const sidebarRouters = computed<RouteRecordRaw[]>(() => {
  const routes = permissionStore.getSidebarRoutes() || [];
  const hasVisibleRoute = routes.some((item) => !item.hidden);
  if (hasVisibleRoute) {
    return routes;
  }
  if (route.path.startsWith('/xiye') && !route.path.startsWith('/xiye-platform')) {
    return merchantFallbackRoutes.value;
  }
  if (route.path.startsWith('/xiye-platform')) {
    return platformFallbackRoutes.value;
  }
  return routes;
});
const showLogo = computed(() => settingsStore.sidebarLogo);
const sideTheme = computed(() => settingsStore.sideTheme);
const theme = computed(() => settingsStore.theme);
const isMerchantDesktop = computed(() => route.path.startsWith('/xiye') && !route.path.startsWith('/xiye-platform') && appStore.device !== 'mobile');
const isCollapse = computed(() => (isMerchantDesktop.value ? false : !appStore.sidebar.opened));

const activeMenu = computed(() => {
  const { meta, path } = route;
  // if set path, the sidebar will highlight the path you set
  if (meta.activeMenu) {
    return meta.activeMenu;
  }
  return path;
});

const bgColor = computed(() => (sideTheme.value === 'theme-dark' ? '#111827' : '#ffffff'));
const textColor = computed(() => (sideTheme.value === 'theme-dark' ? '#e5edf8' : '#1f2937'));
const menuStyle = computed(() => ({
  backgroundColor: bgColor.value,
  '--el-menu-bg-color': bgColor.value,
  '--el-menu-text-color': textColor.value,
  '--el-menu-active-color': theme.value
}));
</script>

<style lang="scss" scoped>
.sidebar-shell {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 8px 12px;
  border: 1px solid var(--app-sidebar-border);
  border-radius: var(--app-radius-base);
  box-shadow: var(--app-shadow-sm);
  background: v-bind(bgColor) !important;
  overflow: hidden;
}

:deep(.el-scrollbar__view) {
  min-height: 0;
  padding-bottom: 12px;
}

:deep(.el-scrollbar) {
  flex: 1;
  min-height: 0;
  height: auto !important;
}

:deep(.el-scrollbar__wrap) {
  height: 100%;
  overflow-x: hidden;
}
</style>
