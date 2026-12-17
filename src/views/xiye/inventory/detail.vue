<template>
  <div class="detail-page">
    <section class="page-hero">
      <div>
        <p>盘点单详情</p>
        <h1>{{ order.inventoryNo }}</h1>
        <span>{{ order.storeName }} · {{ order.scopeText }} · {{ order.creator }}</span>
      </div>
      <InventoryStatusTag :status="order.status" />
    </section>

    <InventorySummary :order="order" />

    <section class="detail-grid">
      <div class="content-card">
        <h2>盘点明细</h2>
        <div class="item-list">
          <article v-for="item in order.items" :key="item.id" class="item-row">
            <div>
              <strong>{{ item.goodsName }}</strong>
              <span>{{ item.styleNo }} · {{ item.barcode }} · {{ item.color }}/{{ item.size }}</span>
            </div>
            <span>账面 {{ item.bookStock }}</span>
            <span>实际 {{ item.actualStock ?? '-' }}</span>
            <InventoryDifferenceBadge :type="getDifferenceType(item)" :qty="getDifferenceQty(item)" />
          </article>
        </div>
      </div>

      <aside class="side-stack">
        <div class="content-card">
          <h2>库存调整记录 Mock</h2>
          <div v-if="adjustments.length" class="mini-list">
            <div v-for="item in adjustments" :key="item.id">
              <span>{{ item.skuCode }}</span>
              <strong :class="item.changeQty > 0 ? 'success' : 'danger'">{{ item.changeQty > 0 ? `+${item.changeQty}` : item.changeQty }}</strong>
            </div>
          </div>
          <el-empty v-else description="暂无库存调整" />
        </div>

        <div class="content-card">
          <h2>操作日志 Mock</h2>
          <div class="log-list">
            <div v-for="log in logs" :key="log.id">
              <strong>{{ log.action }}</strong>
              <span>{{ log.operator }} · {{ log.operatedAt }}</span>
              <small>{{ log.remark }}</small>
            </div>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import InventoryDifferenceBadge from './components/InventoryDifferenceBadge.vue';
import InventoryStatusTag from './components/InventoryStatusTag.vue';
import InventorySummary from './components/InventorySummary.vue';
import { createInventoryAdjustments, createInventoryLogs, getInventoryOrders } from './mock';
import { getDifferenceQty, getDifferenceType } from './utils';

const route = useRoute();
const order = computed(() => getInventoryOrders().find((item) => item.id === route.params.inventoryId) || getInventoryOrders()[0]).value;
const adjustments = computed(() => createInventoryAdjustments(order)).value;
const logs = computed(() => createInventoryLogs(order)).value;
</script>

<style scoped lang="scss">
.detail-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.content-card {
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

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
}

.content-card {
  padding: 22px;

  h2 {
    margin: 0 0 16px;
    color: #101828;
  }
}

.side-stack,
.item-list,
.mini-list,
.log-list {
  display: grid;
  gap: 12px;
}

.item-row {
  display: grid;
  grid-template-columns: 1fr 90px 90px auto;
  gap: 12px;
  align-items: center;
  padding: 14px;
  background: #f8fafc;
  border-radius: 18px;

  div {
    display: grid;
    gap: 5px;
  }

  span {
    color: #667085;
  }
}

.mini-list div,
.log-list div {
  display: grid;
  gap: 5px;
  padding: 12px;
  color: #667085;
  background: #f8fafc;
  border-radius: 16px;
}

.success {
  color: #039855;
}

.danger {
  color: #d92d20;
}

@media (max-width: 980px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .detail-page {
    padding: 14px;
  }

  .page-hero,
  .item-row {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
