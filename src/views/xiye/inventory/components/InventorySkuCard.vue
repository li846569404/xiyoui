<template>
  <article class="sku-card">
    <span class="product-thumb" :class="item.imageClass"></span>
    <div class="sku-main">
      <strong>{{ item.goodsName }}</strong>
      <span>{{ item.styleNo }} · {{ item.barcode }}</span>
      <span>{{ item.color }} / {{ item.size }} · 账面 {{ item.bookStock }}</span>
    </div>
    <InventoryDifferenceBadge :type="differenceType" :qty="differenceQty" />
    <div class="sku-input">
      <span>实际库存</span>
      <el-input-number :model-value="item.actualStock" :min="0" controls-position="right" @update:model-value="updateActual" />
    </div>
  </article>
</template>

<script setup lang="ts">
import type { InventoryItem } from '../types';
import { getDifferenceQty, getDifferenceType } from '../utils';
import InventoryDifferenceBadge from './InventoryDifferenceBadge.vue';

const props = defineProps<{
  item: InventoryItem;
}>();

const emit = defineEmits<{
  update: [value: number];
}>();

const differenceQty = computed(() => getDifferenceQty(props.item));
const differenceType = computed(() => getDifferenceType(props.item));

const updateActual = (value: number | undefined) => {
  emit('update', Number(value || 0));
};
</script>

<style scoped lang="scss">
.sku-card {
  display: grid;
  grid-template-columns: 58px 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 16px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 22px;
  box-shadow: 0 12px 30px rgb(16 24 40 / 6%);
}

.product-thumb {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  background: linear-gradient(135deg, #eaf3ff, #f7fbff);

  &.cyan {
    background: linear-gradient(135deg, #dff7fb, #f8ffff);
  }

  &.green {
    background: linear-gradient(135deg, #e2f7ee, #fbfffd);
  }

  &.rose {
    background: linear-gradient(135deg, #ffe9ef, #fff9fb);
  }

  &.amber {
    background: linear-gradient(135deg, #fff1d8, #fffaf0);
  }
}

.sku-main {
  display: grid;
  gap: 5px;
  min-width: 0;

  span {
    font-size: 12px;
    color: #667085;
  }
}

.sku-input {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #667085;
}

@media (max-width: 560px) {
  .sku-card {
    grid-template-columns: 48px 1fr;
  }
}
</style>
