<template>
  <div class="edit-page">
    <section class="page-hero">
      <div>
        <p>盘点明细编辑</p>
        <h1>{{ order.inventoryNo }}</h1>
        <span>录入实际库存，系统自动计算盘盈盘亏。</span>
      </div>
      <el-button type="primary" size="large" @click="router.push(`/xiye/inventory/confirm/${order.id}`)">结果确认</el-button>
    </section>

    <InventorySummary :order="order" />

    <section class="toolbar-card">
      <el-input v-model="keyword" clearable placeholder="商品名、款号、条码">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-segmented v-model="filterMode" :options="['全部', '只看差异', '只看未盘']" />
      <el-dropdown @command="batchFill">
        <el-button>批量填写实际库存</el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="book">填为账面库存</el-dropdown-item>
            <el-dropdown-item command="zero">填为 0</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </section>

    <section class="item-list">
      <article v-for="item in filteredItems" :key="item.id" class="detail-row">
        <InventorySkuCard :item="item" @update="setActualStock(item, $event)" />
        <div class="row-extra">
          <span>差异金额 {{ formatMoney(getDifferenceAmount(item)) }}</span>
          <el-input v-model="item.remark" placeholder="备注" @blur="saveInventoryOrder(order)" />
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import InventorySkuCard from './components/InventorySkuCard.vue';
import InventorySummary from './components/InventorySummary.vue';
import { getInventoryOrders, saveInventoryOrder } from './mock';
import type { InventoryItem } from './types';
import { formatMoney, getDifferenceAmount, getDifferenceType } from './utils';

const route = useRoute();
const router = useRouter();
const order = ref(getInventoryOrders().find((item) => item.id === route.params.inventoryId) || getInventoryOrders()[0]);
const keyword = ref('');
const filterMode = ref('全部');

const filteredItems = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return order.value.items.filter((item) => {
    const matchKeyword = !text || [item.goodsName, item.styleNo, item.barcode, item.skuCode].some((value) => value.toLowerCase().includes(text));
    const type = getDifferenceType(item);
    const matchMode = filterMode.value === '全部' || (filterMode.value === '只看差异' && (type === '盘盈' || type === '盘亏')) || (filterMode.value === '只看未盘' && type === '未盘');
    return matchKeyword && matchMode;
  });
});

const setActualStock = (item: InventoryItem, value: number) => {
  item.actualStock = value;
  saveInventoryOrder(order.value);
};

const batchFill = (command: string) => {
  order.value.items.forEach((item) => {
    item.actualStock = command === 'zero' ? 0 : item.bookStock;
  });
  saveInventoryOrder(order.value);
};
</script>

<style scoped lang="scss">
.edit-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.toolbar-card {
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

.toolbar-card {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 12px;
  padding: 18px;
}

.item-list {
  display: grid;
  gap: 14px;
}

.detail-row {
  display: grid;
  gap: 10px;
}

.row-extra {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 12px;
  align-items: center;
  padding: 0 16px 12px;
  color: #667085;
}

@media (max-width: 820px) {
  .toolbar-card,
  .row-extra {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .edit-page {
    padding: 14px;
  }

  .page-hero {
    flex-direction: column;
  }
}
</style>
