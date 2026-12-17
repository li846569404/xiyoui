<template>
  <div class="compare-page">
    <section class="page-hero">
      <div>
        <p>套餐对比</p>
        <h1>选择适合门店规模的 SaaS 套餐</h1>
      </div>
      <el-button type="primary" @click="router.push('/xiye/plan/upgrade')">升级套餐</el-button>
    </section>

    <section class="plan-grid">
      <PlanCard v-for="plan in planPackages" :key="plan.code" :plan="plan" />
    </section>

    <section class="compare-card">
      <div class="compare-row head">
        <strong>权益项目</strong>
        <strong v-for="plan in planPackages" :key="plan.code">{{ plan.name }}</strong>
      </div>
      <div v-for="row in rows" :key="row.key" class="compare-row">
        <span>{{ row.label }}</span>
        <span v-for="plan in planPackages" :key="plan.code">{{ getValue(plan, row.key) }}</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import PlanCard from './components/PlanCard.vue';
import { planPackages } from './mock';
import type { PlanPackage } from './types';
import { benefitLabels, formatPrice } from './utils';

const router = useRouter();

const rows = [
  { key: 'price', label: '年费价格' },
  { key: 'storeLimit', label: '门店数量' },
  { key: 'staffLimit', label: '员工数量' },
  { key: 'aiQuota', label: 'AI 识别额度' },
  { key: 'goodsLimit', label: '商品数量' },
  { key: 'labelPrint', label: '标签打印' },
  ...Object.entries(benefitLabels).map(([key, label]) => ({ key, label }))
];

const getValue = (plan: PlanPackage, key: string) => {
  if (key === 'price') return formatPrice(plan.price);
  if (key === 'storeLimit') return plan.storeLimit;
  if (key === 'staffLimit') return plan.staffLimit;
  if (key === 'aiQuota') return plan.aiQuota;
  if (key === 'goodsLimit') return plan.goodsLimit;
  if (key === 'labelPrint') return plan.labelPrint;
  const value = plan.benefits[key];
  return value === true ? '已开启' : value || '-';
};
</script>

<style scoped lang="scss">
.compare-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.compare-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.page-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 28px;

  p {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 8px 0 0;
    color: #101828;
  }
}

.plan-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.compare-card {
  overflow-x: auto;
  padding: 16px;
}

.compare-row {
  min-width: 860px;
  display: grid;
  grid-template-columns: 160px repeat(4, 1fr);
  gap: 10px;
  padding: 12px;
  color: #475467;
  border-radius: 14px;

  &.head {
    color: #101828;
    background: #f8fafc;
  }
}

@media (max-width: 1180px) {
  .plan-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .compare-page {
    padding: 14px;
  }

  .page-hero {
    flex-direction: column;
  }

  .plan-grid {
    grid-template-columns: 1fr;
  }
}
</style>
