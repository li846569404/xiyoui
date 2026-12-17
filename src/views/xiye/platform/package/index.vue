<template>
  <div class="platform-page package-page">
    <PlatformPageHeader eyebrow="Plan Catalog" title="套餐与功能权益配置" description="维护西野序 SaaS 套餐目录，套餐数据保存到真实数据库。">
      <template #actions>
        <el-button @click="getList">刷新</el-button>
        <el-button type="primary" @click="router.push('/xiye-platform/package/edit/new')">新增套餐</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card refined-filter">
      <el-input v-model="query.packageName" clearable placeholder="套餐名称" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-input v-model="query.packageCode" clearable placeholder="套餐编码" @keyup.enter="handleQuery" />
      <el-select v-model="query.status" clearable placeholder="状态">
        <el-option label="正常" value="normal" />
        <el-option label="停用" value="disabled" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="package-grid">
      <article v-for="item in packageList" :key="item.packageId" class="plan-card" :class="{ disabled: item.status !== 'normal', featured: item.packageCode === 'professional' }">
        <div class="plan-head">
          <div>
            <span>{{ item.packageName }}</span>
            <strong>{{ Number(item.price) > 0 ? `¥${item.price}` : '免费' }}</strong>
            <p>{{ item.packageDesc || `${item.durationDays || 365} 天 / 商户` }}</p>
          </div>
          <PlatformStatusTag :status="statusLabel(item.status)" />
        </div>
        <div class="quota-grid">
          <span>门店 {{ formatLimit(item.storeLimit) }}</span>
          <span>员工 {{ formatLimit(item.staffLimit) }}</span>
          <span>AI {{ item.aiQuota || 0 }}</span>
          <span>打印 {{ formatLimit(item.labelPrintLimit) }}</span>
        </div>
        <div class="feature-list">
          <span v-for="feature in enabledFeatures(item.featureConfig).slice(0, 5)" :key="feature">{{ feature }}</span>
          <span v-if="!enabledFeatures(item.featureConfig).length">未配置功能权益</span>
        </div>
        <div class="plan-actions">
          <el-button type="primary" plain @click="router.push(`/xiye-platform/package/edit/${item.packageId}`)">编辑</el-button>
          <el-button :type="item.status === 'normal' ? 'warning' : 'success'" plain @click="changeStatus(item)">
            {{ item.status === 'normal' ? '停用' : '启用' }}
          </el-button>
          <el-button type="danger" plain @click="removePackage(item)">删除</el-button>
        </div>
      </article>
      <PlatformEmptyState v-if="!loading && !packageList.length" class="full-empty" title="暂无套餐" description="请先新增套餐，或执行 docs/sql/xiyo_platform_ops_schema.sql 中的默认套餐初始化 SQL。" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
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

const router = useRouter();
const loading = ref(false);
const total = ref(0);
const packageList = ref<PlatformPackageVO[]>([]);
const query = reactive<PlatformPackageQuery>({
  pageNum: 1,
  pageSize: 10,
  packageName: '',
  packageCode: '',
  status: ''
});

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
  query.packageName = '';
  query.packageCode = '';
  query.status = '';
  handleQuery();
};

const statusLabel = (status?: string) => (status === 'disabled' ? '已停用' : '正常');
const formatLimit = (value?: number) => (value === -1 ? '不限' : value || 0);
const enabledFeatures = (config?: string) => {
  if (!config) return [];
  try {
    const parsed = JSON.parse(config) as Record<string, boolean>;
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

.refined-filter {
  grid-template-columns: minmax(220px, 1fr) 180px 160px auto auto;
}

.package-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 18px;
  min-height: 180px;
}

.full-empty {
  grid-column: 1 / -1;
}

.plan-card {
  display: grid;
  gap: 18px;
  padding: 22px;
  background: #fff;
  border: 1px solid rgb(226 232 240 / 86%);
  border-radius: 30px;
  box-shadow: 0 18px 44px rgb(15 23 42 / 7%);

  &.featured {
    border-color: #84caff;
    box-shadow: 0 22px 52px rgb(21 112 239 / 14%);
  }

  &.disabled {
    opacity: 0.72;
  }
}

.plan-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  span,
  p {
    color: #667085;
  }

  strong {
    display: block;
    margin-top: 8px;
    color: #101828;
    font-size: 34px;
  }

  p {
    margin: 6px 0 0;
  }
}

.quota-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;

  span {
    padding: 12px;
    color: #344054;
    background: #f8fafc;
    border-radius: 16px;
  }
}

.feature-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  span {
    padding: 7px 10px;
    color: #027a48;
    background: #ecfdf3;
    border-radius: 999px;
  }
}

.plan-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 760px) {
  .refined-filter {
    grid-template-columns: 1fr;
  }
}
</style>
