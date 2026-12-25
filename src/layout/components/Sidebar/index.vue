<template>
  <div class="sidebar-shell" :class="{ 'has-logo': showLogo, 'business-sidebar': isBusinessLayout }" :style="menuStyle">
    <router-link v-if="isBusinessLayout" class="merchant-wordmark" :to="isMerchantLayout ? '/xiye/dashboard' : '/xiye-platform/dashboard'">
      <span>OOTD<sup>✳</sup></span>
      <small>{{ isMerchantLayout ? '商户后台' : '平台管理' }}</small>
    </router-link>
    <logo v-else-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar :class="sideTheme" wrap-class="scrollbar-wrapper">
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
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { RouteRecordRaw } from 'vue-router';
import { useAppStore } from '@/store/modules/app';
import { usePermissionStore } from '@/store/modules/permission';
import { useSettingsStore } from '@/store/modules/settings';
import Logo from './Logo.vue';
import SidebarItem from './SidebarItem.vue';

const route = useRoute();
const appStore = useAppStore();
const settingsStore = useSettingsStore();
const permissionStore = usePermissionStore();
const sidebarRouters = computed<RouteRecordRaw[]>(() => permissionStore.getSidebarRoutes() || []);
const showLogo = computed(() => settingsStore.sidebarLogo);
const isMerchantLayout = computed(() => route.path.startsWith('/xiye') && !route.path.startsWith('/xiye-platform'));
const isBusinessLayout = computed(() => route.path.startsWith('/xiye'));
const sideTheme = computed(() => (isBusinessLayout.value ? 'theme-light' : settingsStore.sideTheme));
const theme = computed(() => (isBusinessLayout.value ? '#d94a32' : settingsStore.theme));
const isCollapse = computed(() => (appStore.device === 'mobile' ? false : !appStore.sidebar.opened));
const activeMenu = computed(() => String(route.meta.activeMenu || route.path));
const bgColor = computed(() => (sideTheme.value === 'theme-dark' ? '#111827' : '#ffffff'));
const textColor = computed(() => (sideTheme.value === 'theme-dark' ? '#e5edf8' : '#18181b'));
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
:deep(.el-scrollbar__view) { min-height: 0; padding-bottom: 12px; }
:deep(.el-scrollbar) { flex: 1; min-height: 0; height: auto !important; }
:deep(.el-scrollbar__wrap) { height: 100%; overflow-x: hidden; }
</style>
