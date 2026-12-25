<template>
  <div class="platform-page dashboard-page">
    <PlatformPageHeader title="工作台" description="商户、公共素材与审核任务的实时概览。">
      <template #actions>
        <el-button icon="Refresh" :loading="loading" @click="loadSummary">刷新</el-button>
        <el-button v-hasPermi="['xiye:platformMerchant:add']" type="primary" icon="Plus" @click="router.push('/xiye-platform/merchant/add')">
          新增商户
        </el-button>
      </template>
    </PlatformPageHeader>

    <div v-if="loadError" class="error-state" role="alert">
      <span>{{ loadError }}</span>
      <el-button size="small" @click="loadSummary">重试</el-button>
    </div>

    <template v-if="summary">
      <section class="metric-strip" aria-label="平台核心指标">
        <button type="button" @click="router.push('/xiye-platform/merchant')">
          <span>商户总数</span><strong>{{ summary.metrics.merchantTotal }}</strong><small>全部商户档案</small>
        </button>
        <button type="button" @click="router.push('/xiye-platform/material/pose')">
          <span>姿势素材</span><strong>{{ summary.metrics.poseTotal }}</strong><small>公共姿势库</small>
        </button>
        <button type="button" @click="router.push('/xiye-platform/material/outfit')">
          <span>服装素材</span><strong>{{ summary.metrics.outfitTotal }}</strong><small>公共服装库</small>
        </button>
        <button type="button" @click="router.push('/xiye-platform/review')">
          <span>待审核</span><strong>{{ summary.metrics.pendingReviewCount }}</strong><small>素材与同城穿搭</small>
        </button>
      </section>

      <section class="dashboard-grid">
        <div class="content-card task-panel">
          <div class="card-title"><div><h2>待处理事项</h2><p>按当前真实业务状态汇总</p></div></div>
          <button class="task-row" type="button" @click="router.push('/xiye-platform/review/material')">
            <div><strong>AI 素材审核</strong><span>待人工核对生成结果与标签</span></div>
            <b>{{ summary.metrics.pendingMaterialReviewCount }}</b><el-icon><ArrowRight /></el-icon>
          </button>
          <button class="task-row" type="button" @click="router.push('/xiye-platform/review/city')">
            <div><strong>同城穿搭审核</strong><span>个人与商家提交的公开穿搭</span></div>
            <b>{{ summary.metrics.pendingCityReviewCount }}</b><el-icon><ArrowRight /></el-icon>
          </button>
          <button class="task-row" type="button" @click="router.push('/xiye-platform/merchant?expireStatus=expiring')">
            <div><strong>即将到期商户</strong><span>未来 30 天内套餐到期</span></div>
            <b>{{ summary.metrics.expiringMerchantCount }}</b><el-icon><ArrowRight /></el-icon>
          </button>
        </div>

        <div class="content-card recent-panel">
          <div class="card-title"><div><h2>近期 AI 任务</h2><p>商户 OCR 识单任务，按创建时间倒序</p></div></div>
          <el-table :data="summary.recentAiTasks" class="clean-table" row-key="taskId">
            <el-table-column label="任务编号" prop="taskNo" min-width="170" />
            <el-table-column label="商户" min-width="150">
              <template #default="{ row }">{{ row.merchantName || row.tenantId || '-' }}</template>
            </el-table-column>
            <el-table-column label="图片" prop="imageCount" width="70" align="right" />
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }"><el-tag size="small" :type="taskStatusType(row.status)">{{ taskStatusLabel(row.status) }}</el-tag></template>
            </el-table-column>
            <el-table-column label="创建时间" width="156">
              <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
            </el-table-column>
            <template #empty><el-empty description="暂无 AI 任务" :image-size="72" /></template>
          </el-table>
        </div>
      </section>

      <section class="content-card expiring-panel">
        <div class="card-title">
          <div><h2>即将到期商户</h2><p>未来 30 天内到期，按到期时间排序</p></div>
          <el-button link type="primary" @click="router.push('/xiye-platform/merchant')">全部商户</el-button>
        </div>
        <el-table :data="summary.expiringMerchants" class="clean-table" row-key="tenantId">
          <el-table-column label="商户" prop="merchantName" min-width="200" />
          <el-table-column label="联系人" prop="contactName" width="130" />
          <el-table-column label="套餐" prop="packageName" min-width="130" />
          <el-table-column label="到期时间" width="170">
            <template #default="{ row }">{{ formatDate(row.expireTime) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="90" align="right">
            <template #default="{ row }"><el-button link type="primary" @click="router.push(`/xiye-platform/merchant/detail/${row.tenantId}`)">详情</el-button></template>
          </el-table-column>
          <template #empty><el-empty description="暂无即将到期商户" :image-size="72" /></template>
        </el-table>
      </section>
    </template>
    <div v-else-if="loading" v-loading="true" class="dashboard-loading">正在加载工作台数据</div>
  </div>
</template>

<script setup name="XiyePlatformDashboard" lang="ts">
import { ArrowRight } from '@element-plus/icons-vue';
import { getPlatformDashboardSummary } from '@/api/xiye/platform/dashboard';
import type { PlatformDashboardSummary } from '@/api/xiye/platform/dashboard/types';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const router = useRouter();
const loading = ref(false);
const loadError = ref('');
const summary = ref<PlatformDashboardSummary>();

onMounted(loadSummary);

async function loadSummary() {
  loading.value = true;
  loadError.value = '';
  try {
    const { data } = await getPlatformDashboardSummary();
    if (!data) throw new Error('工作台接口未返回数据');
    summary.value = data;
  } catch (error) {
    summary.value = undefined;
    loadError.value = error instanceof Error ? error.message : '工作台数据加载失败';
  } finally {
    loading.value = false;
  }
}

function formatDate(value?: string) {
  return value ? value.replace('T', ' ').slice(0, 16) : '-';
}

function taskStatusLabel(status?: string) {
  const labels: Record<string, string> = {
    draft: '草稿',
    recognizing: '识别中',
    recognized: '待确认',
    wait_confirm: '待确认',
    confirmed: '已入库',
    failed: '失败'
  };
  return labels[status || ''] || status || '未知';
}

function taskStatusType(status?: string) {
  if (status === 'confirmed') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'recognizing' || status === 'recognized') return 'warning';
  return 'info';
}
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.metric-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--ootd-border);
  border-radius: 8px;

  button {
    display: grid;
    gap: 4px;
    padding: 18px 20px;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-right: 1px solid var(--ootd-border);

    &:last-child { border-right: 0; }
    &:hover { background: #fafafa; }
    &:focus-visible { outline: 2px solid var(--ootd-accent); outline-offset: -2px; }
  }

  span, small { color: var(--ootd-muted); font-size: 12px; }
  strong { color: var(--ootd-text); font-size: 28px; font-weight: 600; line-height: 1.25; }
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.75fr) minmax(0, 1.6fr);
  gap: 16px;
}

.task-panel, .recent-panel, .expiring-panel { padding: 16px; }
.task-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  width: 100%;
  min-height: 68px;
  padding: 10px 0;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--ootd-border);

  &:last-child { border-bottom: 0; }
  div { display: grid; gap: 4px; }
  strong { color: var(--ootd-text); font-size: 14px; }
  span { color: var(--ootd-muted); font-size: 12px; }
  b { min-width: 28px; color: var(--ootd-accent); font-size: 18px; text-align: right; }
  .el-icon { color: var(--ootd-muted); }
  &:focus-visible { outline: 2px solid var(--ootd-accent); outline-offset: 2px; }
}

.dashboard-loading { min-height: 240px; padding: 32px; color: var(--ootd-muted); background: #fff; border: 1px solid var(--ootd-border); border-radius: 8px; }

@media (max-width: 1180px) {
  .dashboard-grid { grid-template-columns: 1fr; }
}

@media (max-width: 760px) {
  .metric-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .metric-strip button:nth-child(2) { border-right: 0; }
  .metric-strip button:nth-child(-n + 2) { border-bottom: 1px solid var(--ootd-border); }
}
</style>
