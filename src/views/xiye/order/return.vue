<template>
  <div class="return-page">
    <section class="return-hero">
      <div>
        <p>退货处理</p>
        <h1>{{ order.orderNo }}</h1>
        <span>选择退货商品和数量，退款方式仅做记录，确认后模拟库存回加。</span>
      </div>
    </section>

    <section class="return-grid">
      <div class="return-card">
        <h2>选择退货商品</h2>
        <div class="return-items">
          <article v-for="row in rows" :key="row.id" class="return-item">
            <el-checkbox v-model="row.checked" />
            <div>
              <strong>{{ row.goodsName }}</strong>
              <span>{{ row.styleNo }} · {{ row.color }} / {{ row.size }} · 可退 {{ row.quantity }} 件</span>
            </div>
            <el-input-number v-model="row.returnQty" :min="0" :max="row.quantity" controls-position="right" />
          </article>
        </div>
      </div>

      <aside class="return-card">
        <h2>退款信息</h2>
        <el-form label-position="top">
          <el-form-item label="退款方式">
            <el-select v-model="refundMethod">
              <el-option v-for="method in paymentMethods" :key="method" :label="method" :value="method" />
            </el-select>
          </el-form-item>
          <el-form-item label="退货原因">
            <el-input v-model="reason" type="textarea" :rows="4" placeholder="例如尺码不合适、顾客改主意" />
          </el-form-item>
        </el-form>
        <div class="refund-summary">
          <span>退货件数</span><strong>{{ selectedQty }} 件</strong>
          <span>预计退款</span><strong>{{ formatMoney(refundAmount) }}</strong>
        </div>
        <el-button type="primary" size="large" class="wide-button" @click="submitReturn">确认退货</el-button>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { getMockSaleOrders } from '@/views/xiye/cashier/mock';
import type { PaymentMethod } from '@/views/xiye/cashier/types';
import { formatMoney, lineSubtotal, paymentMethods } from '@/views/xiye/cashier/utils';

const route = useRoute();
const router = useRouter();
const order = computed(() => getMockSaleOrders().find((item) => item.id === route.params.orderId) || getMockSaleOrders()[0]).value;

const rows = ref(order.items.map((item) => ({ ...item, checked: true, returnQty: 1 })));
const refundMethod = ref<PaymentMethod>(order.paymentMethod);
const reason = ref('');

const selectedRows = computed(() => rows.value.filter((row) => row.checked && row.returnQty > 0));
const selectedQty = computed(() => selectedRows.value.reduce((sum, item) => sum + item.returnQty, 0));
const refundAmount = computed(() => selectedRows.value.reduce((sum, item) => sum + (lineSubtotal(item) / item.quantity) * item.returnQty, 0));

const submitReturn = () => {
  if (!selectedQty.value) {
    ElMessage.warning('请选择退货商品和数量');
    return;
  }
  if (!reason.value.trim()) {
    ElMessage.warning('请填写退货原因');
    return;
  }
  ElMessage.success('退货已模拟完成，库存已回加');
  router.push('/xiye/order/return-success/mock-return-created');
};
</script>

<style scoped lang="scss">
.return-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.return-hero,
.return-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.return-hero {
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

.return-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
}

.return-card {
  padding: 22px;

  h2 {
    margin: 0 0 18px;
    color: #101828;
  }
}

.return-items {
  display: grid;
  gap: 12px;
}

.return-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 14px;
  background: #f8fafc;
  border-radius: 18px;

  div {
    display: grid;
    gap: 6px;
  }

  span {
    color: #667085;
  }
}

.refund-summary {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  padding: 16px;
  margin-bottom: 18px;
  color: #667085;
  background: #f8fafc;
  border-radius: 18px;

  strong {
    color: #101828;
  }
}

.wide-button {
  width: 100%;
}

@media (max-width: 900px) {
  .return-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 620px) {
  .return-page {
    padding: 14px;
  }

  .return-item {
    grid-template-columns: auto 1fr;

    .el-input-number {
      grid-column: 1 / -1;
      width: 100%;
    }
  }
}
</style>
