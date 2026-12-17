<template>
  <div class="detail-page">
    <PlanCurrentCard :plan="merchantPlan" />
    <section class="detail-grid">
      <div v-for="item in detailItems" :key="item.label" class="detail-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </section>
    <section class="content-card">
      <h2>已开启权益</h2>
      <BenefitGrid :benefits="benefitItems" />
    </section>
  </div>
</template>

<script setup lang="ts">
import BenefitGrid from './components/BenefitGrid.vue';
import PlanCurrentCard from './components/PlanCurrentCard.vue';
import { benefitItems, merchantPlan } from './mock';
import { remaining } from './utils';

const detailItems = [
  { label: '当前商户', value: merchantPlan.merchantName },
  { label: '套餐状态', value: merchantPlan.status },
  { label: '到期时间', value: merchantPlan.expireDate },
  { label: '剩余天数', value: `${merchantPlan.remainDays} 天` },
  { label: '门店数量', value: `${merchantPlan.storeUsed} / ${merchantPlan.storeLimit}` },
  { label: '员工账号', value: `${merchantPlan.staffUsed} / ${merchantPlan.staffLimit}` },
  { label: 'AI 识别额度', value: `${remaining(merchantPlan.aiUsed, merchantPlan.aiTotal)} / ${merchantPlan.aiTotal}` },
  { label: '标签打印额度', value: '不限' },
  { label: '商品数量', value: '不限' },
  { label: '高级报表', value: '已开启' },
  { label: '数据导出', value: '已开启' },
  { label: '多门店', value: '已开启' }
];
</script>

<style scoped lang="scss">
.detail-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.detail-card,
.content-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 24px;
  box-shadow: 0 14px 36px rgb(16 24 40 / 6%);
}

.detail-card {
  display: grid;
  gap: 8px;
  padding: 18px;

  span {
    color: #667085;
  }

  strong {
    color: #101828;
  }
}

.content-card {
  padding: 22px;

  h2 {
    margin: 0 0 16px;
  }
}

@media (max-width: 980px) {
  .detail-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .detail-page {
    padding: 14px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
