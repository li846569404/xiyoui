<template>
  <div class="preview-wrap">
    <div class="label-paper" :style="paperStyle">
      <div v-if="template.showStoreName" class="store">{{ shopName }}</div>
      <strong v-if="template.showGoodsName">{{ sku.goodsName }}</strong>
      <span v-if="template.showStyleNo">款号：{{ sku.styleNo }}</span>
      <span v-if="template.showColorSize">颜色：{{ sku.color }} · 尺码：{{ sku.size }}</span>
      <div class="price-row">
        <b v-if="template.showRetailPrice">零售 ¥{{ sku.retailPrice }}</b>
        <b v-if="template.showTagPrice">吊牌 ¥{{ sku.tagPrice }}</b>
      </div>
      <div v-if="template.showBarcode" class="barcode" :style="{ height: `${template.barcodeHeight}px` }"></div>
      <small>{{ sku.barcode }}</small>
      <div class="qr-placeholder">QR</div>
    </div>
  </div>
</template>

<script setup name="LabelPreview" lang="ts">
import type { LabelTemplate, PrintableSku } from '../types';
import { shopName } from '../utils';

const props = defineProps<{
  template: LabelTemplate;
  sku: PrintableSku;
}>();

const paperStyle = computed(() => ({
  width: `${props.template.width * 4}px`,
  minHeight: `${props.template.height * 4}px`,
  fontSize: `${props.template.fontSize}px`
}));
</script>

<style scoped lang="scss">
.preview-wrap {
  display: grid;
  justify-items: center;
  padding: 20px;
  border-radius: 24px;
  background:
    linear-gradient(90deg, rgba(226, 232, 240, 0.45) 1px, transparent 1px),
    linear-gradient(rgba(226, 232, 240, 0.45) 1px, transparent 1px),
    #f8fafc;
  background-size: 18px 18px;
}

.label-paper {
  position: relative;
  display: grid;
  gap: 4px;
  align-content: start;
  max-width: 100%;
  padding: 10px;
  border: 1px solid #dbe3ef;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.12);
  color: #111827;

  strong,
  span,
  small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.store {
  color: #64748b;
  font-weight: 800;
}

.price-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.barcode {
  margin-top: 3px;
  border-radius: 4px;
  background:
    repeating-linear-gradient(
      90deg,
      #111827 0 2px,
      transparent 2px 5px,
      #111827 5px 7px,
      transparent 7px 12px
    ),
    #fff;
}

.qr-placeholder {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border-radius: 5px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 9px;
  font-weight: 800;
}
</style>
