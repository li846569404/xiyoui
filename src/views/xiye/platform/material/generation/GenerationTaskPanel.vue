<template>
  <div class="task-panel">
    <section class="task-toolbar">
      <div class="task-filter">
        <el-select v-model="kindFilter" clearable placeholder="全部类型" style="width: 130px" @change="loadBatches(true)">
          <el-option label="姿势" value="pose" />
          <el-option label="服装" value="outfit" />
          <el-option label="妆造" value="styling" />
        </el-select>
        <el-select v-model="statusFilter" clearable placeholder="全部状态" style="width: 130px" @change="loadBatches(true)">
          <el-option label="草稿" value="DRAFT" />
          <el-option label="排队中" value="QUEUED" />
          <el-option label="生成中" value="RUNNING" />
          <el-option label="已暂停" value="PAUSED" />
          <el-option label="已完成" value="COMPLETED" />
          <el-option label="失败" value="FAILED" />
          <el-option label="已取消" value="CANCELLED" />
        </el-select>
        <el-button icon="Refresh" :loading="loading" @click="loadBatches(false)">刷新</el-button>
      </div>
      <span class="muted">任务列表展示生成批次；进入详情查看条目进度、失败原因与人工重试。</span>
    </section>

    <el-alert v-if="loadError" type="error" :closable="false" show-icon :title="loadError" class="task-alert">
      <el-button size="small" @click="loadBatches(false)">重试</el-button>
    </el-alert>

    <el-table v-loading="loading" :data="rows" row-key="batchId" class="compact-table" @row-click="openBatch">
      <el-table-column label="批次" min-width="260">
        <template #default="{ row }">
          <div class="batch-name">
            <strong>{{ row.name }}</strong>
            <small>{{ kindLabel(row.libraryKind) }} · {{ row.provider || '未配置' }} · {{ row.imageModel || '—' }}</small>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" size="small">{{ label(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="进度" width="190">
        <template #default="{ row }">
          <div class="count-row">
            <span>待 {{ row.pendingCount || 0 }}</span>
            <span>跑 {{ row.runningCount || 0 }}</span>
            <span>成 {{ row.succeededCount || 0 }}</span>
            <span>败 {{ row.failedCount || 0 }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="费用" width="170">
        <template #default="{ row }">
          <div class="cost-cell">
            <strong>{{ money(row.costActual, row.currency || 'CNY') }}</strong>
            <small>预估 {{ money(row.costEstimate, row.currency || 'CNY') }} / 预算 {{ money(row.budgetLimit, row.currency || 'CNY') }}</small>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="创建" width="156">
        <template #default="{ row }">{{ row.createTime || '—' }}</template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click.stop="openBatch(row)">详情</el-button>
          <el-button v-if="canGenerate && row.status === 'DRAFT'" link type="primary" @click.stop="openBatch(row)">启动</el-button>
          <el-button v-if="canGenerate && ['RUNNING', 'QUEUED'].includes(row.status)" link @click.stop="doPause(row)">暂停</el-button>
          <el-button v-if="canGenerate && row.status === 'PAUSED'" link type="success" @click.stop="openBatch(row)">恢复</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="!loading && !rows.length" class="empty-state">
      <strong>暂无生成任务</strong>
      <span>在「生成计划」里编排原创候选，创建批次后在这里查看执行进度。</span>
    </div>
    <div v-if="total > pageSize" class="pagination-wrap">
      <el-pagination
        v-model:current-page="pageNum"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        background
        @current-change="loadBatches(false)"
      />
    </div>

    <el-drawer v-model="detailVisible" size="980px" destroy-on-close>
      <template #header>
        <div class="detail-head">
          <div>
            <span class="eyebrow">{{ activeBatch?.libraryKind === 'styling' ? 'AI 妆造样图' : (activeBatch?.libraryKind === 'pose' ? 'AI 原创姿势' : 'AI 原创服装') }}</span>
            <strong>{{ activeBatch?.name || '生成任务' }}</strong>
          </div>
          <el-tag :type="statusType(activeBatch?.status)" size="small">{{ label(activeBatch?.status) }}</el-tag>
        </div>
      </template>
      <div v-loading="detailLoading" class="detail-content">
        <div v-if="activeBatch" class="batch-overview">
          <div><span>当前状态</span><strong>{{ label(activeBatch.status) }}</strong></div>
          <div><span>计划条数</span><strong>{{ activeBatch.plannedCount || 0 }}</strong></div>
          <div><span>已完成</span><strong>{{ activeBatch.succeededCount || 0 }} / {{ activeBatch.plannedCount || 0 }}</strong></div>
          <div><span>实际费用</span><strong>{{ money(activeBatch.costActual, activeBatch.currency || 'CNY') }}</strong></div>
          <div><span>预计 / 预算</span><strong>{{ money(activeBatch.costEstimate, activeBatch.currency || 'CNY') }} / {{ money(activeBatch.budgetLimit, activeBatch.currency || 'CNY') }}</strong></div>
        </div>
        <el-alert
          v-if="activeBatch?.errorMessage"
          type="warning"
          :closable="false"
          show-icon
          :title="activeBatch.errorMessage"
          class="mb-12"
        />
        <el-alert v-for="blocker in activeDetail?.blockers || []" :key="blocker" type="warning" :closable="false" show-icon :title="blocker" class="mb-12" />

        <div class="detail-actions">
          <el-button v-if="canGenerate && activeBatch?.status === 'DRAFT'" type="primary" :loading="acting" @click="doStart">启动批次</el-button>
          <el-button v-if="canGenerate && ['RUNNING', 'QUEUED'].includes(activeBatch?.status)" :loading="acting" @click="doPause(activeBatch)">暂停</el-button>
          <el-button v-if="canGenerate && activeBatch?.status === 'PAUSED'" type="success" :loading="acting" @click="doResume">恢复</el-button>
          <el-button v-if="canGenerate && ['DRAFT', 'QUEUED', 'RUNNING', 'PAUSED'].includes(activeBatch?.status)" type="danger" plain :loading="acting" @click="doCancel">取消批次</el-button>
          <el-button
            v-if="canGenerate && activeBatch && activeBatch.libraryKind !== 'styling' && activeBatch.sampleOnly === '1' && ['COMPLETED', 'FAILED'].includes(activeBatch.status) && activeBatch.succeededCount"
            :loading="acting"
            @click="doContinue"
          >按缺口补齐</el-button>
          <span class="muted">启动前核对数量、预计费用和预算；暂停/取消不撤销已发出的调用。</span>
        </div>

        <el-table :data="activeDetail?.items || []" row-key="itemId" class="item-table" max-height="560">
          <el-table-column label="#" width="46">
            <template #default="{ row }">{{ row.sequence }}</template>
          </el-table-column>
          <el-table-column label="方案" min-width="260">
            <template #default="{ row }">
              <div class="item-title">
                <strong>{{ row.title }}</strong>
                <small>{{ row.brief }}</small>
                <div class="item-errors">
                  <span v-if="row.errorMessage" :title="row.errorMessage">{{ row.errorMessage }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)" size="small">{{ label(row.status) }}</el-tag>
              <el-tag v-if="row.billingUncertain" type="danger" size="small" effect="plain" class="billing-tag">待核账</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="成图" width="86">
            <template #default="{ row }">
              <img v-if="row.coverUrl" :src="row.coverUrl" class="item-cover" alt="" @click="openMaterial(row.materialId)" />
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
          <el-table-column label="尝试" width="70" align="right">
            <template #default="{ row }">{{ row.attemptCount || 0 }} / {{ row.maxRetries ?? 0 }}</template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ row }">
              <el-button v-if="row.materialId" link type="primary" @click="openMaterial(row.materialId)">查看素材</el-button>
              <el-button v-if="canGenerate && row.status === 'FAILED'" link type="primary" @click="retryItem(row)">重试</el-button>
              <el-button v-if="canGenerate && row.status === 'FAILED' && row.errorCode?.includes('RECOGNITION')" link type="primary" @click="recognize(row)">补识别</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>

    <MaterialDetailDrawer
      v-model="materialVisible"
      :material-id="materialId"
      :can-edit="false"
      :can-upload="false"
      :can-review="canReview"
      :can-publish="canPublish"
      :can-download="canDownload"
      @regenerate="onRegenerate"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import auth from '@/plugins/auth';
import MaterialDetailDrawer from '../components/MaterialDetailDrawer.vue';
import {
  cancelGenerationBatch,
  confirmStylingGenerationCost,
  continueGenerationBatch,
  getGenerationBatch,
  listGenerationBatches,
  pauseGenerationBatch,
  recognizeGenerationItem,
  regenerateMaterial,
  resumeGenerationBatch,
  retryGenerationItem,
  startGenerationBatch
} from '@/api/xiye/platform/material';
import type {
  MaterialBatch,
  MaterialBatchDetail,
  MaterialGenerationItem
} from '@/api/xiye/platform/material/types';
import { label, money, statusType } from '../utils';

const props = defineProps<{
  kind?: 'pose' | 'outfit' | 'styling';
  focusBatchId?: string;
}>();
const router = useRouter();
const canGenerate = computed(() => auth.hasPermi('xiye:material:generate'));
const canReview = computed(() => auth.hasPermi('xiye:material:review'));
const canPublish = computed(() => auth.hasPermi('xiye:material:publish'));
const canDownload = computed(() => auth.hasPermi('xiye:material:download'));

const loading = ref(false);
const loadError = ref('');
const rows = ref<MaterialBatch[]>([]);
const total = ref(0);
const pageNum = ref(1);
const pageSize = 20;
const kindFilter = ref<string>('');
const statusFilter = ref('');
const detailVisible = ref(false);
const detailLoading = ref(false);
const acting = ref(false);
const activeDetail = ref<MaterialBatchDetail>();
const activeBatch = computed(() => activeDetail.value?.batch);
const materialVisible = ref(false);
const materialId = ref('');
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(async () => {
  await loadBatches(true);
  if (props.focusBatchId) await openBatchById(props.focusBatchId);
});

watch(
  () => props.focusBatchId,
  async (value) => {
    if (value) await openBatchById(value);
  }
);

onBeforeUnmount(() => stopPoll());

async function loadBatches(resetPage = false) {
  if (resetPage) pageNum.value = 1;
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listGenerationBatches({
      kind: kindFilter.value || undefined,
      status: statusFilter.value || undefined,
      pageNum: pageNum.value,
      pageSize
    });
    rows.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
    schedulePoll();
  } catch (error: any) {
    loadError.value = error?.message || '生成任务加载失败';
  } finally {
    loading.value = false;
  }
}

async function openBatch(row: any) {
  await openBatchById(row.batchId);
}

async function openBatchById(batchId: string) {
  detailVisible.value = true;
  detailLoading.value = true;
  try {
    const res = await getGenerationBatch(batchId);
    activeDetail.value = res.data;
  } catch (error: any) {
    ElMessage.error(error?.message || '批次详情加载失败');
  } finally {
    detailLoading.value = false;
  }
  schedulePoll();
}

async function refreshDetail() {
  if (!activeDetail.value) return;
  try {
    const res = await getGenerationBatch(activeDetail.value.batch.batchId);
    activeDetail.value = res.data;
    await loadBatches(false);
  } catch {
    // 轮询失败不打断当前页面，下次继续。
  }
}

function schedulePoll() {
  stopPoll();
  const hasRunning = rows.value.some((row) => ['QUEUED', 'RUNNING'].includes(row.status))
    || (activeBatch.value && ['QUEUED', 'RUNNING'].includes(activeBatch.value.status));
  if (!hasRunning) return;
  timer = setInterval(() => {
    loadBatches(false);
    if (detailVisible.value) refreshDetail();
  }, 2500);
}

function stopPoll() {
  if (timer) clearInterval(timer);
  timer = undefined;
}

async function doStart() {
  if (!activeBatch.value) return;
  try {
    await ElMessageBox.confirm(
      `启动后将按条目调用模型，预计 ${money(activeBatch.value.costEstimate, activeBatch.value.currency || 'CNY')}，批次预算 ${money(activeBatch.value.budgetLimit, activeBatch.value.currency || 'CNY')}。确认启动？`,
      '启动生成批次',
      { type: 'warning', confirmButtonText: '确认启动' }
    );
    acting.value = true;
    if (activeBatch.value.libraryKind === 'styling' && activeBatch.value.costConfirmed !== '1') {
      await confirmStylingGenerationCost(activeBatch.value.batchId, activeBatch.value.costEstimate);
    }
    const res = await startGenerationBatch(activeBatch.value.batchId);
    activeDetail.value = res.data;
    ElMessage.success('批次已启动');
    await loadBatches(false);
    schedulePoll();
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '启动失败');
  } finally {
    acting.value = false;
  }
}

async function doPause(row?: any) {
  const batchId = row?.batchId || activeBatch.value?.batchId;
  if (!batchId) return;
  try {
    const res = await pauseGenerationBatch(batchId);
    if (activeDetail.value?.batch.batchId === batchId) activeDetail.value = res.data;
    ElMessage.success('已暂停，正在运行的条目会完成当前调用');
    await loadBatches(false);
  } catch (error: any) {
    ElMessage.error(error?.message || '暂停失败');
  }
}

async function doResume() {
  if (!activeBatch.value) return;
  try {
    const res = await resumeGenerationBatch(activeBatch.value.batchId);
    activeDetail.value = res.data;
    ElMessage.success('已恢复排队');
    schedulePoll();
  } catch (error: any) {
    ElMessage.error(error?.message || '恢复失败');
  }
}

async function doCancel() {
  if (!activeBatch.value) return;
  try {
    await ElMessageBox.confirm('取消待执行条目；已经发出的模型调用不会撤销，已成功的结果保留。', '取消批次', {
      type: 'warning',
      confirmButtonText: '取消批次'
    });
    const res = await cancelGenerationBatch(activeBatch.value.batchId);
    activeDetail.value = res.data;
    ElMessage.success('批次已取消');
    await loadBatches(false);
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '取消失败');
  }
}

async function doContinue() {
  if (!activeBatch.value) return;
  try {
    const res = await continueGenerationBatch(activeBatch.value.batchId);
    ElMessage.success('已创建补齐批次');
    activeDetail.value = res.data;
    await loadBatches(false);
    schedulePoll();
  } catch (error: any) {
    ElMessage.error(error?.message || '补齐失败');
  }
}

async function retryItem(row: any) {
  if (!row) return;
  try {
    let ack = false;
    if (row.billingUncertain) {
      const result = await ElMessageBox.confirm(
        '该条供应商超时且是否计费不明。请先确认已在供应商后台核账，再允许重新调用；否则可能重复扣费。',
        '核账确认',
        { type: 'warning', confirmButtonText: '已核账，允许重试' }
      );
      ack = true;
    }
    await retryGenerationItem(row.itemId, { acknowledgeBillingRisk: ack, missingVersionsOnly: true });
    ElMessage.success('已重新排队，将只补缺失版本或补识别');
    await refreshDetail();
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '重试失败');
  }
}

async function recognize(row: any) {
  try {
    await recognizeGenerationItem(row.itemId);
    ElMessage.success('已排队补识别');
    await refreshDetail();
  } catch (error: any) {
    ElMessage.error(error?.message || '补识别失败');
  }
}

function kindLabel(kind?: string) {
  if (kind === 'pose') return '姿势';
  if (kind === 'outfit') return '服装';
  if (kind === 'styling') return '妆造';
  return kind || '未分类';
}

function openMaterial(id?: string) {
  if (!id) return;
  materialId.value = id;
  materialVisible.value = true;
}

async function onRegenerate(detail: any) {
  try {
    await ElMessageBox.confirm('重做会创建新的生成批次并保留当前素材；不会立即产生费用。', '重新生成', { type: 'warning' });
    const res = await regenerateMaterial(detail.summary.materialId);
    materialVisible.value = false;
    await openBatchById(res.data.batch.batchId);
    await loadBatches(false);
    router.replace({ path: '/xiye-platform/material/generation', query: { batchId: res.data.batch.batchId } });
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '创建重做批次失败');
  }
}
</script>

<style scoped lang="scss">
.task-panel {
  min-width: 0;
}
.task-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}
.task-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
.task-alert {
  margin-bottom: 10px;
}
.batch-name {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.batch-name strong {
  color: #333c47;
  font-size: 13px;
  font-weight: 500;
}
.batch-name small {
  color: #8f97a1;
  font-size: 11px;
}
.count-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 9px;
  color: #68737f;
  font-size: 12px;
}
.cost-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cost-cell strong {
  color: #3d4650;
  font-size: 13px;
}
.cost-cell small {
  color: #98a0a9;
  font-size: 11px;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 58px 20px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
  color: #7b8590;
  font-size: 13px;
}
.empty-state strong {
  color: #3d4651;
  font-size: 15px;
}
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
.detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding-right: 24px;
}
.detail-head > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.detail-head strong {
  color: #2e3741;
  font-size: 16px;
}
.eyebrow {
  color: #929aa3;
  font-size: 12px;
}
.detail-content {
  min-height: 260px;
}
.batch-overview {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 12px;
  border: 1px solid #e6eaee;
  border-radius: 5px;
  background: #fff;
}
.batch-overview > div {
  flex: 1 1 150px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-right: 1px solid #eef1f4;
}
.batch-overview > div:last-child {
  border-right: none;
}
.batch-overview span {
  color: #929aa3;
  font-size: 11px;
}
.batch-overview strong {
  color: #36404b;
  font-size: 13px;
}
.detail-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.mb-12 {
  margin-bottom: 12px;
}
.item-table {
  border: 1px solid #e6eaee;
  border-radius: 5px;
}
.item-title {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.item-title strong {
  color: #333c47;
  font-size: 13px;
  font-weight: 500;
}
.item-title small {
  color: #8a939d;
  font-size: 11px;
  line-height: 1.5;
}
.item-errors span {
  display: -webkit-box;
  overflow: hidden;
  color: #b05c34;
  font-size: 11px;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.item-cover {
  width: 44px;
  height: 58px;
  object-fit: cover;
  border-radius: 3px;
  background: #f4f5f6;
  cursor: pointer;
}
.billing-tag {
  display: block;
  margin-top: 4px;
}
@media (max-width: 760px) {
  .detail-head {
    align-items: flex-start;
    flex-direction: column;
    padding-right: 0;
  }
}
</style>
