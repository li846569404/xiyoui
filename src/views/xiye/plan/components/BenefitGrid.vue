<template>
  <div class="benefit-grid">
    <article v-for="item in benefits" :key="item.key" class="benefit-card">
      <div class="benefit-icon" :class="{ enabled: item.enabled }">
        <el-icon><Check /></el-icon>
      </div>
      <div>
        <strong>{{ item.label }}</strong>
        <span>{{ item.description }}</span>
      </div>
      <el-tag :type="item.enabled ? 'success' : 'info'" effect="light">{{ item.enabled ? '已开启' : '未开通' }}</el-tag>
    </article>
  </div>
</template>

<script setup lang="ts">
import type { BenefitItem } from '../types';

defineProps<{
  benefits: BenefitItem[];
}>();
</script>

<style scoped lang="scss">
.benefit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}

.benefit-card {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 18px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 22px;
  box-shadow: 0 12px 32px rgb(16 24 40 / 6%);

  div:nth-child(2) {
    display: grid;
    gap: 5px;
  }

  span {
    color: #667085;
  }
}

.benefit-icon {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  color: #98a2b3;
  background: #f2f4f7;
  border-radius: 16px;

  &.enabled {
    color: #039855;
    background: #ecfdf3;
  }
}

@media (max-width: 560px) {
  .benefit-card {
    grid-template-columns: 44px 1fr;
  }
}
</style>
