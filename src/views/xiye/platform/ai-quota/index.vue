<template>
  <div class="platform-page ai-quota-page">
    <PlatformPageHeader eyebrow="AI Quota" title="商户 AI 使用账户" description="查看所有商户真实 AI 额度余额、消耗进度和低额风险。">
      <template #actions>
        <el-button @click="getList">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card refined-filter">
      <el-input v-model="query.merchantName" clearable placeholder="商户名称" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-input v-model="query.packageCode" clearable placeholder="套餐编码" @keyup.enter="handleQuery" />
      <el-select v-model="query.quotaLevel" clearable placeholder="剩余额度">
        <el-option label="低于 100" value="low" />
        <el-option label="已用尽" value="empty" />
        <el-option label="高于 1000" value="high" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="quota-grid">
      <article v-for="item in rows" :key="item.tenantId" class="quota-card" :class="quotaState(item).className">
        <div class="quota-head">
          <div>
            <strong>{{ item.merchantName }}</strong>
            <span>{{ item.packageName || '未配置套餐' }} · 今日使用 {{ item.todayUsedQuota || 0 }} · 本月 {{ item.monthUsedQuota || 0 }}</span>
          </div>
          <PlatformStatusTag :status="quotaState(item).label" />
        </div>
        <div class="quota-number">
          <strong>{{ item.aiRemainQuota }}</strong>
          <span>/ {{ item.aiTotalQuota }} 次</span>
        </div>
        <el-progress :percentage="usedPercent(item)" :stroke-width="12" :color="quotaState(item).color" />
        <div class="quota-actions">
          <el-button @click="openDialog(item, 'grant')">赠送额度</el-button>
          <el-button @click="openDialog(item, 'deduct')">扣减额度</el-button>
          <el-button type="primary" plain @click="router.push(`/xiye-platform/ai-quota/record/${item.tenantId}`)">查看记录</el-button>
        </div>
      </article>
      <PlatformEmptyState v-if="!loading && !rows.length" title="暂无 AI 额度账户" description="新增商户后会初始化权益和 AI 额度。" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />

    <el-dialog v-model="dialogVisible" :title="`${mode === 'grant' ? '赠送' : '扣减'} AI 额度`" width="520px" append-to-body>
      <div class="quota-dialog-head">
        <strong>{{ selected?.merchantName }}</strong>
        <span>当前剩余 {{ selected?.aiRemainQuota }} / {{ selected?.aiTotalQuota }} 次，提交后写入真实额度流水。</span>
      </div>
      <el-form label-position="top">
        <el-form-item label="调整数量">
          <el-input-number v-model="adjustForm.amount" :min="1" :step="10" controls-position="right" class="wide-input" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="adjustForm.remark" type="textarea" :rows="3" placeholder="填写调整原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitAdjust">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="XiyePlatformAiQuota" lang="ts">
import { ElMessage } from 'element-plus';
import { deductAiQuota, grantAiQuota, listAiQuota } from '@/api/xiye/platform/ai-quota';
import type { PlatformAiQuotaQuery, PlatformAiQuotaVO } from '@/api/xiye/platform/ai-quota/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';

const router = useRouter();
const loading = ref(false);
const submitting = ref(false);
const total = ref(0);
const rows = ref<PlatformAiQuotaVO[]>([]);
const dialogVisible = ref(false);
const selected = ref<PlatformAiQuotaVO>();
const mode = ref<'grant' | 'deduct'>('grant');
const query = reactive<PlatformAiQuotaQuery>({ pageNum: 1, pageSize: 12, merchantName: '', packageCode: '', quotaLevel: '' });
const adjustForm = reactive({ amount: 100, remark: '' });

const getList = async () => {
  loading.value = true;
  try {
    const res = await listAiQuota(query);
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
  query.quotaLevel = '';
  handleQuery();
};
const usedPercent = (item: PlatformAiQuotaVO) => (item.aiTotalQuota ? Math.min(100, Math.round((item.aiUsedQuota / item.aiTotalQuota) * 100)) : 0);
const quotaState = (item: PlatformAiQuotaVO) => {
  const total = item.aiTotalQuota || 0;
  const rate = total ? item.aiRemainQuota / total : 0;
  if (item.aiRemainQuota <= 0) return { label: '额度已用尽', className: 'empty', color: '#f04438' };
  if (item.aiRemainQuota < 100) return { label: 'AI额度不足', className: 'low', color: '#f04438' };
  if (rate <= 0.2) return { label: '即将不足', className: 'warning', color: '#f79009' };
  return { label: '正常', className: 'normal', color: '#1570ef' };
};
const openDialog = (item: PlatformAiQuotaVO, nextMode: 'grant' | 'deduct') => {
  selected.value = item;
  mode.value = nextMode;
  adjustForm.amount = 100;
  adjustForm.remark = '';
  dialogVisible.value = true;
};
const submitAdjust = async () => {
  if (!selected.value) return;
  submitting.value = true;
  try {
    if (mode.value === 'grant') {
      await grantAiQuota(selected.value.tenantId, adjustForm);
    } else {
      await deductAiQuota(selected.value.tenantId, adjustForm);
    }
    ElMessage.success('AI额度已调整');
    dialogVisible.value = false;
    getList();
  } finally {
    submitting.value = false;
  }
};

onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: minmax(260px, 1fr) 180px 180px auto auto;
}

.quota-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 18px;
}

.quota-card {
  display: grid;
  gap: 18px;
  padding: 22px;
  background: #fff;
  border: 1px solid rgb(226 232 240 / 86%);
  border-radius: 30px;
  box-shadow: 0 18px 44px rgb(15 23 42 / 7%);

  &.warning {
    background: linear-gradient(145deg, #fff 0%, #fffaf0 100%);
    border-color: #fedf89;
  }

  &.low,
  &.empty {
    background: linear-gradient(145deg, #fff 0%, #fff8f7 100%);
    border-color: #fecdca;
    box-shadow: 0 18px 44px rgb(217 45 32 / 8%);
  }
}

.quota-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #667085;
  }
}

.quota-number {
  display: flex;
  align-items: end;
  gap: 8px;

  strong {
    color: #101828;
    font-size: 36px;
    line-height: 1;
  }

  span {
    color: #667085;
  }
}

.quota-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quota-dialog-head {
  display: grid;
  gap: 6px;
  padding: 16px;
  margin-bottom: 16px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 18px;

  span {
    color: #667085;
  }
}

.wide-input {
  width: 100%;
}

@media (max-width: 760px) {
  .refined-filter,
  .quota-grid {
    grid-template-columns: 1fr;
  }
}
</style>
