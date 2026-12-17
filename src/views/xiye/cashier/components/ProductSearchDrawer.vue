<template>
  <el-drawer v-model="visible" title="搜索商品" :size="drawerSize" append-to-body>
    <div class="search-drawer">
      <el-input v-model="keyword" size="large" clearable placeholder="输入商品名、款号、条码或 SKU" @keyup.enter="emitSearch">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
        <template #append>
          <el-button :loading="props.loading" @click="emitSearch">搜索</el-button>
        </template>
      </el-input>

      <div class="product-list">
        <el-empty v-if="!filteredProducts.length && !props.loading" description="暂无可售商品" />
        <button v-for="product in filteredProducts" :key="product.id" class="product-row" type="button" @click="selectProduct(product)">
          <span class="product-thumb" :class="product.imageClass"></span>
          <span class="product-main">
            <span class="product-name">{{ product.goodsName }}</span>
            <span class="product-meta">{{ product.styleNo }} · {{ product.color }} / {{ product.size }}</span>
            <span class="product-code">{{ product.barcode }}</span>
          </span>
          <span class="product-side">
            <strong>{{ formatMoney(product.price) }}</strong>
            <el-tag :type="product.stock > 5 ? 'success' : product.stock > 0 ? 'warning' : 'danger'" effect="light">库存 {{ product.stock }}</el-tag>
          </span>
        </button>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import type { SaleProduct } from '../types';
import { formatMoney } from '../utils';

const props = defineProps<{
  products: SaleProduct[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  select: [product: SaleProduct];
  search: [keyword: string];
}>();

const visible = defineModel<boolean>({ default: false });
const keyword = ref('');

const drawerSize = computed(() => (window.innerWidth < 768 ? '94%' : '520px'));

const filteredProducts = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  if (!text) return props.products;
  return props.products.filter((item) =>
    [item.goodsName, item.styleNo, item.barcode, item.skuCode, item.color, item.size].some((value) => value.toLowerCase().includes(text))
  );
});

const selectProduct = (product: SaleProduct) => {
  emit('select', product);
  visible.value = false;
};

const emitSearch = () => {
  emit('search', keyword.value.trim());
};
</script>

<style scoped lang="scss">
.search-drawer {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.product-list {
  display: grid;
  gap: 12px;
}

.product-row {
  display: grid;
  grid-template-columns: 58px 1fr auto;
  gap: 14px;
  align-items: center;
  width: 100%;
  padding: 14px;
  text-align: left;
  cursor: pointer;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 18px;
  box-shadow: 0 10px 24px rgb(31 41 55 / 6%);
  transition: 0.2s ease;

  &:hover {
    border-color: #cfd8e6;
    transform: translateY(-1px);
  }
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

.product-main {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.product-name {
  font-size: 15px;
  font-weight: 700;
  color: #172033;
}

.product-meta,
.product-code {
  font-size: 12px;
  color: #7d8797;
}

.product-side {
  display: grid;
  gap: 8px;
  justify-items: end;
  color: #172033;
}

@media (max-width: 560px) {
  .product-row {
    grid-template-columns: 48px 1fr;
  }

  .product-thumb {
    width: 48px;
    height: 48px;
  }

  .product-side {
    grid-column: 1 / -1;
    grid-template-columns: 1fr auto;
    align-items: center;
    justify-items: start;
  }
}
</style>
