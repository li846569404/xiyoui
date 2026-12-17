<template>
  <div class="scan-page">
    <section class="page-hero">
      <div>
        <p>扫码盘点</p>
        <h1>{{ order.inventoryNo }}</h1>
        <span>{{ order.storeName }} · {{ order.scopeText }}</span>
      </div>
      <div class="hero-actions">
        <el-button @click="router.push(`/xiye/inventory/edit/${order.id}`)">明细编辑</el-button>
        <el-button type="primary" @click="router.push(`/xiye/inventory/confirm/${order.id}`)">结果确认</el-button>
      </div>
    </section>

    <InventorySummary :order="order" />

    <section class="scan-card">
      <div class="scan-input">
        <el-input v-model="barcode" size="large" clearable placeholder="输入条码模拟扫码，例如 693582410231" @keyup.enter="scanBarcode">
          <template #prefix><el-icon><FullScreen /></el-icon></template>
        </el-input>
        <el-button type="primary" size="large" @click="scanBarcode">扫码</el-button>
        <el-button size="large" @click="searchVisible = true">搜索商品</el-button>
      </div>
    </section>

    <section v-if="currentItem" class="current-card">
      <InventorySkuCard :item="currentItem" @update="setActualStock(currentItem, $event)" />
      <div class="current-actions">
        <el-button size="large" @click="saveCurrent">保存当前商品</el-button>
        <el-button type="primary" size="large" @click="nextItem">下一个未盘商品</el-button>
      </div>
    </section>

    <section class="recent-card">
      <div class="section-head">
        <h2>最近盘点</h2>
        <span>只展示当前盘点单内 SKU</span>
      </div>
      <div class="recent-list">
        <article v-for="item in visibleItems.slice(0, 6)" :key="item.id" class="recent-row" @click="currentItemId = item.id">
          <span>{{ item.goodsName }} {{ item.color }}/{{ item.size }}</span>
          <strong>账面 {{ item.bookStock }} / 实际 {{ item.actualStock ?? '-' }}</strong>
        </article>
      </div>
    </section>

    <InventoryProductSearchDrawer v-model="searchVisible" :items="order.items" @select="selectItem" />
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import InventoryProductSearchDrawer from './components/InventoryProductSearchDrawer.vue';
import InventorySkuCard from './components/InventorySkuCard.vue';
import InventorySummary from './components/InventorySummary.vue';
import { getInventoryOrders, saveInventoryOrder } from './mock';
import type { InventoryItem } from './types';

const route = useRoute();
const router = useRouter();
const barcode = ref('');
const searchVisible = ref(false);

const order = ref(getInventoryOrders().find((item) => item.id === route.params.inventoryId) || getInventoryOrders()[0]);
const currentItemId = ref(order.value.items.find((item) => typeof item.actualStock !== 'number')?.id || order.value.items[0]?.id);
const currentItem = computed(() => order.value.items.find((item) => item.id === currentItemId.value));
const visibleItems = computed(() => order.value.items.toSorted((a, b) => Number(typeof a.actualStock !== 'number') - Number(typeof b.actualStock !== 'number')));

const scanBarcode = () => {
  const code = barcode.value.trim();
  if (!code) {
    ElMessage.warning('请输入条码');
    return;
  }
  const item = order.value.items.find((sku) => sku.barcode === code);
  if (!item) {
    ElMessage.error('条码不存在，或商品不在当前盘点范围内');
    return;
  }
  if (item.status === '停用') {
    ElMessage.warning('商品已停用，不能盘点');
    return;
  }
  if (typeof item.actualStock === 'number') {
    ElMessage.info('重复扫码同一 SKU，已定位到该商品，可直接合并/修改实际库存');
  } else {
    item.actualStock = item.bookStock;
  }
  currentItemId.value = item.id;
  barcode.value = '';
  saveInventoryOrder(order.value);
};

const selectItem = (item: InventoryItem) => {
  currentItemId.value = item.id;
  if (typeof item.actualStock !== 'number') item.actualStock = item.bookStock;
  saveInventoryOrder(order.value);
};

const setActualStock = (item: InventoryItem, value: number) => {
  item.actualStock = value;
  saveInventoryOrder(order.value);
};

const saveCurrent = () => {
  if (!currentItem.value) return;
  if (typeof currentItem.value.actualStock !== 'number' || currentItem.value.actualStock < 0) {
    ElMessage.warning('实际库存不能小于 0');
    return;
  }
  ElMessage.success('当前商品已保存');
  saveInventoryOrder(order.value);
};

const nextItem = () => {
  const next = order.value.items.find((item) => typeof item.actualStock !== 'number');
  if (!next) {
    ElMessage.success('所有商品已盘点，可进入结果确认');
    router.push(`/xiye/inventory/confirm/${order.value.id}`);
    return;
  }
  currentItemId.value = next.id;
};
</script>

<style scoped lang="scss">
.scan-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.scan-card,
.current-card,
.recent-card {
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

  p,
  span {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 8px 0;
    color: #101828;
  }
}

.hero-actions,
.scan-input,
.current-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.scan-card,
.current-card,
.recent-card {
  padding: 22px;
}

.scan-input :deep(.el-input) {
  flex: 1;
}

.current-actions {
  justify-content: flex-end;
  margin-top: 14px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;

  h2 {
    margin: 0;
  }

  span {
    color: #667085;
  }
}

.recent-list {
  display: grid;
  gap: 10px;
}

.recent-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  cursor: pointer;
  background: #f8fafc;
  border-radius: 16px;
}

@media (max-width: 700px) {
  .scan-page {
    padding: 14px;
  }

  .page-hero,
  .hero-actions,
  .scan-input,
  .current-actions,
  .recent-row {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
