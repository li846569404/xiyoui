<template>
  <div :class="classObj" class="app-wrapper" :style="{ '--current-color': theme }">
    <div v-if="device === 'mobile' && sidebar.opened" class="drawer-bg" @click="handleClickOutside" />
    <side-bar v-if="showSidebar" class="sidebar-container" />
    <div :class="{ hasTagsView: needTagsView, sidebarHide: sidebar.hide, 'merchant-clean-layout': isMerchantLayout }" class="main-container">
      <div v-if="showLayoutHeader" :class="{ 'fixed-header': enableFixedHeader }" class="layout-header">
        <navbar v-if="showNavbar" @set-layout="setLayout" />
        <tags-view v-if="showTagsView" />
      </div>
      <app-main :class="{ 'with-fixed-header': enableFixedHeader, 'with-tags-view': showTagsView }" />
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { NavTypeEnum } from '@/enums/NavTypeEnum';
import { useAppStore } from '@/store/modules/app';
import { useSettingsStore } from '@/store/modules/settings';
import { initMessageBox, initPush } from '@/utils/push';
import { AppMain, Navbar, Settings, TagsView } from './components';
import SideBar from './components/Sidebar/index.vue';

const settingsStore = useSettingsStore();
const theme = computed(() => settingsStore.theme);
const sidebar = computed(() => useAppStore().sidebar);
const device = computed(() => useAppStore().device);
const needTagsView = computed(() => settingsStore.tagsView);
const fixedHeader = computed(() => settingsStore.fixedHeader);
const layout = computed(() => settingsStore.navType);
const route = useRoute();
const appStore = useAppStore();
const isMerchantLayout = computed(() => route.path.startsWith('/xiye') && !route.path.startsWith('/xiye-platform'));
const isMerchantDesktop = computed(() => isMerchantLayout.value && device.value !== 'mobile');
const showTagsView = computed(() => needTagsView.value && !isMerchantLayout.value);
const showNavbar = computed(() => !(isMerchantLayout.value && device.value !== 'mobile'));
const showLayoutHeader = computed(() => showNavbar.value || showTagsView.value);
const enableFixedHeader = computed(() => fixedHeader.value && showNavbar.value);

// 根据布局模式判断是否显示侧边栏
const showSidebar = computed(() => {
  if (sidebar.value.hide) return false;
  return layout.value === NavTypeEnum.LEFT || layout.value === NavTypeEnum.MIX;
});

const classObj = computed(() => ({
  hideSidebar: isMerchantDesktop.value ? false : !sidebar.value.opened,
  openSidebar: isMerchantDesktop.value ? true : sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === 'mobile',
  'merchant-sidebar-comfy': isMerchantDesktop.value
}));

const { width } = useWindowSize();
const WIDTH = 992; // refer to Bootstrap's responsive design

watch(
  width,
  w => {
    if (w - 1 < WIDTH) {
      appStore.toggleDevice('mobile');
      appStore.closeSideBar({ withoutAnimation: true });
    } else {
      appStore.toggleDevice('desktop');
      if (isMerchantLayout.value && !appStore.sidebar.opened) {
        appStore.toggleSideBar(true);
      }
    }
  },
  { immediate: true }
);

watch(
  () => route.path,
  currentPath => {
    if (currentPath.startsWith('/xiye') && !currentPath.startsWith('/xiye-platform') && device.value !== 'mobile' && !appStore.sidebar.opened) {
      appStore.toggleSideBar(true);
    }
  },
  { immediate: true }
);

const settingRef = ref<InstanceType<typeof Settings>>();

onMounted(async () => {
  try {
    await initMessageBox();
  } finally {
    initPush();
  }
});

const handleClickOutside = () => {
  appStore.closeSideBar({ withoutAnimation: false });
};

const setLayout = () => {
  settingRef.value?.openSetting();
};
</script>

<style lang="scss" scoped>
@use '@/assets/styles/mixin.scss';
@use '@/assets/styles/tokens/sass-vars' as *;

.app-wrapper {
  @include mixin.clearfix;
  position: relative;
  height: 100%;
  width: 100%;
  background: var(--app-shell-bg);

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

.drawer-bg {
  background: #000;
  opacity: 0.4;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.layout-header {
  position: relative;
  z-index: 9;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 12px 0;
  background: transparent;
}

.merchant-clean-layout {
  .layout-header {
    gap: 0;
    padding-bottom: 0;
  }
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  width: calc(100% - #{$base-sidebar-width} - 12px);
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 70px);
}

.sidebarHide .fixed-header {
  width: 100%;
}

.mobile .fixed-header {
  width: 100%;
  top: 0;
}

.merchant-sidebar-comfy {
  :deep(.sidebar-container) {
    width: 216px !important;
  }

  :deep(.main-container) {
    margin-left: 228px;
  }

  :deep(.sidebar-shell) {
    padding: 12px 10px 14px;
  }

  :deep(.sidebar-shell .el-menu-item),
  :deep(.sidebar-shell .el-sub-menu__title),
  :deep(.sidebar-shell .submenu-title-noDropdown),
  :deep(.sidebar-shell .nest-menu .el-sub-menu > .el-sub-menu__title),
  :deep(.sidebar-shell .el-sub-menu .el-menu-item) {
    height: 44px !important;
    margin: 4px 6px !important;
    border-radius: 12px !important;
    font-size: 15px;
  }

  :deep(.sidebar-shell .el-menu-item .svg-icon),
  :deep(.sidebar-shell .el-sub-menu__title .svg-icon) {
    margin-right: 12px;
    font-size: 16px;
  }

  :deep(.sidebar-shell .menu-title) {
    font-weight: 600;
    letter-spacing: 0;
  }
}
</style>
