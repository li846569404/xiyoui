<template>
  <div class="platform-page">
    <PlatformPageHeader v-if="!embedded" title="AI 额度记录" description="查看额度赠送、扣减、发放和消耗流水">
      <template #actions><el-button icon="Back" @click="router.push('/xiye-platform/merchant/quota')">返回额度管理</el-button></template>
    </PlatformPageHeader>
    <section class="filter-card">
      <el-input v-if="!embedded" v-model="query.merchantName" clearable prefix-icon="Search" placeholder="商户名称" @keyup.enter="handleQuery" />
      <el-select v-model="query.changeType" clearable placeholder="变动类型"><el-option label="手动赠送" value="grant" /><el-option label="手动扣减" value="deduct" /><el-option label="识别消耗" value="consume" /><el-option label="套餐发放" value="package" /></el-select>
      <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </section>
    <section class="table-card">
      <el-table v-loading="loading" :data="records" class="clean-table" row-key="recordId">
        <el-table-column label="商户" min-width="190" :fixed="primaryFixed"><template #default="{ row }">{{ row.merchantName || row.tenantId }}</template></el-table-column>
        <el-table-column label="变动类型" width="110"><template #default="{ row }">{{ typeLabel(row.changeType) }}</template></el-table-column>
        <el-table-column label="变动额度" width="110" align="right"><template #default="{ row }"><el-tag :type="row.changeAmount > 0 ? 'success' : 'warning'" effect="light">{{ row.changeAmount > 0 ? `+${row.changeAmount}` : row.changeAmount }}</el-tag></template></el-table-column>
        <el-table-column label="变动前" prop="beforeAmount" width="100" align="right" />
        <el-table-column label="变动后" prop="afterAmount" width="100" align="right" />
        <el-table-column label="操作人" prop="operatorName" width="110" />
        <el-table-column label="时间" prop="createTime" min-width="170" />
        <el-table-column label="备注" prop="remark" min-width="200" show-overflow-tooltip />
        <template #empty><PlatformEmptyState title="暂无额度流水" description="赠送、扣减或 AI 识别消耗会写入这里。" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { listAiQuotaRecord } from '@/api/xiye/platform/ai-quota';
import type { AiQuotaRecordQuery, AiQuotaRecordVO } from '@/api/xiye/platform/ai-quota/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const route = useRoute();
import { useResponsiveTable } from '../../composables/useResponsiveTable';

const props = withDefaults(defineProps<{ embedded?: boolean; merchantId?: string; merchantName?: string }>(), { embedded: false, merchantId: '', merchantName: '' });
const router = useRouter();
const { primaryFixed } = useResponsiveTable();
const loading = ref(false);
const total = ref(0);
const records = ref<AiQuotaRecordVO[]>([]);
const query = reactive<AiQuotaRecordQuery>({ pageNum: 1, pageSize: 10, tenantId: props.merchantId || (route.params.merchantId === 'all' ? '' : (route.params.merchantId as string)), merchantName: props.merchantName, changeType: '' });
const getList = async () => {
  loading.value = true;
  try {
    const res = await listAiQuotaRecord(query);
    records.value = res.data?.rows || [];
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
  query.merchantName = props.merchantName;
  query.tenantId = props.merchantId || query.tenantId;
  query.changeType = '';
  handleQuery();
};
const typeLabel = (type: string) => ({ grant: '手动赠送', deduct: '手动扣减', consume: '识别消耗', package: '套餐发放' })[type] || type;
watch(() => props.merchantId, value => {
  query.tenantId = value;
  handleQuery();
});
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
</style>
