<template>
  <div class="receipt">
    <div class="receipt-head">
      <strong>{{ order.storeName }}</strong>
      <span>销售小票</span>
    </div>
    <div class="receipt-meta">
      <span>订单号：{{ order.orderNo }}</span>
      <span>时间：{{ order.soldAt }}</span>
      <span>收银员：{{ order.cashier }}</span>
    </div>
    <div class="receipt-items">
      <div v-for="item in order.items" :key="item.id" class="receipt-item">
        <div>
          <strong>{{ item.goodsName }}</strong>
          <span>{{ item.styleNo }} / {{ item.color }} / {{ item.size }}</span>
        </div>
        <div class="item-side">
          <span>x{{ item.quantity }}</span>
          <strong>{{ formatMoney(lineSubtotal(item)) }}</strong>
        </div>
      </div>
    </div>
    <div class="receipt-total">
      <span>收款方式</span>
      <strong>{{ order.paymentMethod }}</strong>
      <span>应收金额</span>
      <strong>{{ formatMoney(order.receivableAmount) }}</strong>
      <span>优惠金额</span>
      <strong>{{ formatMoney(order.discountAmount + order.roundingAmount) }}</strong>
      <span>实收金额</span>
      <strong>{{ formatMoney(order.paidAmount) }}</strong>
    </div>
    <div class="receipt-foot">谢谢惠顾 · Xiyo</div>
  </div>
</template>

<script setup lang="ts">
import type { SaleOrder } from '../types';
import { formatMoney, lineSubtotal } from '../utils';

defineProps<{
  order: SaleOrder;
}>();
</script>

<style scoped lang="scss">
.receipt {
  width: min(100%, 380px);
  padding: 24px;
  margin: 0 auto;
  color: #1f2937;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 24px;
  box-shadow: 0 18px 50px rgb(31 41 55 / 9%);
}

.receipt-head {
  display: grid;
  gap: 6px;
  justify-items: center;
  padding-bottom: 16px;
  border-bottom: 1px dashed #d9dee8;

  strong {
    font-size: 20px;
  }

  span {
    color: #8a94a6;
  }
}

.receipt-meta {
  display: grid;
  gap: 8px;
  padding: 16px 0;
  font-size: 12px;
  color: #667085;
  border-bottom: 1px dashed #d9dee8;
}

.receipt-items {
  display: grid;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px dashed #d9dee8;
}

.receipt-item {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;

  div:first-child {
    display: grid;
    gap: 4px;

    span {
      font-size: 12px;
      color: #8a94a6;
    }
  }
}

.item-side {
  display: grid;
  gap: 4px;
  justify-items: end;
}

.receipt-total {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  padding: 16px 0;
  color: #667085;

  strong {
    color: #111827;
  }
}

.receipt-foot {
  padding-top: 14px;
  font-size: 13px;
  color: #98a2b3;
  text-align: center;
  border-top: 1px dashed #d9dee8;
}
</style>
