<template>
  <div class="success-page">
    <section class="success-card">
      <div class="success-icon">
        <el-icon><CircleCheck /></el-icon>
      </div>
      <p>盘点成功</p>
      <h1>{{ order.inventoryNo }}</h1>
      <div class="amount">已模拟调整 {{ summary.adjustQty > 0 ? `+${summary.adjustQty}` : summary.adjustQty }} 件</div>
      <div class="info-grid">
        <span>盘点门店</span><strong>{{ order.storeName }}</strong>
        <span>盘点范围</span><strong>{{ order.scopeText }}</strong>
        <span>盘盈数量</span><strong>+{{ summary.surplusQty }}</strong>
        <span>盘亏数量</span><strong>-{{ summary.lossQty }}</strong>
      </div>
      <div class="actions">
        <el-button size="large" @click="router.push(`/xiye/inventory/detail/${order.id}`)">查看详情</el-button>
        <el-button type="primary" size="large" @click="router.push('/xiye/inventory')">返回列表</el-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { getInventoryOrders } from './mock';
import { getInventorySummary } from './utils';

const route = useRoute();
const router = useRouter();
const order = computed(() => getInventoryOrders().find((item) => item.id === route.params.inventoryId) || getInventoryOrders()[0]).value;
const summary = computed(() => getInventorySummary(order)).value;
</script>

<style scoped lang="scss">
.success-page {
  min-height: calc(100vh - 84px);
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f6f8fb;
}

.success-card {
  width: min(100%, 640px);
  padding: 38px;
  text-align: center;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 32px;
  box-shadow: 0 22px 60px rgb(16 24 40 / 9%);

  p {
    margin: 12px 0 4px;
    color: #12b76a;
    font-weight: 700;
  }

  h1 {
    margin: 0;
    color: #101828;
  }
}

.success-icon {
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  margin: 0 auto;
  font-size: 36px;
  color: #12b76a;
  background: #ecfdf3;
  border-radius: 24px;
}

.amount {
  margin: 20px 0;
  font-size: 28px;
  font-weight: 800;
  color: #101828;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  max-width: 420px;
  margin: 0 auto 26px;
  color: #667085;
  text-align: left;

  strong {
    color: #101828;
  }
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
</style>
