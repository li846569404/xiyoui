<template>
  <div class="result-page">
    <section class="success-card">
      <div class="success-icon">
        <el-icon><CircleCheck /></el-icon>
      </div>
      <p>收银成功</p>
      <h1>{{ order?.orderNo || '收银成功' }}</h1>
      <div class="amount">{{ formatMoney(order?.paidAmount || 0) }}</div>
      <div class="info-grid">
        <span>收款方式</span><strong>{{ order?.paymentMethod || '-' }}</strong>
        <span>商品件数</span><strong>{{ totalQty }} 件</strong>
        <span>收银员</span><strong>{{ order?.cashier || '-' }}</strong>
        <span>完成时间</span><strong>{{ order?.soldAt || '-' }}</strong>
      </div>
      <div class="actions">
        <el-button size="large" :disabled="!order" @click="router.push(`/xiye/cashier/receipt/${route.params.orderId}`)">打印小票</el-button>
        <el-button size="large" :disabled="!order" @click="router.push(`/xiye/order/detail/${route.params.orderId}`)">查看订单</el-button>
        <el-button type="primary" size="large" @click="router.push('/xiye/cashier')">继续收银</el-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { getSaleReceipt } from '@/api/xiye/order';
import type { SaleOrder } from './types';
import { formatMoney, toReceiptOrder } from './utils';

const route = useRoute();
const router = useRouter();
const order = ref<SaleOrder>();
const totalQty = computed(() => order.value?.items.reduce((sum, item) => sum + item.quantity, 0) || 0);

onMounted(async () => {
  const res = await getSaleReceipt(String(route.params.orderId));
  if (res.data) {
    order.value = toReceiptOrder(res.data);
  }
});
</script>

<style scoped lang="scss">
.result-page {
  min-height: calc(100vh - 84px);
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f6f8fb;
}

.success-card {
  width: min(100%, 620px);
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
    font-size: 24px;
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
  font-size: 42px;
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
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
</style>
