<template>
  <div class="xiye-page stock-page">
    <XiyePageHeader title="SKU 库存" description="按颜色、尺码查看当前库存和可售状态">
      <template #actions><el-button icon="Back" @click="router.push('/xiye/goods')">返回商品</el-button></template>
    </XiyePageHeader>
    <section class="xiye-filter">
      <el-input v-model="query.keyword" class="xiye-filter-keyword" clearable prefix-icon="Search" placeholder="商品名称 / 款号 / 条码" @keyup.enter="handleQuery" />
      <el-select v-model="query.stockStatus" clearable placeholder="库存状态"><el-option label="正常" value="normal" /><el-option label="低库存" value="low" /><el-option label="零库存" value="zero" /></el-select>
      <div class="xiye-filter-actions"><el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></div>
    </section>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="skus" row-key="skuId">
        <el-table-column label="商品 / SKU" min-width="250" :fixed="primaryFixed"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.goodsName || '未命名商品' }}</strong><span>{{ row.styleNo || '-' }} · {{ row.skuCode || '-' }} · {{ row.barcode || '-' }}</span></div></div></template></el-table-column>
        <el-table-column label="颜色 / 尺码" min-width="130"><template #default="{ row }">{{ row.colorName || '默认颜色' }} / {{ row.sizeName || '均码' }}</template></el-table-column>
        <el-table-column label="当前库存" align="right" width="105"><template #default="{ row }">{{ row.currentQty || 0 }} 件</template></el-table-column>
        <el-table-column label="可用库存" align="right" width="105"><template #default="{ row }">{{ row.availableQty || 0 }} 件</template></el-table-column>
        <el-table-column label="预警库存" align="right" width="105"><template #default="{ row }">{{ row.warnStock || 0 }} 件</template></el-table-column>
        <el-table-column label="零售价" align="right" width="110"><template #default="{ row }">¥{{ money(row.salePrice) }}</template></el-table-column>
        <el-table-column label="可售状态" width="100" align="center"><template #default="{ row }"><el-tag :type="statusType(row as MerchantGoodsSkuVO)" effect="light">{{ statusName(row as MerchantGoodsSkuVO) }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="140" :fixed="actionFixed" align="right"><template #default="{ row }"><div class="xiye-row-actions"><el-button link type="primary" @click="router.push('/xiye/goods/flow')">流水</el-button><el-button link type="primary" @click="router.push(`/xiye/goods/detail/${row.spuId}`)">详情</el-button></div></template></el-table-column>
        <template #empty><el-empty description="暂无 SKU 库存数据" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>
  </div>
</template>

<script setup name="XiyeGoodsStock" lang="ts">
import { listMerchantGoodsSku } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsQuery, MerchantGoodsSkuVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const total = ref(0);
const skus = ref<MerchantGoodsSkuVO[]>([]);
const query = reactive<MerchantGoodsQuery>({ pageNum: 1, pageSize: 10, keyword: '', stockStatus: '' });
const money = (value?: number) => Number(value || 0).toFixed(2);
const statusName = (sku: MerchantGoodsSkuVO) => {
  if (sku.status === 'disabled') return '停用';
  if ((sku.currentQty || 0) <= 0) return '零库存';
  if (sku.warnStock != null && (sku.currentQty || 0) <= sku.warnStock) return '低库存';
  return '正常';
};
const statusType = (sku: MerchantGoodsSkuVO) => {
  const name = statusName(sku);
  if (name === '正常') return 'success';
  if (name === '停用') return 'info';
  return 'warning';
};
const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) await merchantContext.loadContext();
    const res = await listMerchantGoodsSku({ ...query, storeId: merchantContext.currentStoreId, allStore: merchantContext.allStore });
    skus.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};
const handleQuery = () => {
  query.pageNum = 1;
  getList();
};
const resetQuery = () => {
  Object.assign(query, { pageNum: 1, keyword: '', stockStatus: '' });
  getList();
};
watch(() => [merchantContext.currentStoreValue, merchantContext.context?.tenantId], () => {
  if (merchantContext.context) handleQuery();
});
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.xiye-row-actions { justify-content: flex-end; }
</style>
