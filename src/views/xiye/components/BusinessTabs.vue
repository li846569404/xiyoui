<template>
  <nav class="business-tabs" :aria-label="label">
    <router-link v-for="tab in tabs" :key="tab.key" :to="{ path: tab.path, query: $route.query }" :class="{ active: tab.key === activeKey }">
      {{ tab.label }}
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import type { BusinessTabDefinition } from './businessTabs';

defineProps<{
  tabs: BusinessTabDefinition[];
  activeKey: string;
  label: string;
}>();
</script>

<style scoped lang="scss">
.business-tabs {
  display: flex;
  gap: 24px;
  align-items: center;
  min-width: 0;
  min-height: 43px;
  padding: 0 20px;
  margin-bottom: 16px;
  overflow-x: auto;
  color: var(--ootd-muted);
  white-space: nowrap;
  background: #fff;
  border: 1px solid var(--ootd-border);
  border-radius: 8px;

  a {
    position: relative;
    display: inline-flex;
    align-items: center;
    align-self: stretch;
    color: inherit;
    font-size: 14px;
    text-decoration: none;

    &::after {
      position: absolute;
      right: 0;
      bottom: -1px;
      left: 0;
      height: 2px;
      content: '';
      background: transparent;
    }

    &:hover { color: var(--ootd-text); }
    &.active { color: var(--ootd-text); font-weight: 600; }
    &.active::after { background: var(--ootd-accent); }
    &:focus-visible { outline: 2px solid var(--ootd-accent); outline-offset: 2px; }
  }
}
</style>
