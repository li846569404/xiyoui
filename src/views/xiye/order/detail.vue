<template>
  <div class="detail-page">
    <section class="detail-hero">
      <div>
        <p>订单详情</p>
        <h1>{{ order?.orderNo || '订单详情' }}</h1>
        <span>{{ order?.storeName || '-' }} · {{ order?.saleTime || '-' }} · {{ order?.cashierName || '-' }}</span>
      </div>
      <div class="hero-actions">
        <el-button :disabled="!order" @click="router.push(`/xiye/cashier/receipt/${route.params.orderId}`)">打印小票</el-button>
        <el-button type="primary" @click="ElMessage.info('退货接口暂未接入')">退货</el-button>
      </div>
    </section>

    <section class="summary-grid">
      <div><span>订单状态</span><strong>{{ orderStatusText(order?.orderStatus) }}</strong></div>
      <div><span>收款方式</span><strong>{{ paymentMethodsText }}</strong></div>
      <div><span>优惠金额</span><strong>{{ formatMoney(discountAmount) }}</strong></div>
      <div><span>实收金额</span><strong>{{ formatMoney(Number(order?.receivedAmount || 0)) }}</strong></div>
    </section>

    <section class="content-card">
      <div class="section-head">
        <h2>商品明细</h2>
      </div>
      <div class="item-list">
        <article v-for="item in order?.items || []" :key="item.itemId" class="detail-item">
          <span class="product-thumb"></span>
          <div>
            <strong>{{ item.goodsName }}</strong>
            <p>{{ item.styleNo }} · {{ item.barcode }} · {{ item.colorName }} / {{ item.sizeName }}</p>
          </div>
          <div class="item-money">
            <span>{{ formatMoney(Number(item.salePrice || 0)) }} x {{ item.qty }}</span>
            <strong>{{ formatMoney(Number(item.lineAmount || 0)) }}</strong>
          </div>
        </article>
      </div>
    </section>

    <section class="content-card">
      <div class="section-head">
        <h2>库存扣减记录</h2>
      </div>
      <div class="flow-list">
        <div v-for="item in order?.items || []" :key="item.skuCode" class="flow-row">
          <span>{{ item.skuCode }}</span>
          <strong>-{{ item.qty }}</strong>
          <small>销售出库 · {{ order?.orderNo }}</small>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { getSaleOrder } from '@/api/xiye/order';
import type { SaleOrderDetailVO } from '@/api/xiye/order/types';
import { formatMoney, paymentMethodTextMap } from '@/views/xiye/cashier/utils';

const route = useRoute();
const router = useRouter();
const order = ref<SaleOrderDetailVO>();

onMounted(async () => {
  const res = await getSaleOrder(String(route.params.orderId));
  order.value = res.data;
});

const discountAmount = computed(() => Number(order.value?.itemDiscountAmount || 0) + Number(order.value?.orderDiscountAmount || 0) + Number(order.value?.roundAmount || 0));

const paymentMethodsText = computed(() => {
  const payments = order.value?.payments || [];
  if (!payments.length) {
    return '-';
  }
  return payments.map((item) => paymentMethodTextMap[item.paymentMethod] || item.paymentMethod).join('、');
});

const orderStatusText = (status?: string) => {
  const map: Record<string, string> = {
    paid: '已完成',
    part_refunded: '部分退货',
    refunded: '已退货'
  };
  return map[status || ''] || status || '-';
};
</script>

<style scoped lang="scss">
.detail-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.detail-hero,
.summary-grid > div,
.content-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.detail-hero {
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

.hero-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 18px;

  div {
    display: grid;
    gap: 8px;
    padding: 20px;
  }

  span {
    color: #667085;
  }

  strong {
    color: #101828;
  }
}

.content-card {
  padding: 22px;
  margin-bottom: 18px;
}

.section-head h2 {
  margin: 0 0 16px;
  color: #101828;
}

.item-list,
.flow-list {
  display: grid;
  gap: 12px;
}

.detail-item {
  display: grid;
  grid-template-columns: 58px 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 14px;
  background: #f8fafc;
  border-radius: 20px;

  p {
    margin: 6px 0 0;
    color: #667085;
  }
}

.product-thumb {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  background: linear-gradient(135deg, #eaf3ff, #f7fbff);

  &.cyan {
    background: linear-gradient(135deg, #dff7fb, #f8ffff);
  }

  &.green {
    background: linear-gradient(135deg, #e2f7ee, #fbfffd);
  }

  &.rose {
    background: linear-gradient(135deg, #ffe9ef, #fff9fb);
  }

  &.amber {
    background: linear-gradient(135deg, #fff1d8, #fffaf0);
  }
}

.item-money {
  display: grid;
  gap: 4px;
  justify-items: end;
}

.flow-row {
  display: grid;
  grid-template-columns: 1fr auto 1.4fr;
  gap: 12px;
  padding: 14px;
  color: #667085;
  background: #f8fafc;
  border-radius: 16px;

  strong {
    color: #d92d20;
  }
}

@media (max-width: 920px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .detail-page {
    padding: 14px;
  }

  .detail-hero,
  .detail-item,
  .flow-row {
    grid-template-columns: 1fr;
  }

  .detail-hero {
    flex-direction: column;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .item-money {
    justify-items: start;
  }
}
</style>
