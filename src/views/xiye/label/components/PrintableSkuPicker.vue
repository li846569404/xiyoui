<template>
  <div class="sku-picker">
    <el-radio-group v-model="source" class="source-tabs">
      <el-radio-button v-for="item in sources" :key="item" :label="item" />
    </el-radio-group>

    <div class="sku-list">
      <article v-for="item in selectedItems" :key="item.id" class="sku-row">
        <el-checkbox :model-value="isSelected(item.id)" @change="toggleItem(item)" />
        <div class="sku-main">
          <strong>{{ item.goodsName }}</strong>
          <span>{{ item.styleNo }} · {{ item.color }} / {{ item.size }} · {{ item.barcode }}</span>
        </div>
        <el-input-number :model-value="qtyOf(item.id)" :min="1" :max="99" controls-position="right" @change="(value) => updateQty(item, Number(value || 1))" />
      </article>
    </div>
  </div>
</template>

<script setup name="PrintableSkuPicker" lang="ts">
import type { PrintSource, PrintableSku } from '../types';

const props = defineProps<{
  skus: PrintableSku[];
  modelValue: PrintableSku[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: PrintableSku[]];
  'update:source': [value: PrintSource];
}>();

const sources: PrintSource[] = ['入库单', '商品', 'SKU', '补打标签'];
const source = ref<PrintSource>('商品');

watch(source, (value) => emit('update:source', value), { immediate: true });

const selectedItems = computed(() => props.skus.slice(0, source.value === 'SKU' ? 8 : 6));

const isSelected = (id: string) => props.modelValue.some((item) => item.id === id);
const qtyOf = (id: string) => props.modelValue.find((item) => item.id === id)?.printQty || 1;

const toggleItem = (sku: PrintableSku) => {
  if (isSelected(sku.id)) {
    emit('update:modelValue', props.modelValue.filter((item) => item.id !== sku.id));
    return;
  }
  emit('update:modelValue', [...props.modelValue, { ...sku, printQty: 1 }]);
};

const updateQty = (sku: PrintableSku, printQty: number) => {
  const next = props.modelValue.map((item) => (item.id === sku.id ? { ...item, printQty } : item));
  if (!isSelected(sku.id)) {
    next.push({ ...sku, printQty });
  }
  emit('update:modelValue', next);
};
</script>

<style scoped lang="scss">
.sku-picker {
  display: grid;
  gap: 14px;
}

.source-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.source-tabs :deep(.el-radio-button__inner) {
  border-radius: 999px !important;
  border: 1px solid #dbe3ef;
}

.sku-list {
  display: grid;
  gap: 10px;
}

.sku-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) 130px;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border-radius: 18px;
  background: #f8fafc;
}

.sku-main {
  min-width: 0;

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    margin-top: 5px;
    color: #64748b;
  }
}

@media (max-width: 680px) {
  .sku-row {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .sku-row :deep(.el-input-number) {
    grid-column: 1 / -1;
    width: 100%;
  }
}
</style>
