<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Benefit Center" title="商户权益与套餐能力" description="查看并调整真实商户套餐、额度和功能权益。" />

    <section class="filter-card refined-filter">
      <el-input v-model="query.merchantName" clearable placeholder="商户名称" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-input v-model="query.packageCode" clearable placeholder="套餐编码" @keyup.enter="handleQuery" />
      <el-select v-model="query.expireStatus" clearable placeholder="到期状态">
        <el-option label="正常" value="valid" />
        <el-option label="30天内到期" value="expiring" />
        <el-option label="已到期" value="expired" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="权益状态">
        <el-option label="正常" value="normal" />
        <el-option label="试用" value="trial" />
        <el-option label="停用" value="disabled" />
        <el-option label="到期" value="expired" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="benefit-grid">
      <article v-for="item in rows" :key="item.tenantId" class="merchant-benefit-card">
        <div class="card-head">
          <div>
            <strong>{{ item.merchantName }}</strong>
            <span>{{ item.packageName || '未配置套餐' }} · {{ item.expireTime || '-' }} 到期</span>
          </div>
          <PlatformStatusTag :status="statusLabel(item.status)" />
        </div>
        <div class="quota-grid">
          <span>门店 {{ item.usedStoreCount }} / {{ formatLimit(item.storeLimit) }}</span>
          <span>员工 {{ item.usedStaffCount }} / {{ formatLimit(item.staffLimit) }}</span>
          <span :class="{ warning: item.aiRemainQuota < 100 }">AI {{ item.aiRemainQuota }} / {{ item.aiTotalQuota }}</span>
        </div>
        <div class="feature-list">
          <span v-for="feature in enabledFeatures(item.featureConfig).slice(0, 5)" :key="feature">{{ feature }}</span>
        </div>
        <div class="actions">
          <el-button type="primary" @click="openEdit(item)">调整权益</el-button>
          <el-button @click="router.push(`/xiye-platform/merchant/detail/${item.tenantId}`)">查看商户</el-button>
        </div>
      </article>
      <PlatformEmptyState v-if="!loading && !rows.length" title="暂无权益数据" description="新增商户后会初始化 xiyo_tenant_entitlement。" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />

    <el-dialog v-model="dialogVisible" title="调整商户权益" width="920px" append-to-body class="benefit-dialog">
      <section v-if="current" class="compare-grid">
        <article class="compare-card">
          <h3>当前权益</h3>
          <p>{{ current.merchantName }} · {{ current.packageName }}</p>
          <span>门店 {{ current.usedStoreCount }} / {{ formatLimit(current.storeLimit) }}</span>
          <span>员工 {{ current.usedStaffCount }} / {{ formatLimit(current.staffLimit) }}</span>
          <span>AI {{ current.aiRemainQuota }} / {{ current.aiTotalQuota }}</span>
        </article>
        <article class="compare-card after">
          <h3>调整后</h3>
          <p>{{ form.packageName || '未命名套餐' }}</p>
          <span :class="{ changed: form.storeLimit !== current.storeLimit }">门店 {{ form.storeLimit }}</span>
          <span :class="{ changed: form.staffLimit !== current.staffLimit }">员工 {{ form.staffLimit }}</span>
          <span :class="{ changed: form.aiTotalQuota !== current.aiTotalQuota }">AI {{ form.aiTotalQuota }}</span>
        </article>
      </section>
      <el-form label-position="top" class="edit-form">
        <section class="grid">
          <el-form-item label="套餐编码"><el-input v-model="form.packageCode" /></el-form-item>
          <el-form-item label="套餐名称"><el-input v-model="form.packageName" /></el-form-item>
          <el-form-item label="到期时间"><el-date-picker v-model="form.expireTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="wide-input" /></el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.status" class="wide-input">
              <el-option label="正常" value="normal" />
              <el-option label="试用" value="trial" />
              <el-option label="停用" value="disabled" />
              <el-option label="到期" value="expired" />
            </el-select>
          </el-form-item>
          <el-form-item label="门店上限"><el-input-number v-model="form.storeLimit" :min="current?.usedStoreCount || 0" /></el-form-item>
          <el-form-item label="员工上限"><el-input-number v-model="form.staffLimit" :min="current?.usedStaffCount || 0" /></el-form-item>
          <el-form-item label="商品上限"><el-input-number v-model="form.goodsLimit" :min="-1" /></el-form-item>
          <el-form-item label="AI 总额度"><el-input-number v-model="form.aiTotalQuota" :min="current?.aiUsedQuota || 0" /></el-form-item>
          <el-form-item label="标签打印额度"><el-input-number v-model="form.labelPrintLimit" :min="-1" /></el-form-item>
        </section>
        <section class="switch-grid">
          <article v-for="(label, key) in featureLabels" :key="key" class="switch-card">
            <span>{{ label }}</span>
            <el-switch v-model="features[key]" />
          </article>
        </section>
        <el-form-item label="调整原因">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请填写调整原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitEdit">保存调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="XiyePlatformBenefit" lang="ts">
import { ElMessage } from 'element-plus';
import { listEntitlement, updateEntitlement } from '@/api/xiye/platform/entitlement';
import type { PlatformEntitlementForm, PlatformEntitlementQuery, PlatformEntitlementVO } from '@/api/xiye/platform/entitlement/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { featureLabels } from '../utils';

const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const total = ref(0);
const rows = ref<PlatformEntitlementVO[]>([]);
const dialogVisible = ref(false);
const current = ref<PlatformEntitlementVO>();
const query = reactive<PlatformEntitlementQuery>({ pageNum: 1, pageSize: 10, merchantName: '', packageCode: '', status: '', expireStatus: '' });
const features = reactive<Record<string, boolean>>({});
const form = reactive<PlatformEntitlementForm>({
  packageCode: '',
  packageName: '',
  expireTime: '',
  storeLimit: 0,
  staffLimit: 0,
  goodsLimit: -1,
  aiTotalQuota: 0,
  labelPrintLimit: -1,
  featureConfig: '',
  status: 'normal',
  remark: ''
});

const getList = async () => {
  loading.value = true;
  try {
    const res = await listEntitlement(query);
    rows.value = res.data?.rows || [];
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
  query.merchantName = '';
  query.packageCode = '';
  query.status = '';
  query.expireStatus = '';
  handleQuery();
};
const formatLimit = (value?: number) => (value === -1 ? '不限' : value || 0);
const statusLabel = (status?: string) => ({ normal: '正常', trial: '试用中', disabled: '已停用', expired: '已到期' })[status || 'normal'] || '正常';
const enabledFeatures = (config?: string) => {
  try {
    const parsed = JSON.parse(config || '{}') as Record<string, boolean>;
    return Object.entries(parsed).filter(([, enabled]) => enabled).map(([key]) => featureLabels[key] || key);
  } catch {
    return [];
  }
};
const parseFeatures = (config?: string) => {
  Object.keys(featureLabels).forEach((key) => (features[key] = false));
  try {
    Object.assign(features, JSON.parse(config || '{}'));
  } catch {
    // ignore invalid legacy config
  }
};
const openEdit = (item: PlatformEntitlementVO) => {
  current.value = item;
  Object.assign(form, {
    packageCode: item.packageCode,
    packageName: item.packageName,
    expireTime: item.expireTime,
    storeLimit: item.storeLimit,
    staffLimit: item.staffLimit,
    goodsLimit: item.goodsLimit,
    aiTotalQuota: item.aiTotalQuota,
    labelPrintLimit: item.labelPrintLimit,
    featureConfig: item.featureConfig,
    status: item.status,
    remark: ''
  });
  parseFeatures(item.featureConfig);
  dialogVisible.value = true;
};
const submitEdit = async () => {
  if (!current.value) return;
  if (!form.remark) {
    ElMessage.warning('请填写调整原因');
    return;
  }
  saving.value = true;
  try {
    form.featureConfig = JSON.stringify(features);
    await updateEntitlement(current.value.tenantId, form);
    ElMessage.success('权益已调整');
    dialogVisible.value = false;
    getList();
  } finally {
    saving.value = false;
  }
};

onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: minmax(220px, 1fr) 180px 180px 160px auto auto;
}

.benefit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 18px;
}

.merchant-benefit-card,
.compare-card {
  display: grid;
  gap: 16px;
  padding: 22px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 30px;
  box-shadow: 0 18px 44px rgb(15 23 42 / 7%);
}

.card-head,
.compare-grid {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.card-head strong,
.card-head span,
.compare-card span {
  display: block;
}

.card-head span,
.compare-card p {
  margin-top: 6px;
  color: #667085;
}

.quota-grid,
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.quota-grid span {
  padding: 12px;
  color: #344054;
  text-align: center;
  background: #f8fafc;
  border-radius: 16px;

  &.warning {
    color: #b54708;
    background: #fffaeb;
  }
}

.feature-list,
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.feature-list span {
  padding: 6px 10px;
  color: #027a48;
  background: #ecfdf3;
  border-radius: 999px;
}

.compare-card {
  flex: 1;

  &.after {
    background: linear-gradient(145deg, #fff 0%, #f5fbff 100%);
  }

  .changed {
    color: #1570ef;
    font-weight: 700;
  }
}

.edit-form {
  margin-top: 18px;
}

.switch-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}

.switch-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  background: #fff;
  border: 1px solid #edf2f7;
  border-radius: 18px;
}

.wide-input {
  width: 100%;
}

@media (max-width: 900px) {
  .refined-filter,
  .quota-grid,
  .grid,
  .switch-grid,
  .compare-grid {
    grid-template-columns: 1fr;
    flex-direction: column;
  }
}
</style>
