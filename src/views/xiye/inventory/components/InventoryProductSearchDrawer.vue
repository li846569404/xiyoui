<template>
  <el-drawer v-model="visible" title="搜索盘点商品" :size="drawerSize" append-to-body>
    <div class="search-panel">
      <el-input v-model="keyword" size="large" clearable placeholder="商品名、款号、条码、SKU">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <button v-for="item in filteredItems" :key="item.id" class="product-row" type="button" @click="selectItem(item)">
        <span class="product-thumb" :class="item.imageClass"></span>
        <span class="product-main">
          <strong>{{ item.goodsName }}</strong>
          <span>{{ item.styleNo }} · {{ item.color }} / {{ item.size }}</span>
          <span>{{ item.barcode }}</span>
        </span>
        <el-tag effect="light">账面 {{ item.bookStock }}</el-tag>
      </button>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import type { InventoryItem } from '../types';

const props = defineProps<{
  items: InventoryItem[];
}>();

const emit = defineEmits<{
  select: [item: InventoryItem];
}>();

const visible = defineModel<boolean>({ default: false });
const keyword = ref('');
const drawerSize = computed(() => (window.innerWidth < 768 ? '94%' : '520px'));

const filteredItems = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  if (!text) return props.items;
  return props.items.filter((item) => [item.goodsName, item.styleNo, item.barcode, item.skuCode, item.color, item.size].some((value) => value.toLowerCase().includes(text)));
});

const selectItem = (item: InventoryItem) => {
  emit('select', item);
  visible.value = false;
};
</script>

<style scoped lang="scss">
.search-panel {
  display: grid;
  gap: 14px;
}

.product-row {
  display: grid;
  grid-template-columns: 54px 1fr auto;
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
}

.product-thumb {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: linear-gradient(135deg, #eaf3ff, #f7fbff);
}

.product-main {
  display: grid;
  gap: 4px;

  span {
    font-size: 12px;
    color: #667085;
  }
}

@media (max-width: 560px) {
  .product-row {
    grid-template-columns: 46px 1fr;
  }
}
</style>
