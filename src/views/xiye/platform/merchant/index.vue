<template>
  <div class="platform-page merchant-page">
    <PlatformPageHeader title="商户管理" description="查看商户套餐、到期时间和开通状态">
      <template #actions><el-button type="primary" icon="Plus" @click="router.push('/xiye-platform/merchant/add')">新增商户</el-button></template>
    </PlatformPageHeader>

    <section class="filter-card merchant-filter" aria-label="商户筛选">
      <el-input v-model="query.merchantName" clearable prefix-icon="Search" placeholder="商户名称" @keyup.enter="handleQuery" />
      <el-select v-model="query.packageCode" clearable placeholder="套餐">
        <el-option v-for="item in packageOptions" :key="item.code" :label="item.name" :value="item.code" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="开通状态">
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button text :icon="showMoreFilters ? 'ArrowUp' : 'ArrowDown'" @click="showMoreFilters = !showMoreFilters">更多筛选</el-button>
      <div class="filter-actions"><el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></div>
      <template v-if="showMoreFilters">
        <el-input v-model="query.contactName" clearable placeholder="联系人" @keyup.enter="handleQuery" />
        <el-input v-model="query.contactPhone" clearable placeholder="手机号" @keyup.enter="handleQuery" />
        <el-input v-model="query.ownerUsername" clearable placeholder="老板账号" @keyup.enter="handleQuery" />
        <el-select v-model="query.expireStatus" clearable placeholder="到期状态">
          <el-option label="有效期充足" value="valid" /><el-option label="30天内到期" value="expiring" /><el-option label="已到期" value="expired" />
        </el-select>
        <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="创建开始" end-placeholder="创建结束" value-format="YYYY-MM-DD HH:mm:ss" />
      </template>
    </section>
    <div v-if="activeFilters.length" class="active-filters"><span>已选条件</span><el-tag v-for="item in activeFilters" :key="item" size="small" effect="plain">{{ item }}</el-tag></div>

    <section class="table-card">
      <div v-if="loadError" class="error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="getList">重试</el-button></div>
      <el-table v-loading="loading" :data="merchantList" class="clean-table" row-key="id">
        <el-table-column label="商户" min-width="240" :fixed="primaryFixed">
          <template #default="{ row }"><div class="entity-cell"><strong>{{ row.merchantName }}</strong><span>{{ row.tenantId }}</span></div></template>
        </el-table-column>
        <el-table-column label="套餐" min-width="130"><template #default="{ row }">{{ row.packageName || '未配置' }}</template></el-table-column>
        <el-table-column label="到期时间" min-width="150"><template #default="{ row }">{{ formatDate(row.expireTime) }}</template></el-table-column>
        <el-table-column label="开通状态" width="110" align="center"><template #default="{ row }"><PlatformStatusTag :status="statusLabel(row.status)" /></template></el-table-column>
        <el-table-column label="操作" width="180" :fixed="actionFixed" align="right" class-name="operation-column">
          <template #default="{ row }">
            <PlatformActionMenu primary-text="查看" :items="actionItems(row as PlatformMerchantVO)" @primary="router.push(`/xiye-platform/merchant/detail/${row.id}`)" @command="(command) => handleAction(command, row as PlatformMerchantVO)" />
          </template>
        </el-table-column>
        <template #empty><PlatformEmptyState title="暂无商户" description="当前筛选条件下没有商户记录。" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>

    <el-drawer v-model="detailsVisible" title="商户补充信息" size="min(440px, 100vw)" append-to-body>
      <el-descriptions v-if="selected" :column="1" border>
        <el-descriptions-item label="商户">{{ selected.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ selected.contactName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ selected.contactPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="老板账号">{{ selected.ownerUsername || '-' }}</el-descriptions-item>
        <el-descriptions-item label="门店规模">{{ selected.usedStoreCount || 0 }} / {{ selected.storeLimit || 0 }}</el-descriptions-item>
        <el-descriptions-item label="员工规模">{{ selected.usedStaffCount || 0 }} / {{ selected.staffLimit || 0 }}</el-descriptions-item>
        <el-descriptions-item label="AI 剩余额度">{{ selected.aiRemainQuota || 0 }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(selected.createTime) }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup name="XiyePlatformMerchant" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { listMerchant, changeMerchantStatus } from '@/api/xiye/platform/merchant';
import type { PlatformMerchantQuery, PlatformMerchantVO } from '@/api/xiye/platform/merchant/types';
import PlatformActionMenu from '../components/PlatformActionMenu.vue';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';

import { useResponsiveTable } from '../../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const loading = ref(false);
const loadError = ref('');
const total = ref(0);
const merchantList = ref<PlatformMerchantVO[]>([]);
const dateRange = ref<[string, string] | []>([]);
const showMoreFilters = ref(false);
const detailsVisible = ref(false);
const selected = ref<PlatformMerchantVO>();
const packageOptions = [{ code: 'free', name: '免费版' }, { code: 'standard', name: '标准版' }, { code: 'professional', name: '专业版' }, { code: 'chain', name: '连锁版' }];
const statusOptions = [{ value: 'normal', label: '正常' }, { value: 'trial', label: '试用中' }, { value: 'disabled', label: '已停用' }, { value: 'expired', label: '已到期' }];
const query = reactive<PlatformMerchantQuery>({ pageNum: 1, pageSize: 10, merchantName: '', contactName: '', contactPhone: '', ownerUsername: '', packageCode: '', status: '', expireStatus: '', beginTime: '', endTime: '' });

const statusLabel = (status?: string) => statusOptions.find(item => item.value === status)?.label || '未知';
const formatDate = (value?: string) => value ? value.replace('T', ' ').slice(0, 16) : '-';
const activeFilters = computed(() => {
  const filters = [query.merchantName, query.contactName, query.contactPhone, query.ownerUsername, query.packageCode && packageOptions.find(item => item.code === query.packageCode)?.name, query.status && statusLabel(query.status), query.expireStatus, dateRange.value.length === 2 ? `${dateRange.value[0].slice(0, 10)} 至 ${dateRange.value[1].slice(0, 10)}` : ''];
  return filters.filter(Boolean) as string[];
});
const actionItems = (row: PlatformMerchantVO) => [
  { label: '补充信息', command: 'details' },
  { label: '编辑商户', command: 'edit' },
  { label: '开通/续费', command: 'open' },
  { label: '调整权益', command: 'benefit' },
  { label: row.status === 'disabled' ? '启用商户' : '停用商户', command: row.status === 'disabled' ? 'enable' : 'disable', divided: true }
];
const buildQuery = () => {
  const params: PlatformMerchantQuery = { ...query };
  if (dateRange.value?.length === 2) {
    params.beginTime = dateRange.value[0];
    params.endTime = dateRange.value[1];
  } else {
    params.beginTime = '';
    params.endTime = '';
  }
  return params;
};
const getList = async () => {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listMerchant(buildQuery());
    merchantList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '商户加载失败，请重试';
  } finally {
    loading.value = false;
  }
};
const handleQuery = () => {
  query.pageNum = 1;
  getList();
};
const resetQuery = () => {
  Object.assign(query, { pageNum: 1, pageSize: 10, merchantName: '', contactName: '', contactPhone: '', ownerUsername: '', packageCode: '', status: '', expireStatus: '' });
  dateRange.value = [];
  getList();
};
const changeStatus = async (row: PlatformMerchantVO, status: 'normal' | 'disabled') => {
  const action = status === 'disabled' ? '停用' : '启用';
  await ElMessageBox.confirm(`确认${action}商户「${row.merchantName}」吗？`, `${action}商户`, { type: status === 'disabled' ? 'warning' : 'info' });
  await changeMerchantStatus(row.id, { status });
  ElMessage.success(`商户已${action}`);
  getList();
};
const handleAction = (command: string, row: PlatformMerchantVO) => {
  if (command === 'details') {
    selected.value = row;
    detailsVisible.value = true;
    return;
  }
  if (command === 'edit') {
    router.push(`/xiye-platform/merchant/edit/${row.id}`);
    return;
  }
  if (command === 'open') {
    router.push(`/xiye-platform/merchant/open-plan/${row.id}`);
    return;
  }
  if (command === 'benefit') {
    router.push(`/xiye-platform/merchant/benefit/${row.id}`);
    return;
  }
  if (command === 'disable') changeStatus(row, 'disabled');
  if (command === 'enable') changeStatus(row, 'normal');
};
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.merchant-filter {
  :deep(.el-date-editor) {
    width: 260px;
  }
}

.filter-actions {
  display: flex;
  gap: 8px;
}

.active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 0 2px;
  color: #69707a;
  font-size: 12px;
}

.operation-column :deep(.cell) {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 640px) {
  .merchant-filter :deep(.el-date-editor) {
    width: 100%;
  }
}
</style>
