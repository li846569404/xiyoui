<template>
  <div class="summary-grid">
    <div v-for="item in cards" :key="item.label" class="summary-card">
      <span>{{ item.label }}</span>
      <strong :class="item.className">{{ item.value }}</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { InventoryOrder } from '../types';
import { getInventorySummary } from '../utils';

const props = defineProps<{
  order: InventoryOrder;
}>();

const summary = computed(() => getInventorySummary(props.order));
const cards = computed(() => [
  { label: '商品数', value: summary.value.totalItems },
  { label: '已盘', value: summary.value.countedItems },
  { label: '未盘', value: summary.value.uncountedItems, className: 'warning' },
  { label: '盘盈', value: `+${summary.value.surplusQty}`, className: 'success' },
  { label: '盘亏', value: `-${summary.value.lossQty}`, className: 'danger' },
  { label: '调整数量', value: summary.value.adjustQty > 0 ? `+${summary.value.adjustQty}` : summary.value.adjustQty }
]);
</script>

<style scoped lang="scss">
.summary-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}

.summary-card {
  display: grid;
  gap: 8px;
  padding: 18px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 22px;
  box-shadow: 0 12px 32px rgb(16 24 40 / 6%);

  span {
    color: #667085;
  }

  strong {
    font-size: 24px;
    color: #101828;
  }

  .success {
    color: #039855;
  }

  .danger {
    color: #d92d20;
  }

  .warning {
    color: #dc6803;
  }
}

@media (max-width: 1080px) {
  .summary-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 640px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
