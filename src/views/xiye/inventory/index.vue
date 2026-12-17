<template>
  <div class="inventory-page">
    <section class="page-hero">
      <div>
        <p>盘点管理</p>
        <h1>库存盘点与差异调整</h1>
        <span>创建盘点单，录入实际库存，确认后模拟生成库存调整流水。</span>
      </div>
      <el-button type="primary" size="large" @click="router.push('/xiye/inventory/create')">新建盘点单</el-button>
    </section>

    <section class="filter-card">
      <el-input v-model="query.keyword" clearable placeholder="按盘点单号搜索">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.status" clearable placeholder="盘点状态">
        <el-option v-for="status in statuses" :key="status" :label="status" :value="status" />
      </el-select>
      <el-date-picker v-model="query.dateRange" type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
    </section>

    <section class="order-list">
      <article v-for="order in filteredOrders" :key="order.id" class="order-card">
        <div class="order-main">
          <div class="order-title">
            <strong>{{ order.inventoryNo }}</strong>
            <InventoryStatusTag :status="order.status" />
          </div>
          <div class="order-meta">
            <span>{{ order.scopeText }}</span>
            <span>{{ order.storeName }}</span>
            <span>{{ order.creator }}</span>
            <span>{{ order.createdAt }}</span>
          </div>
        </div>
        <div class="stats">
          <span>{{ getInventorySummary(order).totalItems }} 个 SKU</span>
          <strong class="success">+{{ getInventorySummary(order).surplusQty }}</strong>
          <strong class="danger">-{{ getInventorySummary(order).lossQty }}</strong>
        </div>
        <div class="actions">
          <el-button @click="router.push(`/xiye/inventory/detail/${order.id}`)">详情</el-button>
          <el-button :disabled="order.status === '已完成' || order.status === '已作废'" @click="router.push(`/xiye/inventory/scan/${order.id}`)">继续盘点</el-button>
          <el-button :disabled="order.status === '已完成' || order.status === '已作废'" type="primary" plain @click="router.push(`/xiye/inventory/confirm/${order.id}`)">确认</el-button>
          <el-button :disabled="order.status === '已完成' || order.status === '已作废'" type="danger" plain @click="voidOrder(order.inventoryNo)">作废</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyeInventory" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import InventoryStatusTag from './components/InventoryStatusTag.vue';
import { getInventoryOrders } from './mock';
import type { InventoryStatus } from './types';
import { getInventorySummary } from './utils';

const router = useRouter();
const statuses: InventoryStatus[] = ['草稿', '盘点中', '待确认', '已完成', '已作废'];

const query = reactive({
  keyword: '',
  status: '' as InventoryStatus | '',
  dateRange: [] as string[]
});

const filteredOrders = computed(() =>
  getInventoryOrders().filter((order) => {
    const matchKeyword = !query.keyword || order.inventoryNo.toLowerCase().includes(query.keyword.trim().toLowerCase());
    const matchStatus = !query.status || order.status === query.status;
    const createdDate = order.createdAt.slice(0, 10);
    const matchDate = !query.dateRange.length || (createdDate >= query.dateRange[0] && createdDate <= query.dateRange[1]);
    return matchKeyword && matchStatus && matchDate;
  })
);

const voidOrder = async (inventoryNo: string) => {
  await ElMessageBox.confirm('确认模拟作废该盘点单？已作废盘点单不能确认。', '作废盘点单', { type: 'warning' });
  ElMessage.success(`${inventoryNo} 已模拟作废`);
};
</script>

<style scoped lang="scss">
.inventory-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.filter-card,
.order-card {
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
  margin-bottom: 18px;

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

.filter-card {
  display: grid;
  grid-template-columns: 1fr 240px 360px;
  gap: 12px;
  padding: 18px;
  margin-bottom: 18px;
}

.order-list {
  display: grid;
  gap: 14px;
}

.order-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 160px auto;
  gap: 18px;
  align-items: center;
  padding: 20px;
}

.order-title,
.order-meta,
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.order-title {
  margin-bottom: 10px;

  strong {
    color: #101828;
  }
}

.order-meta {
  color: #667085;
}

.stats {
  display: grid;
  gap: 4px;
  justify-items: end;
  color: #667085;

  .success {
    color: #039855;
  }

  .danger {
    color: #d92d20;
  }
}

.actions {
  justify-content: flex-end;
}

@media (max-width: 1080px) {
  .filter-card,
  .order-card {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 700px) {
  .inventory-page {
    padding: 14px;
  }

  .page-hero,
  .filter-card,
  .order-card {
    grid-template-columns: 1fr;
  }

  .page-hero {
    flex-direction: column;
  }

  .stats,
  .actions {
    justify-items: start;
    justify-content: flex-start;
  }
}
</style>
