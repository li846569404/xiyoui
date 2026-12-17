<template>
  <div class="return-success-page">
    <section class="success-card">
      <div class="success-icon">
        <el-icon><CircleCheck /></el-icon>
      </div>
      <p>退货成功</p>
      <h1>{{ returnInfo.returnNo }}</h1>
      <div class="amount">{{ formatMoney(returnInfo.refundAmount) }}</div>
      <div class="info-grid">
        <span>原订单</span><strong>{{ returnInfo.orderNo }}</strong>
        <span>退款方式</span><strong>{{ returnInfo.refundMethod }}</strong>
        <span>退货件数</span><strong>{{ returnInfo.returnedQty }} 件</strong>
        <span>退货原因</span><strong>{{ returnInfo.reason }}</strong>
      </div>
      <div class="actions">
        <el-button size="large" @click="router.push('/xiye/order')">返回订单</el-button>
        <el-button type="primary" size="large" @click="router.push('/xiye/cashier')">继续收银</el-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { returnOrders } from '@/views/xiye/cashier/mock';
import { formatMoney } from '@/views/xiye/cashier/utils';

const router = useRouter();
const returnInfo = computed(() => returnOrders[0]).value;
</script>

<style scoped lang="scss">
.return-success-page {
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
  justify-content: center;
  gap: 12px;
}
</style>
