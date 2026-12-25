<template>
  <div class="xiye-page warning-page">
    <XiyePageHeader title="库存预警" description="按 SKU 预警线核对低库存和零库存商品">
      <template #actions><el-button icon="Back" @click="router.push('/xiye/goods')">返回商品</el-button></template>
    </XiyePageHeader>
    <section class="xiye-filter"><el-select v-model="warningType" clearable placeholder="预警类型"><el-option label="低库存" value="low" /><el-option label="零库存" value="zero" /></el-select><el-tag effect="plain">{{ filteredWarnings.length }} 项</el-tag></section>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="filteredWarnings" row-key="skuId">
        <el-table-column label="商品 / SKU" min-width="250" :fixed="primaryFixed"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.goodsName || '未命名商品' }}</strong><span>{{ row.styleNo || '-' }} · {{ row.skuCode || '-' }}</span></div></div></template></el-table-column>
        <el-table-column label="颜色 / 尺码" min-width="130"><template #default="{ row }">{{ row.colorName || '默认颜色' }} / {{ row.sizeName || '均码' }}</template></el-table-column>
        <el-table-column label="当前库存" align="right" width="110"><template #default="{ row }">{{ row.currentQty || 0 }} 件</template></el-table-column>
        <el-table-column label="预警库存" align="right" width="110"><template #default="{ row }">{{ row.warnStock || 0 }} 件</template></el-table-column>
        <el-table-column label="预警类型" width="100" align="center"><template #default="{ row }"><el-tag :type="row.warningType === 'zero' ? 'danger' : 'warning'" effect="light">{{ row.warningType === 'zero' ? '零库存' : '低库存' }}</el-tag></template></el-table-column>
        <el-table-column label="补货建议" prop="suggestion" min-width="220" show-overflow-tooltip />
        <el-table-column label="操作" width="100" :fixed="actionFixed" align="right"><template #default="{ row }"><el-button link type="primary" @click="router.push(`/xiye/goods/detail/${row.spuId}`)">商品详情</el-button></template></el-table-column>
        <template #empty><el-empty description="暂无库存预警" /></template>
      </el-table>
    </section>
  </div>
</template>

<script setup name="XiyeGoodsWarning" lang="ts">
import { listMerchantStockWarning } from '@/api/xiye/merchant/goods';
import type { MerchantStockWarningVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const warnings = ref<MerchantStockWarningVO[]>([]);
const warningType = ref('');
const filteredWarnings = computed(() => warnings.value.filter(item => !warningType.value || item.warningType === warningType.value));
const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) await merchantContext.loadContext();
    const res = await listMerchantStockWarning({ storeId: merchantContext.currentStoreId, allStore: merchantContext.allStore });
    warnings.value = res.data || [];
  } finally {
    loading.value = false;
  }
};
watch(() => [merchantContext.currentStoreValue, merchantContext.context?.tenantId], () => {
  if (merchantContext.context) getList();
});
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
</style>
