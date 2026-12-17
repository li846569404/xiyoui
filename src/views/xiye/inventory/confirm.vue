<template>
  <div class="confirm-page">
    <section class="page-hero">
      <div>
        <p>盘点结果确认</p>
        <h1>{{ order.inventoryNo }}</h1>
        <span>确认后才会模拟调整库存并生成库存流水 mock。</span>
      </div>
    </section>

    <InventorySummary :order="order" />

    <section class="confirm-card">
      <div class="confirm-main">
        <h2>本次盘点汇总</h2>
        <div class="confirm-list">
          <span>本次盘点商品数</span><strong>{{ summary.totalItems }}</strong>
          <span>已盘商品数</span><strong>{{ summary.countedItems }}</strong>
          <span>未盘商品数</span><strong class="warning">{{ summary.uncountedItems }}</strong>
          <span>盘盈总数</span><strong class="success">+{{ summary.surplusQty }}</strong>
          <span>盘亏总数</span><strong class="danger">-{{ summary.lossQty }}</strong>
          <span>预计调整库存数量</span><strong>{{ summary.adjustQty > 0 ? `+${summary.adjustQty}` : summary.adjustQty }}</strong>
        </div>
      </div>
      <div class="confirm-actions">
        <el-button size="large" @click="router.push(`/xiye/inventory/edit/${order.id}`)">返回修改</el-button>
        <el-button type="primary" size="large" @click="confirmInventory">确认盘点</el-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import InventorySummary from './components/InventorySummary.vue';
import { getInventoryOrders, saveInventoryOrder } from './mock';
import { getInventorySummary } from './utils';

const route = useRoute();
const router = useRouter();
const order = ref(getInventoryOrders().find((item) => item.id === route.params.inventoryId) || getInventoryOrders()[0]);
const summary = computed(() => getInventorySummary(order.value));

const confirmInventory = async () => {
  if (order.value.status === '已作废') {
    ElMessage.warning('已作废盘点单不能确认');
    return;
  }
  if (order.value.status === '已完成') {
    ElMessage.info('该盘点单已完成，不能重复确认');
    return;
  }
  if (summary.value.uncountedItems > 0) {
    await ElMessageBox.confirm(`仍有 ${summary.value.uncountedItems} 个 SKU 未盘，确认继续吗？`, '存在未盘商品', { type: 'warning' });
  }
  order.value.status = '已完成';
  order.value.confirmedAt = new Date().toLocaleString('zh-CN', { hour12: false });
  saveInventoryOrder(order.value);
  ElMessage.success('盘点已确认，库存调整流水已模拟生成');
  router.push(`/xiye/inventory/success/${order.value.id}`);
};
</script>

<style scoped lang="scss">
.confirm-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.confirm-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.page-hero {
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

.confirm-card {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: end;
  padding: 26px;
}

.confirm-main h2 {
  margin: 0 0 18px;
  color: #101828;
}

.confirm-list {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 14px;
  max-width: 520px;
  color: #667085;

  strong {
    color: #101828;
  }

  .success {
    color: #039855;
  }

  .danger {
    color: #d92d20;
  }

  .warning {
    color: #dc6803;
  }
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

@media (max-width: 760px) {
  .confirm-page {
    padding: 14px;
  }

  .confirm-card,
  .confirm-actions {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
