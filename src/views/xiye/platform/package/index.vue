<template>
  <div class="platform-page package-page">
    <PlatformPageHeader title="套餐管理" description="维护套餐价格、使用额度和功能权益">
      <template #actions><el-button icon="Refresh" @click="getList">刷新</el-button><el-button type="primary" icon="Plus" @click="router.push('/xiye-platform/package/edit/new')">新增套餐</el-button></template>
    </PlatformPageHeader>
    <section class="filter-card">
      <el-input v-model="query.packageName" clearable prefix-icon="Search" placeholder="套餐名称" @keyup.enter="handleQuery" />
      <el-input v-model="query.packageCode" clearable placeholder="套餐编码" @keyup.enter="handleQuery" />
      <el-select v-model="query.status" clearable placeholder="状态"><el-option label="正常" value="normal" /><el-option label="停用" value="disabled" /></el-select>
      <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </section>
    <section class="table-card">
      <el-table v-loading="loading" :data="packageList" class="clean-table" row-key="packageId">
        <el-table-column label="套餐" min-width="190" :fixed="primaryFixed"><template #default="{ row }"><div class="entity-cell"><strong>{{ row.packageName }}</strong><span>{{ row.packageCode }}</span></div></template></el-table-column>
        <el-table-column label="价格" align="right" width="110"><template #default="{ row }">{{ Number(row.price) > 0 ? `¥${row.price}` : '免费' }}</template></el-table-column>
        <el-table-column label="有效期" align="right" width="100"><template #default="{ row }">{{ row.durationDays || 365 }} 天</template></el-table-column>
        <el-table-column label="门店上限" align="right" width="100"><template #default="{ row }">{{ formatLimit(row.storeLimit) }}</template></el-table-column>
        <el-table-column label="员工上限" align="right" width="100"><template #default="{ row }">{{ formatLimit(row.staffLimit) }}</template></el-table-column>
        <el-table-column label="AI 额度" prop="aiQuota" align="right" width="100" />
        <el-table-column label="打印额度" align="right" width="100"><template #default="{ row }">{{ formatLimit(row.labelPrintLimit) }}</template></el-table-column>
        <el-table-column label="功能权益" min-width="240" show-overflow-tooltip><template #default="{ row }">{{ enabledFeatures(row.featureConfig).join('、') || '未配置' }}</template></el-table-column>
        <el-table-column label="状态" width="90" align="center"><template #default="{ row }"><PlatformStatusTag :status="statusLabel(row.status)" /></template></el-table-column>
        <el-table-column label="操作" width="170" :fixed="actionFixed" align="right"><template #default="{ row }"><div class="actions"><el-button link type="primary" @click="router.push(`/xiye-platform/package/edit/${row.packageId}`)">编辑</el-button><el-button link :type="row.status === 'normal' ? 'warning' : 'success'" @click="changeStatus(row as PlatformPackageVO)">{{ row.status === 'normal' ? '停用' : '启用' }}</el-button><el-button link type="danger" @click="removePackage(row as PlatformPackageVO)">删除</el-button></div></template></el-table-column>
        <template #empty><PlatformEmptyState title="暂无套餐" description="请先新增套餐，设置门店数量与 AI 使用额度。" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>
  </div>
</template>

<script setup name="XiyePlatformPackage" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { changePackageStatus, delPackage, listPackage } from '@/api/xiye/platform/package';
import type { PlatformPackageQuery, PlatformPackageVO } from '@/api/xiye/platform/package/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { featureLabels } from '../utils';

import { useResponsiveTable } from '../../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const loading = ref(false);
const total = ref(0);
const packageList = ref<PlatformPackageVO[]>([]);
const query = reactive<PlatformPackageQuery>({ pageNum: 1, pageSize: 10, packageName: '', packageCode: '', status: '' });
const getList = async () => {
  loading.value = true;
  try {
    const res = await listPackage(query);
    packageList.value = res.data?.rows || [];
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
  Object.assign(query, { packageName: '', packageCode: '', status: '' });
  handleQuery();
};
const statusLabel = (status?: string) => status === 'disabled' ? '已停用' : '正常';
const formatLimit = (value?: number) => value === -1 ? '不限' : value || 0;
const enabledFeatures = (config?: string) => {
  try {
    const parsed = JSON.parse(config || '{}') as Record<string, boolean>;
    return Object.entries(parsed).filter(([, enabled]) => enabled).map(([key]) => featureLabels[key] || key);
  } catch {
    return [];
  }
};
const changeStatus = async (item: PlatformPackageVO) => {
  const nextStatus = item.status === 'normal' ? 'disabled' : 'normal';
  await ElMessageBox.confirm(`确认${nextStatus === 'normal' ? '启用' : '停用'}套餐「${item.packageName}」吗？`, '套餐状态');
  await changePackageStatus(item.packageId, nextStatus);
  ElMessage.success('套餐状态已更新');
  getList();
};
const removePackage = async (item: PlatformPackageVO) => {
  await ElMessageBox.confirm(`确认删除套餐「${item.packageName}」吗？已被商户使用的套餐会被后端拦截。`, '删除套餐', { type: 'warning' });
  await delPackage(item.packageId);
  ElMessage.success('套餐已删除');
  getList();
};
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.actions { justify-content: flex-end; }
</style>
