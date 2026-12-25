<template>
  <div class="navbar" :class="['nav' + navType, { 'business-navbar': isBusinessLayout }]">
    <div class="navbar-left">
      <div v-if="navType !== NavTypeEnum.TOP" class="hamburger-shell">
        <hamburger id="hamburger-container" :is-active="appStore.sidebar.opened" class="hamburger-container" @toggle-click="toggleSideBar" />
      </div>
      <router-link v-else-if="showLogo" to="/" class="navtop-logo-shell">OOTD</router-link>
      <div class="nav-context">
        <breadcrumb v-if="navType == NavTypeEnum.LEFT && !isBusinessLayout" id="breadcrumb-container" class="breadcrumb-container" />
        <top-nav v-if="navType == NavTypeEnum.MIX" id="topmenu-container" class="topmenu-container" />
        <top-bar v-if="navType == NavTypeEnum.TOP" id="topbar-container" class="topbar-container" />
        <span v-if="isBusinessLayout" class="business-page-title">{{ route.meta.title || (isMerchantLayout ? '商户后台' : '平台管理') }}</span>
      </div>
    </div>
    <div class="right-menu">
      <xiye-store-selector v-if="isMerchantLayout" />
      <el-dropdown class="avatar-dropdown" trigger="click" @command="handleCommand">
        <div class="avatar-wrapper">
          <span class="avatar-mark">{{ displayName.slice(0, 1) }}</span>
          <span class="avatar-name">{{ displayName }}</span>
          <el-icon class="avatar-arrow"><CaretBottom /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/user/profile"><el-dropdown-item>个人中心</el-dropdown-item></router-link>
            <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ElMessageBoxOptions } from 'element-plus';
import { CaretBottom } from '@element-plus/icons-vue';
import { NavTypeEnum } from '@/enums/NavTypeEnum';
import tab from '@/plugins/tab';
import router from '@/router';
import { useAppStore } from '@/store/modules/app';
import { useSettingsStore } from '@/store/modules/settings';
import { useUserStore } from '@/store/modules/user';
import TopBar from './TopBar/index.vue';
import XiyeStoreSelector from './XiyeStoreSelector/index.vue';

const appStore = useAppStore();
const userStore = useUserStore();
const settingsStore = useSettingsStore();
const route = useRoute();
const navType = computed(() => settingsStore.navType);
const showLogo = computed(() => settingsStore.sidebarLogo);
const displayName = computed(() => userStore.nickname || '管理员');
const isMerchantLayout = computed(() => route.path.startsWith('/xiye') && !route.path.startsWith('/xiye-platform'));
const isBusinessLayout = computed(() => route.path.startsWith('/xiye'));
const toggleSideBar = () => appStore.toggleSideBar(false);

async function logout() {
  await ElMessageBox.confirm('确定退出当前账号吗？', '退出登录', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  } as ElMessageBoxOptions);
  await userStore.logout();
  const loginPath = isMerchantLayout.value ? '/merchant-login' : '/login';
  await router.replace({ path: loginPath, query: { redirect: encodeURIComponent(router.currentRoute.value.fullPath || '/') } });
  tab.closeAllPage();
}

const handleCommand = (command: string) => {
  if (command === 'logout') void logout();
};
</script>

<style lang="scss" scoped>
.navbar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 16px;
  overflow: hidden;
  background: #fff;
  border-bottom: 1px solid var(--app-navbar-border);
}
.navbar-left, .right-menu, .nav-context, .avatar-wrapper { display: flex; align-items: center; }
.navbar-left { flex: 1; min-width: 0; gap: 12px; }
.nav-context { min-width: 0; }
.hamburger-shell { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; color: var(--app-text-muted); }
.hamburger-container { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; cursor: pointer; }
.business-page-title { overflow: hidden; color: var(--ootd-text, #18181b); font-size: 14px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.right-menu { flex: none; gap: 12px; margin-left: auto; }
.avatar-dropdown { outline: none; }
.avatar-wrapper { gap: 8px; min-height: 36px; padding: 0 4px; cursor: pointer; }
.avatar-mark { display: grid; place-items: center; width: 28px; height: 28px; color: #fff; font-size: 13px; font-weight: 600; background: var(--ootd-text, #18181b); border-radius: 50%; }
.avatar-name { max-width: 120px; overflow: hidden; color: var(--ootd-text, #18181b); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.avatar-arrow { color: var(--ootd-muted, #71717a); font-size: 12px; }
.navtop-logo-shell { margin-right: 12px; color: var(--ootd-text, #18181b); font-size: 20px; font-weight: 800; text-decoration: none; }
.topbar-container { flex: 1; min-width: 0; }
:deep(.el-select .el-input__wrapper) { height: 32px; }
@media (max-width: 640px) {
  .navbar { padding: 0 10px; }
  .avatar-name { display: none; }
  .business-page-title { max-width: 130px; }
  .business-navbar .business-page-title { display: none; }
  .business-navbar .right-menu { gap: 8px; }
}
</style>
