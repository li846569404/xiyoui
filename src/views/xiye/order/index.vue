<template>
  <div class="xiye-page order-page">
    <XiyePageHeader title="销售订单" description="查询收银订单、收款金额和小票">
      <template #actions><el-button type="primary" icon="Money" @click="router.push('/xiye/cashier')">去收银</el-button></template>
    </XiyePageHeader>
    <section class="xiye-filter">
      <el-input v-model="query.keyword" clearable prefix-icon="Search" placeholder="订单号" @keyup.enter="handleQuery" />
      <el-date-picker v-model="query.dateRange" type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
      <el-select v-model="query.paymentMethod" clearable placeholder="收款方式"><el-option v-for="method in paymentMethods" :key="method" :label="method" :value="paymentMethodCodeMap[method]" /></el-select>
      <el-select v-model="query.status" clearable placeholder="订单状态"><el-option label="已完成" value="paid" /><el-option label="部分退货" value="part_refunded" /><el-option label="已退货" value="refunded" /></el-select>
      <div class="xiye-filter-actions"><el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></div>
    </section>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="orders" row-key="saleId">
        <el-table-column label="订单号" min-width="200" :fixed="primaryFixed"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.orderNo }}</strong><span>{{ row.saleTime || '-' }}</span></div></div></template></el-table-column>
        <el-table-column label="门店" prop="storeName" min-width="120" />
        <el-table-column label="收银员" prop="cashierName" width="110" />
        <el-table-column label="数量" align="right" width="80"><template #default="{ row }">{{ row.totalQty }} 件</template></el-table-column>
        <el-table-column label="应收金额" align="right" width="120"><template #default="{ row }"><span class="xiye-number">{{ formatMoney(Number(row.receivableAmount || 0)) }}</span></template></el-table-column>
        <el-table-column label="实收金额" align="right" width="120"><template #default="{ row }"><strong class="xiye-number">{{ formatMoney(Number(row.receivedAmount || 0)) }}</strong></template></el-table-column>
        <el-table-column label="优惠" align="right" width="100"><template #default="{ row }">{{ formatMoney(Number(row.discountAmount || 0)) }}</template></el-table-column>
        <el-table-column label="收款方式" min-width="120"><template #default="{ row }">{{ paymentMethodsText(row.paymentMethods) }}</template></el-table-column>
        <el-table-column label="状态" width="100" align="center"><template #default="{ row }"><el-tag :type="orderStatusType(row.orderStatus)" effect="light">{{ orderStatusText(row.orderStatus) }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="130" :fixed="actionFixed" align="right">
          <template #default="{ row }"><div class="xiye-row-actions"><el-button link type="primary" @click="router.push(`/xiye/order/detail/${row.saleId}`)">详情</el-button><el-button link type="primary" @click="router.push(`/xiye/cashier/receipt/${row.saleId}`)">小票预览</el-button></div></template>
        </el-table-column>
        <template #empty><el-empty description="暂无销售订单" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="loadOrders" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { listSaleOrder } from '@/api/xiye/order';
import type { PaymentMethodCode, SaleOrderListVO } from '@/api/xiye/order/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';
import type { PaymentMethod } from '@/views/xiye/cashier/types';
import { formatMoney, paymentMethodCodeMap, paymentMethodTextMap, paymentMethods } from '@/views/xiye/cashier/utils';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const total = ref(0);
const orders = ref<SaleOrderListVO[]>([]);
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', dateRange: [] as string[], paymentMethod: '' as PaymentMethodCode | '', status: '' });

onMounted(async () => {
  if (!merchantContext.context) await merchantContext.loadContext();
  await loadOrders();
});
watch(() => [merchantContext.currentStoreId, merchantContext.allStore], () => loadOrders());
const loadOrders = async () => {
  loading.value = true;
  try {
    const res = await listSaleOrder({
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore,
      orderNo: query.keyword,
      paymentMethod: query.paymentMethod || undefined,
      orderStatus: query.status || undefined,
      beginTime: query.dateRange?.[0] ? `${query.dateRange[0]} 00:00:00` : undefined,
      endTime: query.dateRange?.[1] ? `${query.dateRange[1]} 23:59:59` : undefined
    });
    orders.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};
const handleQuery = () => {
  query.pageNum = 1;
  loadOrders();
};
const resetQuery = () => {
  Object.assign(query, { pageNum: 1, keyword: '', dateRange: [], paymentMethod: '', status: '' });
  loadOrders();
};
const orderStatusText = (status?: string) => ({ paid: '已完成', part_refunded: '部分退货', refunded: '已退货' })[status || ''] || status || '-';
const orderStatusType = (status?: string) => {
  if (status === 'paid') return 'success';
  if (status === 'refunded') return 'info';
  return 'warning';
};
const paymentMethodsText = (methods?: string) => methods ? methods.split(',').map(item => paymentMethodTextMap[item] || item).join('、') : '-';
watch(() => [query.paymentMethod, query.status], handleQuery);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.xiye-row-actions { justify-content: flex-end; }
</style>
