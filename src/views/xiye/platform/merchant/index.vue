<template>
  <div class="platform-page merchant-page">
    <PlatformPageHeader eyebrow="Merchant Ops" title="商户列表与开通状态" description="统一查看商户套餐、到期、额度、老板账号和默认门店，快速进入编辑与状态管理。">
      <template #actions>
        <el-button type="primary" @click="router.push('/xiye-platform/merchant/add')">新增商户</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card refined-filter">
      <el-input v-model="query.merchantName" clearable placeholder="商户名称">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-input v-model="query.contactName" clearable placeholder="联系人" />
      <el-input v-model="query.contactPhone" clearable placeholder="手机号" />
      <el-input v-model="query.ownerUsername" clearable placeholder="老板账号" />
      <el-select v-model="query.packageCode" clearable placeholder="套餐">
        <el-option v-for="item in packageOptions" :key="item.code" :label="item.name" :value="item.code" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="开通状态">
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="query.expireStatus" clearable placeholder="到期状态">
        <el-option label="有效期充足" value="valid" />
        <el-option label="30天内到期" value="expiring" />
        <el-option label="已到期" value="expired" />
      </el-select>
      <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="创建开始" end-placeholder="创建结束" value-format="YYYY-MM-DD HH:mm:ss" />
      <div class="filter-actions">
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </div>
    </section>

    <section class="table-card desktop-table">
      <el-table v-loading="loading" :data="merchantList" class="clean-table" row-key="id">
        <el-table-column label="商户" min-width="320">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.merchantName }}</strong>
              <span>{{ row.contactName || '-' }} · {{ row.contactPhone || '-' }}</span>
              <span>{{ row.tenantId }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="老板账号" min-width="150" prop="ownerUsername" />
        <el-table-column label="套餐" min-width="170">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.packageName || '-' }}</strong>
              <span>{{ formatDate(row.expireTime) }} 到期</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }"><PlatformStatusTag :status="statusLabel(row.status)" /></template>
        </el-table-column>
        <el-table-column label="额度 / 规模" min-width="260">
          <template #default="{ row }">
            <div class="quota-line">
              <span>门店 {{ row.usedStoreCount || 0 }} / {{ row.storeLimit || 0 }}</span>
              <span>员工 {{ row.usedStaffCount || 0 }} / {{ row.staffLimit || 0 }}</span>
              <span :class="{ warning: (row.aiRemainQuota || 0) < 100 }">AI {{ row.aiRemainQuota || 0 }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="right" class-name="operation-column">
          <template #default="{ row }">
            <PlatformActionMenu
              primary-text="查看"
              :items="actionItems(row)"
              @primary="router.push(`/xiye-platform/merchant/detail/${row.id}`)"
              @command="(command) => handleAction(command, row)"
            />
          </template>
        </el-table-column>
      </el-table>
      <PlatformEmptyState v-if="!loading && !merchantList.length" title="暂无商户" description="当前筛选条件下没有商户记录。" />
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>

    <section v-loading="loading" class="mobile-card-list">
      <article v-for="item in merchantList" :key="item.id" class="mobile-merchant-card">
        <div class="mobile-card-head">
          <div>
            <strong>{{ item.merchantName }}</strong>
            <span>{{ item.contactName }} · {{ item.contactPhone }}</span>
          </div>
          <PlatformStatusTag :status="statusLabel(item.status)" />
        </div>
        <div class="mobile-quota">
          <span>{{ item.packageName || '-' }}</span>
          <span>AI {{ item.aiRemainQuota || 0 }}</span>
          <span>{{ formatDate(item.expireTime) }}</span>
        </div>
        <PlatformActionMenu primary-text="查看" :items="actionItems(item)" @primary="router.push(`/xiye-platform/merchant/detail/${item.id}`)" @command="(command) => handleAction(command, item)" />
      </article>
      <PlatformEmptyState v-if="!loading && !merchantList.length" title="暂无商户" description="当前筛选条件下没有商户记录。" />
    </section>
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

const router = useRouter();
const loading = ref(false);
const total = ref(0);
const merchantList = ref<PlatformMerchantVO[]>([]);
const dateRange = ref<[string, string] | []>([]);

const packageOptions = [
  { code: 'free', name: '免费版' },
  { code: 'standard', name: '标准版' },
  { code: 'professional', name: '专业版' },
  { code: 'chain', name: '连锁版' }
];
const statusOptions = [
  { value: 'normal', label: '正常' },
  { value: 'trial', label: '试用中' },
  { value: 'disabled', label: '已停用' },
  { value: 'expired', label: '已到期' }
];

const query = reactive<PlatformMerchantQuery>({
  pageNum: 1,
  pageSize: 10,
  merchantName: '',
  contactName: '',
  contactPhone: '',
  ownerUsername: '',
  packageCode: '',
  status: '',
  expireStatus: '',
  beginTime: '',
  endTime: ''
});

const statusLabel = (status?: string) => {
  const match = statusOptions.find((item) => item.value === status);
  return match?.label || '未知';
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 16);
};

const actionItems = (row: PlatformMerchantVO) => [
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
  try {
    const res = await listMerchant(buildQuery());
    merchantList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  query.pageNum = 1;
  getList();
};

const resetQuery = () => {
  query.pageNum = 1;
  query.pageSize = 10;
  query.merchantName = '';
  query.contactName = '';
  query.contactPhone = '';
  query.ownerUsername = '';
  query.packageCode = '';
  query.status = '';
  query.expireStatus = '';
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
  if (command === 'edit') {
    router.push(`/xiye-platform/merchant/edit/${row.id}`);
    return;
  }
  if (command === 'disable') {
    changeStatus(row, 'disabled');
    return;
  }
  if (command === 'enable') {
    changeStatus(row, 'normal');
    return;
  }
  ElMessage.info('该功能后续接入真实流程');
};

onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: repeat(4, minmax(160px, 1fr));

  :deep(.el-date-editor) {
    width: 100%;
  }
}

.filter-actions {
  display: flex;
  gap: 10px;
}

.desktop-table {
  overflow-x: auto;

  :deep(.el-table) {
    min-width: 1320px;
  }

  :deep(.el-table__fixed-right),
  :deep(.el-table__fixed-right-patch) {
    right: 0 !important;
    background: #fff;
  }

  :deep(.el-table__fixed-right::before) {
    position: absolute;
    top: 0;
    left: -14px;
    width: 14px;
    height: 100%;
    content: '';
    background: linear-gradient(90deg, rgb(15 23 42 / 0%), rgb(15 23 42 / 6%));
    pointer-events: none;
  }

  :deep(.operation-column .cell) {
    display: flex;
    justify-content: flex-end;
  }
}

.quota-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  span {
    padding: 6px 10px;
    color: #344054;
    background: #f8fafc;
    border-radius: 999px;

    &.warning {
      color: #b54708;
      background: #fffaeb;
    }
  }
}

.mobile-merchant-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 24px;
  box-shadow: 0 14px 34px rgb(15 23 42 / 7%);
}

.mobile-card-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #667085;
  }
}

.mobile-quota {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  span {
    padding: 10px;
    color: #344054;
    text-align: center;
    background: #f8fafc;
    border-radius: 14px;
  }
}

@media (max-width: 1200px) {
  .refined-filter {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1366px) {
  .table-card.desktop-table {
    display: none;
  }

  .mobile-card-list {
    display: grid;
    gap: 12px;
  }
}

@media (max-width: 640px) {
  .refined-filter {
    grid-template-columns: 1fr;
  }

  .mobile-merchant-card {
    padding: 16px;
    border-radius: 22px;
  }

  .mobile-card-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .mobile-quota {
    grid-template-columns: 1fr;
  }
}
</style>
