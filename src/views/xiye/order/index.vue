<template>
  <div class="order-page">
    <section class="order-hero">
      <div>
        <p>销售订单</p>
        <h1>收银记录与售后处理</h1>
        <span>查看真实收银订单、打印小票；退货与作废后续接入。</span>
      </div>
      <el-button type="primary" size="large" @click="router.push('/xiye/cashier')">去收银</el-button>
    </section>

    <section class="filter-card">
      <el-input v-model="query.keyword" clearable placeholder="按订单号搜索" @keyup.enter="loadOrders">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-date-picker v-model="query.dateRange" type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" @change="loadOrders" />
      <el-select v-model="query.paymentMethod" clearable placeholder="收款方式">
        <el-option v-for="method in paymentMethods" :key="method" :label="method" :value="paymentMethodCodeMap[method]" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="订单状态">
        <el-option label="已完成" value="paid" />
        <el-option label="部分退货" value="part_refunded" />
        <el-option label="已退货" value="refunded" />
      </el-select>
      <el-button type="primary" @click="loadOrders">查询</el-button>
    </section>

    <section v-loading="loading" class="order-list">
      <el-empty v-if="!orders.length && !loading" description="暂无销售订单" />
      <article v-for="order in orders" :key="order.saleId" class="order-card">
        <div class="order-main">
          <div class="order-no">
            <strong>{{ order.orderNo }}</strong>
            <el-tag :type="orderStatusType(order.orderStatus)" effect="light">{{ orderStatusText(order.orderStatus) }}</el-tag>
          </div>
          <div class="order-meta">
            <span>{{ order.saleTime }}</span>
            <span>{{ order.storeName }}</span>
            <span>{{ order.cashierName }}</span>
            <span>{{ paymentMethodsText(order.paymentMethods) }}</span>
          </div>
        </div>
        <div class="order-amount">
          <span>{{ order.totalQty }} 件</span>
          <strong>{{ formatMoney(Number(order.receivedAmount || 0)) }}</strong>
          <small>优惠 {{ formatMoney(Number(order.discountAmount || 0)) }}</small>
        </div>
        <div class="order-actions">
          <el-button @click="router.push(`/xiye/order/detail/${order.saleId}`)">详情</el-button>
          <el-button @click="router.push(`/xiye/cashier/receipt/${order.saleId}`)">小票</el-button>
          <el-button @click="notReady('退货')">退货</el-button>
          <el-button type="danger" plain @click="notReady('作废')">作废</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { listSaleOrder } from '@/api/xiye/order';
import type { PaymentMethodCode, SaleOrderListVO } from '@/api/xiye/order/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import type { PaymentMethod } from '@/views/xiye/cashier/types';
import { formatMoney, paymentMethodCodeMap, paymentMethodTextMap, paymentMethods } from '@/views/xiye/cashier/utils';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const orders = ref<SaleOrderListVO[]>([]);

const query = reactive({
  keyword: '',
  dateRange: [] as string[],
  paymentMethod: '' as PaymentMethodCode | '',
  status: ''
});

onMounted(async () => {
  if (!merchantContext.context) {
    await merchantContext.loadContext();
  }
  await loadOrders();
});

watch(
  () => [merchantContext.currentStoreId, merchantContext.allStore],
  () => loadOrders()
);

const loadOrders = async () => {
  loading.value = true;
  try {
    const res = await listSaleOrder({
      pageNum: 1,
      pageSize: 50,
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore,
      orderNo: query.keyword,
      paymentMethod: query.paymentMethod || undefined,
      orderStatus: query.status || undefined,
      beginTime: query.dateRange?.[0] ? `${query.dateRange[0]} 00:00:00` : undefined,
      endTime: query.dateRange?.[1] ? `${query.dateRange[1]} 23:59:59` : undefined
    });
    orders.value = res.data?.rows || [];
  } finally {
    loading.value = false;
  }
};

const orderStatusText = (status?: string) => {
  const map: Record<string, string> = {
    paid: '已完成',
    part_refunded: '部分退货',
    refunded: '已退货'
  };
  return map[status || ''] || status || '-';
};

const orderStatusType = (status?: string) => {
  if (status === 'paid') {
    return 'success';
  }
  if (status === 'refunded') {
    return 'info';
  }
  return 'warning';
};

const paymentMethodsText = (methods?: string) => {
  if (!methods) {
    return '-';
  }
  return methods
    .split(',')
    .map((item) => paymentMethodTextMap[item] || item)
    .join('、');
};

const notReady = (name: string) => {
  ElMessage.info(`${name}接口暂未接入`);
};

watch(
  () => [query.paymentMethod, query.status],
  () => {
    loadOrders();
  });
</script>

<style scoped lang="scss">
.order-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.order-hero,
.filter-card,
.order-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.order-hero {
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
  grid-template-columns: 1.2fr 1.4fr 0.8fr 0.8fr auto;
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

.order-no {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;

  strong {
    color: #101828;
  }
}

.order-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: #667085;
}

.order-amount {
  display: grid;
  gap: 4px;
  justify-items: end;

  span,
  small {
    color: #667085;
  }

  strong {
    font-size: 22px;
    color: #101828;
  }
}

.order-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 1120px) {
  .filter-card,
  .order-card {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 700px) {
  .order-page {
    padding: 14px;
  }

  .order-hero,
  .filter-card,
  .order-card {
    grid-template-columns: 1fr;
  }

  .order-hero {
    flex-direction: column;
  }

  .order-amount,
  .order-actions {
    justify-items: start;
    justify-content: flex-start;
  }
}
</style>
