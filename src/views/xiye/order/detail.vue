<template>
  <div v-loading="loading" class="xiye-page detail-page">
    <XiyePageHeader :title="order?.orderNo || '订单详情'" :description="`${order?.storeName || '-'} · ${order?.saleTime || '-'} · ${order?.cashierName || '-'}`">
      <template #actions><el-button icon="Back" @click="router.push('/xiye/order')">返回订单</el-button><el-button :disabled="!order" icon="Tickets" @click="router.push(`/xiye/cashier/receipt/${route.params.orderId}`)">小票预览</el-button></template>
    </XiyePageHeader>
    <div v-if="loadError" class="xiye-error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="load">重试</el-button></div>
    <section v-if="order" class="xiye-metrics"><div class="xiye-metric"><span>订单状态</span><strong>{{ orderStatusText(order?.orderStatus) }}</strong></div><div class="xiye-metric"><span>收款方式</span><strong class="metric-text">{{ paymentMethodsText }}</strong></div><div class="xiye-metric"><span>优惠金额</span><strong>{{ formatMoney(discountAmount) }}</strong></div><div class="xiye-metric"><span>实收金额</span><strong>{{ formatMoney(Number(order?.receivedAmount || 0)) }}</strong></div></section>
    <section v-if="order" class="xiye-table-panel">
      <div class="section-head"><h2>商品明细</h2></div>
      <el-table :data="order?.items || []" row-key="itemId">
        <el-table-column label="商品" min-width="240"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.goodsName }}</strong><span>{{ row.styleNo }} · {{ row.barcode }} · {{ row.colorName }} / {{ row.sizeName }}</span></div></div></template></el-table-column>
        <el-table-column label="单价" width="120" align="right"><template #default="{ row }">{{ formatMoney(Number(row.salePrice || 0)) }}</template></el-table-column>
        <el-table-column label="数量" prop="qty" width="80" align="right" />
        <el-table-column label="优惠" width="110" align="right"><template #default="{ row }">{{ formatMoney(Number(row.unitDiscountAmount || 0)) }}</template></el-table-column>
        <el-table-column label="小计" width="130" align="right"><template #default="{ row }"><strong>{{ formatMoney(Number(row.lineAmount || 0)) }}</strong></template></el-table-column>
      </el-table>
    </section>
    <section v-if="order" class="xiye-table-panel">
      <div class="section-head"><h2>库存扣减记录</h2></div>
      <el-table :data="order?.items || []" row-key="skuId"><el-table-column label="SKU 编码" prop="skuCode" min-width="180" /><el-table-column label="变动类型" width="120"><template>销售出库</template></el-table-column><el-table-column label="扣减数量" width="110" align="right"><template #default="{ row }"><span class="minus">-{{ row.qty }}</span></template></el-table-column><el-table-column label="关联订单" min-width="200"><template>{{ order?.orderNo }}</template></el-table-column></el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { getSaleOrder } from '@/api/xiye/order';
import type { SaleOrderDetailVO } from '@/api/xiye/order/types';
import XiyePageHeader from '../components/XiyePageHeader.vue';
import { formatMoney, paymentMethodTextMap } from '@/views/xiye/cashier/utils';

const route = useRoute();
const router = useRouter();
const order = ref<SaleOrderDetailVO>();
const loading = ref(false);
const loadError = ref('');
async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await getSaleOrder(String(route.params.orderId));
    if (!res.data) throw new Error('订单不存在或无权查看');
    order.value = res.data;
  } catch (error) {
    order.value = undefined;
    loadError.value = error instanceof Error ? error.message : '订单加载失败';
  } finally {
    loading.value = false;
  }
}
onMounted(load);
const discountAmount = computed(() => Number(order.value?.itemDiscountAmount || 0) + Number(order.value?.orderDiscountAmount || 0) + Number(order.value?.roundAmount || 0));
const paymentMethodsText = computed(() => {
  const payments = order.value?.payments || [];
  return payments.length ? payments.map(item => paymentMethodTextMap[item.paymentMethod] || item.paymentMethod).join('、') : '-';
});
const orderStatusText = (status?: string) => ({ paid: '已完成', part_refunded: '部分退货', refunded: '已退货' } as Record<string, string>)[status || ''] || status || '-';
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.section-head { padding: 12px 16px 0; h2 { margin: 0; font-size: 16px; } }
.metric-text { font-size: 15px !important; }
.minus { color: #d92d20; }
</style>
