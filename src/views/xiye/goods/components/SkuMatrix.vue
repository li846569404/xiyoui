<template>
  <div class="sku-matrix">
    <div class="matrix-table">
      <div class="matrix-head">
        <span>颜色 / 尺码</span>
        <span v-for="size in sizes" :key="size">{{ size }}</span>
      </div>
      <div v-for="color in colors" :key="color" class="matrix-row">
        <strong>{{ color }}</strong>
        <div v-for="size in sizes" :key="`${color}-${size}`" class="sku-cell">
          <template v-if="findSku(color, size)">
            <span>{{ findSku(color, size)?.skuCode }}</span>
            <b>{{ skuStock(findSku(color, size)) }} 件</b>
            <small>{{ findSku(color, size)?.barcode }}</small>
          </template>
          <template v-else>
            <em>未生成</em>
          </template>
        </div>
      </div>
    </div>

    <div class="sku-card-list">
      <article v-for="sku in skus" :key="skuId(sku)">
        <div>
          <strong>{{ skuColor(sku) }} / {{ skuSize(sku) }}</strong>
          <span>{{ sku.skuCode }}</span>
        </div>
        <div class="sku-meta">
          <span>条码 {{ sku.barcode }}</span>
          <span>成本 ¥{{ sku.costPrice || 0 }} · 零售 ¥{{ skuSalePrice(sku) }} · 吊牌 ¥{{ sku.tagPrice || 0 }}</span>
          <span>库存 {{ skuStock(sku) }} 件 · 预警 {{ skuWarnStock(sku) }} 件</span>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup name="SkuMatrix" lang="ts">
import type { GoodsSku } from '../types';
import type { MerchantGoodsSkuVO } from '@/api/xiye/merchant/goods/types';

const props = defineProps<{
  skus: Array<GoodsSku | MerchantGoodsSkuVO>;
}>();

const skuId = (sku: GoodsSku | MerchantGoodsSkuVO) => ('id' in sku ? sku.id : sku.skuId);
const skuColor = (sku: GoodsSku | MerchantGoodsSkuVO) => ('color' in sku ? sku.color : sku.colorName || '默认颜色');
const skuSize = (sku: GoodsSku | MerchantGoodsSkuVO) => ('size' in sku ? sku.size : sku.sizeName || '均码');
const skuStock = (sku?: GoodsSku | MerchantGoodsSkuVO) => {
  if (!sku) return 0;
  return 'stock' in sku ? sku.stock : sku.currentQty ?? 0;
};
const skuSalePrice = (sku: GoodsSku | MerchantGoodsSkuVO) => ('retailPrice' in sku ? sku.retailPrice : sku.salePrice || 0);
const skuWarnStock = (sku: GoodsSku | MerchantGoodsSkuVO) => ('warningStock' in sku ? sku.warningStock : sku.warnStock || 0);

const colors = computed(() => Array.from(new Set(props.skus.map((sku) => skuColor(sku)))));
const sizes = computed(() => Array.from(new Set(props.skus.map((sku) => skuSize(sku)))));

const findSku = (color: string, size: string) => props.skus.find((sku) => skuColor(sku) === color && skuSize(sku) === size);
</script>

<style scoped lang="scss">
.sku-matrix {
  display: grid;
  gap: 14px;
}

.matrix-table {
  overflow: auto;
  border: 1px solid #e8eaed;
  border-radius: 6px;
}

.matrix-head,
.matrix-row {
  display: grid;
  grid-template-columns: 120px repeat(v-bind('sizes.length'), minmax(150px, 1fr));
}

.matrix-head {
  background: #f8fafc;
  color: #64748b;
  font-weight: 700;
}

.matrix-head span,
.matrix-row strong,
.sku-cell {
  min-height: 52px;
  padding: 8px 12px;
  border-right: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
}

.matrix-row strong {
  display: grid;
  place-items: center start;
  color: #0f172a;
  background: #fff;
}

.sku-cell {
  display: grid;
  gap: 4px;
  background: #fff;

  span,
  small,
  em {
    color: #64748b;
    font-style: normal;
  }

  b {
    color: #0f172a;
  }
}

.sku-card-list {
  display: none;
}

@media (max-width: 760px) {
  .matrix-table {
    display: none;
  }

  .sku-card-list {
    display: grid;
    gap: 12px;

    article {
      display: grid;
      gap: 10px;
      padding: 16px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      background: #fff;
    }

    strong,
    span {
      display: block;
    }

    span {
      margin-top: 4px;
      color: #64748b;
    }
  }

  .sku-meta {
    display: grid;
    gap: 6px;
  }
}
</style>
