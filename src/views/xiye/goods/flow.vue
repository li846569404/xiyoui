<template>
  <div class="xiye-page flow-page">
    <XiyePageHeader title="库存流水" description="核对入库、出库和库存调整记录">
      <template #actions><el-button icon="Back" @click="router.push('/xiye/goods')">返回商品</el-button></template>
    </XiyePageHeader>
    <section class="xiye-filter">
      <el-input v-model="query.keyword" class="xiye-filter-keyword" clearable prefix-icon="Search" placeholder="商品 / 款号 / 条码 / 单号" @keyup.enter="handleQuery" />
      <div class="xiye-filter-actions"><el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></div>
    </section>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="flows" row-key="logId">
        <el-table-column label="商品 / SKU" min-width="230" :fixed="primaryFixed"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.goodsName || '商品信息已变更' }}</strong><span>{{ row.styleNo || '-' }} · {{ row.skuCode || '-' }}</span></div></div></template></el-table-column>
        <el-table-column label="类型" width="90" align="center"><template #default="{ row }"><el-tag :type="flowTagType(row.flowType)" effect="light">{{ flowTypeName(row.flowType) }}</el-tag></template></el-table-column>
        <el-table-column label="变动前" align="right" width="90"><template #default="{ row }">{{ row.beforeQty || 0 }}</template></el-table-column>
        <el-table-column label="变动数量" align="right" width="100"><template #default="{ row }"><strong :class="{ plus: (row.changeQty || 0) > 0, minus: (row.changeQty || 0) < 0 }">{{ (row.changeQty || 0) > 0 ? '+' : '' }}{{ row.changeQty || 0 }}</strong></template></el-table-column>
        <el-table-column label="变动后" align="right" width="90"><template #default="{ row }">{{ row.afterQty || 0 }}</template></el-table-column>
        <el-table-column label="关联单据" prop="bizNo" min-width="170" show-overflow-tooltip />
        <el-table-column label="门店" prop="storeName" min-width="110" />
        <el-table-column label="操作时间" min-width="160"><template #default="{ row }">{{ parseTime(row.createTime) || '-' }}</template></el-table-column>
        <el-table-column label="备注" prop="remark" min-width="180" show-overflow-tooltip />
        <template #empty><el-empty description="暂无库存流水" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>
  </div>
</template>

<script setup name="XiyeGoodsFlow" lang="ts">
import { parseTime } from '@/utils/ruoyi';
import { listMerchantStockLog } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsQuery, MerchantStockLogVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed } = useResponsiveTable();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const total = ref(0);
const flows = ref<MerchantStockLogVO[]>([]);
const query = reactive<MerchantGoodsQuery>({ pageNum: 1, pageSize: 10, keyword: '' });
const flowTypeName = (flowType?: string) => ({ in: '入库', out: '出库', adjust: '调整' } as Record<string, string>)[flowType || ''] || flowType || '-';
const flowTagType = (flowType?: string) => {
  if (flowType === 'in') return 'success';
  if (flowType === 'out') return 'warning';
  return 'info';
};
const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) await merchantContext.loadContext();
    const res = await listMerchantStockLog({ ...query, storeId: merchantContext.currentStoreId, allStore: merchantContext.allStore });
    flows.value = res.data?.rows || [];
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
  Object.assign(query, { pageNum: 1, keyword: '' });
  getList();
};
watch(() => [merchantContext.currentStoreValue, merchantContext.context?.tenantId], () => {
  if (merchantContext.context) handleQuery();
});
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.plus { color: #087443; }
.minus { color: #d92d20; }
</style>
