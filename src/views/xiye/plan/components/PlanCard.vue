<template>
  <article class="plan-card" :class="{ current: plan.current, recommended: plan.recommended }">
    <div class="plan-top">
      <div>
        <h3>{{ plan.name }}</h3>
        <span>{{ formatPrice(plan.price) }}</span>
      </div>
      <el-tag v-if="plan.current" type="success" effect="light">当前套餐</el-tag>
      <el-tag v-else-if="plan.recommended" type="warning" effect="light">推荐升级</el-tag>
    </div>
    <div class="plan-limits">
      <span>门店 {{ plan.storeLimit }}</span>
      <span>员工 {{ plan.staffLimit }}</span>
      <span>AI {{ plan.aiQuota }}</span>
      <span>商品 {{ plan.goodsLimit }}</span>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { PlanPackage } from '../types';
import { formatPrice } from '../utils';

defineProps<{
  plan: PlanPackage;
}>();
</script>

<style scoped lang="scss">
.plan-card {
  display: grid;
  gap: 18px;
  padding: 22px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 26px;
  box-shadow: 0 16px 42px rgb(16 24 40 / 7%);

  &.current {
    border-color: #12b76a;
  }

  &.recommended {
    border-color: #fdb022;
  }
}

.plan-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  h3 {
    margin: 0 0 8px;
    font-size: 22px;
    color: #101828;
  }

  span {
    color: #667085;
  }
}

.plan-limits {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;

  span {
    padding: 10px;
    color: #475467;
    background: #f8fafc;
    border-radius: 14px;
  }
}
</style>
