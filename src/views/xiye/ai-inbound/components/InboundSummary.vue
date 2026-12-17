<template>
  <div class="summary-bar">
    <div v-for="item in items" :key="item.label">
      <span>{{ item.label }}</span>
      <strong>{{ item.value }}</strong>
    </div>
  </div>
</template>

<script setup name="InboundSummary" lang="ts">
import type { InboundSummary } from '../types';
import { formatMoney } from '../utils';

const props = defineProps<{
  summary: InboundSummary;
}>();

const items = computed(() => [
  { label: '本次入库总件数', value: `${props.summary.totalQuantity} 件` },
  { label: '成本总额', value: formatMoney(props.summary.totalCost) },
  { label: '预计销售额', value: formatMoney(props.summary.totalRetail) },
  { label: '预计毛利', value: formatMoney(props.summary.grossProfit) },
  { label: '平均利润率', value: `${props.summary.avgProfitRate}%` }
]);
</script>

<style scoped lang="scss">
.summary-bar {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 24px;
  background: #f8fafc;

  div {
    padding: 12px;
    border-radius: 18px;
    background: #fff;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 13px;
  }

  strong {
    margin-top: 6px;
    color: #0f172a;
    font-size: 18px;
  }
}

@media (max-width: 1080px) {
  .summary-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .summary-bar {
    grid-template-columns: 1fr;
    border-radius: 22px;
  }
}
</style>
