<template>
  <div class="login-layout" :style="themeVars">
    <aside class="login-visual" aria-hidden="true">
      <img :src="backgroundImage" :alt="brandTitle" class="login-visual__image" />
      <div class="login-visual__scrim" />
      <div class="login-visual__content">
        <div class="login-visual__brand">OOTD</div>
        <div class="login-visual__copy">
          <h1 class="login-visual__title">{{ brandTitle }}</h1>
          <p class="login-visual__subtitle">{{ brandSubtitle }}</p>
        </div>
      </div>
    </aside>

    <main class="login-panel">
      <header class="login-panel__header">
        <span class="login-panel__mobile-brand">OOTD</span>
        <div class="login-panel__top-right">
          <slot name="top-right" />
        </div>
      </header>

      <div class="login-panel__body">
        <div class="login-panel__inner">
          <div class="login-heading">
            <h2 class="login-heading__title">{{ formTitle }}</h2>
            <p class="login-heading__subtitle">{{ formSubtitle }}</p>
          </div>

          <div class="login-form-area">
            <slot />
          </div>
        </div>
      </div>

      <footer class="login-panel__footer">
        <span>© {{ currentYear }} OOTD</span>
      </footer>
    </main>
  </div>
</template>

<script setup lang="ts">
interface Props {
  backgroundImage: string;
  brandTitle: string;
  brandSubtitle: string;
  formTitle: string;
  formSubtitle: string;
  primaryColor: string;
  primaryHoverColor: string;
  primaryActiveColor: string;
}

const props = defineProps<Props>();

const currentYear = new Date().getFullYear();

const themeVars = computed(() => ({
  '--login-primary': props.primaryColor,
  '--login-primary-hover': props.primaryHoverColor,
  '--login-primary-active': props.primaryActiveColor
}));
</script>

<style lang="scss" scoped>
.login-layout {
  --login-font: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif;
  display: flex;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  margin: 0;
  padding: 0;
  background-color: #ffffff;
  color: #191919;
  font-family: var(--login-font);
  overflow-x: hidden;
}

.login-visual {
  position: relative;
  flex: 0 0 55%;
  width: 55%;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background-color: var(--login-primary);
}

.login-visual__image {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  user-select: none;
}

.login-visual__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.22) 0%,
    rgba(0, 0, 0, 0) 22%,
    rgba(0, 0, 0, 0) 58%,
    rgba(0, 0, 0, 0.52) 100%
  );
  pointer-events: none;
}

.login-visual__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 40px 48px 48px;
}

.login-visual__brand {
  color: #ffffff;
  font-size: 32px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.04em;
  user-select: none;
}

.login-visual__copy {
  color: #ffffff;
}

.login-visual__title {
  margin: 0;
  color: #ffffff;
  font-size: clamp(32px, 2.75vw, 42px);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.02em;
}

.login-visual__subtitle {
  margin: 12px 0 0;
  color: rgba(255, 255, 255, 0.92);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.28em;
  text-transform: uppercase;
}

.login-panel {
  flex: 0 0 45%;
  width: 45%;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
}

.login-panel__header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 68px;
  padding: 24px 40px 0;
  flex-shrink: 0;
}

.login-panel__mobile-brand {
  display: none;
  color: #191919;
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.04em;
}

.login-panel__top-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.login-panel__body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 48px;
}

.login-panel__inner {
  width: 100%;
  max-width: 420px;
}

.login-heading {
  margin-bottom: 44px;
}

.login-heading__title {
  margin: 0;
  color: #191919;
  font-size: 36px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.login-heading__subtitle {
  margin: 10px 0 0;
  color: #858585;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
}

.login-panel__footer {
  flex-shrink: 0;
  padding: 20px 24px 32px;
  text-align: center;
  color: #999999;
  font-size: 13px;
  line-height: 1.4;
}

.login-form-area {
  :deep(.el-form-item) {
    margin-bottom: 24px;
  }

  :deep(.el-form-item__label) {
    height: auto;
    margin-bottom: 10px;
    padding: 0;
    color: #222222;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.4;
  }

  :deep(.el-form-item__error) {
    padding-top: 6px;
    font-size: 13px;
    line-height: 1.3;
  }

  :deep(.el-input) {
    height: 52px;
    font-size: 16px;
  }

  :deep(.el-input__wrapper) {
    min-height: 52px;
    padding: 0 16px;
    border-radius: 8px;
    background-color: #ffffff;
    box-shadow: 0 0 0 1px #d6d6d6 inset;
    transition: box-shadow 0.2s ease, border-color 0.2s ease;
  }

  :deep(.el-input__wrapper:hover) {
    box-shadow: 0 0 0 1px #b5b5b5 inset;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1.5px var(--login-primary) inset;
  }

  :deep(.el-form-item.is-error .el-input__wrapper) {
    box-shadow: 0 0 0 1px #d93025 inset;
  }

  :deep(.el-input__inner) {
    height: 50px;
    color: #191919;
    font-size: 16px;
    line-height: 1.5;
    font-family: var(--login-font);
  }

  :deep(.el-input__inner::placeholder) {
    color: #a0a0a0;
    font-size: 16px;
  }

  :deep(.el-input__prefix) {
    color: #888888;
  }

  :deep(.el-input__prefix-inner > :last-child) {
    margin-right: 12px;
  }

  :deep(.el-input__suffix) {
    color: #888888;
  }

  :deep(.el-checkbox) {
    --el-checkbox-checked-bg-color: var(--login-primary);
    --el-checkbox-checked-input-border-color: var(--login-primary);
    --el-checkbox-checked-text-color: #333333;
    --el-checkbox-input-border-color-hover: var(--login-primary);
    height: auto;
  }

  :deep(.el-checkbox__inner) {
    width: 18px;
    height: 18px;
    border-radius: 4px;
    border-color: #c8c8c8;
    background-color: #ffffff;
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }

  :deep(.el-checkbox__inner::after) {
    width: 4px;
    height: 9px;
    left: 5px;
    top: 2px;
    border-width: 1.5px;
  }

  :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
    background-color: var(--login-primary);
    border-color: var(--login-primary);
  }

  :deep(.el-checkbox__label) {
    padding-left: 10px;
    color: #333333;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.4;
  }

  :deep(.login-submit-btn.el-button) {
    width: 100%;
    height: 52px;
    border: none;
    border-radius: 8px;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: 0.06em;
    box-shadow: none;
    transition: background-color 0.2s ease, opacity 0.2s ease;
    --el-button-bg-color: var(--login-primary);
    --el-button-border-color: var(--login-primary);
    --el-button-hover-bg-color: var(--login-primary-hover);
    --el-button-hover-border-color: var(--login-primary-hover);
    --el-button-active-bg-color: var(--login-primary-active);
    --el-button-active-border-color: var(--login-primary-active);
    --el-button-disabled-bg-color: var(--login-primary);
    --el-button-disabled-border-color: var(--login-primary);
    --el-button-text-color: #ffffff;
    --el-button-hover-text-color: #ffffff;
    --el-button-active-text-color: #ffffff;
    --el-button-disabled-text-color: rgba(255, 255, 255, 0.85);
  }

  :deep(.login-submit-btn.el-button:hover),
  :deep(.login-submit-btn.el-button:focus-visible) {
    box-shadow: none;
  }

  :deep(.login-submit-btn.el-button.is-loading) {
    opacity: 0.86;
  }

  :deep(.login-field-icon) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    color: #888888;
    flex-shrink: 0;
  }

  :deep(.login-password-toggle) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    background: transparent;
    color: #888888;
    cursor: pointer;
    transition: color 0.2s ease;
  }

  :deep(.login-password-toggle:hover) {
    color: #444444;
  }

  :deep(.login-meta-row) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 4px 0 32px;
  }

  :deep(.login-submit-item) {
    margin-bottom: 0;
  }
}

/* 992px ~ 1199px: compact laptop */
@media (max-width: 1199px) {
  .login-visual__content {
    padding: 32px 36px 40px;
  }

  .login-visual__brand {
    font-size: 28px;
  }

  .login-panel__header {
    padding: 20px 28px 0;
  }

  .login-panel__body {
    padding: 20px 32px;
  }

  .login-heading {
    margin-bottom: 36px;
  }

  .login-heading__title {
    font-size: 32px;
  }
}

/* 768px ~ 991px: tablet 45% + 55% */
@media (max-width: 991px) {
  .login-visual {
    flex: 0 0 45%;
    width: 45%;
  }

  .login-panel {
    flex: 0 0 55%;
    width: 55%;
  }

  .login-visual__content {
    padding: 28px 28px 36px;
  }

  .login-visual__title {
    font-size: 28px;
  }

  .login-visual__subtitle {
    font-size: 11px;
    letter-spacing: 0.22em;
  }

  .login-panel__body {
    padding: 20px 28px;
  }
}

/* < 768px: mobile single-column */
@media (max-width: 767px) {
  .login-visual {
    display: none;
  }

  .login-panel {
    flex: 1 1 100%;
    width: 100%;
  }

  .login-panel__header {
    justify-content: space-between;
    min-height: 60px;
    padding: 24px 24px 0;
  }

  .login-panel__mobile-brand {
    display: inline-block;
  }

  .login-panel__body {
    align-items: flex-start;
    padding: 40px 24px 24px;
  }

  .login-panel__inner {
    max-width: 100%;
  }

  .login-heading {
    margin-bottom: 36px;
  }

  .login-heading__title {
    font-size: 30px;
  }

  .login-heading__subtitle {
    font-size: 15px;
  }

  .login-panel__footer {
    padding: 24px 24px 28px;
  }
}

/* Short desktop screens (e.g. 1366x768) */
@media (min-width: 768px) and (max-height: 780px) {
  .login-panel__header {
    min-height: 52px;
    padding-top: 18px;
  }

  .login-panel__body {
    padding-top: 12px;
    padding-bottom: 12px;
  }

  .login-heading {
    margin-bottom: 32px;
  }

  .login-panel__footer {
    padding: 12px 24px 24px;
  }
}
</style>
