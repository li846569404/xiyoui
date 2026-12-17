<template>
  <section class="matrix-card">
    <div class="matrix-row head">
      <strong>套餐</strong>
      <strong>年费</strong>
      <strong>门店</strong>
      <strong>员工</strong>
      <strong>AI 额度</strong>
      <strong>状态</strong>
    </div>
    <div v-for="item in packages" :key="item.id" class="matrix-row">
      <span>{{ item.name }}</span>
      <span>{{ item.price ? `¥${item.price}` : '免费' }}</span>
      <span>{{ item.storeLimit }}</span>
      <span>{{ item.staffLimit }}</span>
      <span>{{ item.aiQuota }}</span>
      <PlatformStatusTag :status="item.enabled ? '正常' : '已停用'" />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { PlatformPackage } from '../types';
import PlatformStatusTag from './PlatformStatusTag.vue';

defineProps<{
  packages: PlatformPackage[];
}>();
</script>

<style scoped lang="scss">
.matrix-card {
  overflow-x: auto;
  padding: 16px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 26px;
  box-shadow: 0 16px 42px rgb(16 24 40 / 7%);
}

.matrix-row {
  min-width: 760px;
  display: grid;
  grid-template-columns: 1.2fr repeat(5, 1fr);
  gap: 12px;
  align-items: center;
  padding: 12px;
  color: #475467;
  border-radius: 14px;

  &.head {
    color: #101828;
    background: #f8fafc;
  }
}
</style>
