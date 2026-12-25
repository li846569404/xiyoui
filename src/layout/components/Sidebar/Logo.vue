<template>
  <div class="sidebar-logo-container" :class="{ collapse: collapse }">
    <transition :enter-active-class="animateConfig.logoAnimate.enter" mode="out-in">
      <router-link v-if="collapse" key="collapse" class="sidebar-logo-link" to="/">
        <span class="ootd-logo-mark">{{ collapseMark }}</span>
      </router-link>
      <router-link v-else key="expand" class="sidebar-logo-link" to="/">
        <span v-if="isPlatformLayout" class="ootd-platform-brand"><strong>OOTD<sup>✳</sup></strong><small>管理端</small></span>
        <template v-else>
          <span v-if="!isMerchantLayout" class="ootd-logo-mark">{{ collapseMark }}</span>
          <span class="ootd-logo-copy">
            <strong>{{ displayTitle }}</strong>
            <small>{{ displaySubTitle }}</small>
          </span>
        </template>
      </router-link>
    </transition>
  </div>
</template>

<script setup lang="ts">
import animateConfig from '@/animate';
import { NavTypeEnum } from '@/enums/NavTypeEnum';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import { useSettingsStore } from '@/store/modules/settings';

defineProps({
  collapse: {
    type: Boolean,
    required: true
  }
});

const title = import.meta.env.VITE_APP_LOGO_TITLE;
const settingsStore = useSettingsStore();
const merchantContextStore = useMerchantContextStore();
const route = useRoute();
const sideTheme = computed(() => settingsStore.sideTheme);
const isTopNav = computed(() => settingsStore.navType === NavTypeEnum.TOP);
const isMerchantLayout = computed(() => route.path.startsWith('/xiye') && !route.path.startsWith('/xiye-platform'));
const isPlatformLayout = computed(() => route.path.startsWith('/xiye-platform'));
const isDarkSide = computed(() => !isTopNav.value && sideTheme.value === 'theme-dark');
const logoSurface = computed(() => (isDarkSide.value ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc'));
const logoBorder = computed(() => (isDarkSide.value ? 'rgba(148, 163, 184, 0.12)' : '#e5e7eb'));
const logoTextColor = computed(() => (isDarkSide.value ? '#f8fbff' : 'var(--app-text-title)'));
const displayTitle = computed(() => {
  if (isMerchantLayout.value) {
    return merchantContextStore.context?.merchantName || 'OOTD商户端';
  }
  return title;
});
const displaySubTitle = computed(() => {
  if (isMerchantLayout.value) {
    return merchantContextStore.currentStoreName || '当前门店';
  }
  return 'OOTD Platform';
});
const collapseMark = computed(() => (isMerchantLayout.value ? '店' : 'O'));
</script>

<style lang="scss" scoped>
.sidebarLogoFade-enter-active {
  transition: opacity 1.5s;
}

.sidebarLogoFade-enter,
.sidebarLogoFade-leave-to {
  opacity: 0;
}

.sidebar-logo-container {
  position: relative;
  flex-shrink: 0;
  height: 50px;
  line-height: 50px;
  padding: 0 10px;
  margin-top: 16px;
  margin-bottom: 10px;
  background: transparent;
  text-align: center;
  overflow: hidden;

  & .sidebar-logo-link {
    height: 100%;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    border-radius: 12px;
    background: v-bind(logoSurface);
    border: 1px solid v-bind(logoBorder);

    .ootd-logo-mark {
      display: inline-grid;
      place-items: center;
      flex: 0 0 32px;
      width: 32px;
      height: 32px;
      color: #175cd3;
      font-size: 17px;
      font-weight: 800;
      line-height: 1;
      background: linear-gradient(145deg, #fff, #eff8ff);
      border: 1px solid rgba(132, 202, 255, 0.82);
      border-radius: 11px;
      box-shadow: 0 8px 18px rgba(21, 112, 239, 0.12);
    }

    .ootd-platform-brand {
      min-width: 0;
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: space-between;
      gap: 10px;

      strong {
        color: v-bind(logoTextColor);
        font: 900 26px/1 Georgia, 'Times New Roman', serif;
        letter-spacing: -1.5px;
      }

      sup {
        margin-left: 3px;
        color: #eb775f;
        font: 16px/1 sans-serif;
      }

      small {
        overflow: hidden;
        color: #98a2b3;
        font-size: 11px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .ootd-logo-copy {
      display: grid;
      flex: 1;
      min-width: 0;
      gap: 3px;
      text-align: left;
      overflow: hidden;

      strong {
        overflow: hidden;
        color: v-bind(logoTextColor);
        font-weight: 700;
        font-size: 15px;
        line-height: 1;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      small {
        color: #667085;
        font-size: 11px;
        line-height: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  &.collapse {
    .sidebar-logo-link {
      padding: 0;
    }

    .ootd-logo-copy {
      display: none;
    }
  }

  &:not(.collapse) {
    .sidebar-logo-link {
      justify-content: flex-start;
      padding: 0 12px;
    }

    .ootd-logo-copy {
      strong {
        font-size: 16px;
      }

      small {
        font-size: 12px;
      }
    }
  }
}
</style>
