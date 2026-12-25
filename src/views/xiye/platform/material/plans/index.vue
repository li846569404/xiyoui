<template>
  <StylingPlanEditor
    v-if="stage === 'editor'"
    :plan="activePlan"
    @back="backToList"
    @saved="onPlanSaved"
    @next="onGoPublish"
  />
  <StylingPlanPublish
    v-else-if="stage === 'publish' && activePlan"
    :plan="activePlan"
    @back-edit="stage = 'editor'"
    @updated="onPlanSaved"
    @published="onPublished"
  />
  <div v-else class="plans-list-page">
    <div class="page-head">
      <div>
        <h2 class="page-title">造型方案</h2>
        <div class="page-sub">编排服装、妆容、发型、发色与配饰整套造型，经审核后发布至造型灵感、首页推荐与首页轮播</div>
      </div>
      <el-button v-if="canEdit" type="primary" class="ootd-primary-btn" @click="createNew">
        <el-icon class="mr-1"><Plus /></el-icon>
        新建造型方案
      </el-button>
    </div>

    <div class="filter-bar">
      <el-input
        v-model="query.keyword"
        clearable
        placeholder="搜索造型名称或编号"
        style="width: 240px"
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      />
      <el-select v-model="query.auditStatus" clearable placeholder="审核状态" style="width: 130px" @change="handleSearch">
        <el-option label="草稿" value="DRAFT" />
        <el-option label="待审核" value="PENDING_REVIEW" />
        <el-option label="已通过" value="APPROVED" />
        <el-option label="已驳回" value="REJECTED" />
      </el-select>
      <el-select v-model="query.publishStatus" clearable placeholder="发布状态" style="width: 130px" @change="handleSearch">
        <el-option label="未发布" value="UNPUBLISHED" />
        <el-option label="定时排期" value="SCHEDULED" />
        <el-option label="已上线" value="PUBLISHED" />
        <el-option label="已下架" value="OFFLINE" />
      </el-select>
      <el-button type="primary" class="ootd-primary-btn" @click="handleSearch">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <div class="table-card">
      <el-table v-loading="loading" :data="rows" row-key="planId" class="clean-table">
        <el-table-column label="造型方案" min-width="240">
          <template #default="{ row }">
            <div class="plan-cell" @click="openEditor(row.planId)">
              <img v-if="row.coverUrl" :src="row.coverUrl" class="plan-thumb" alt="" />
              <div v-else class="plan-thumb empty">无图</div>
              <div>
                <div class="plan-name">{{ row.title }}</div>
                <div class="plan-meta">{{ row.planCode }} · v{{ row.currentVersion }}<span v-if="row.publishedVersion">（线上 v{{ row.publishedVersion }}）</span></div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="素材数" width="84" align="center">
          <template #default="{ row }">{{ row.itemCount ?? 0 }} 项</template>
        </el-table-column>
        <el-table-column label="审核状态" width="104">
          <template #default="{ row }">
            <el-tag :type="auditTagType(row.auditStatus)" size="small">{{ auditLabel(row.auditStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="发布状态" width="110">
          <template #default="{ row }">
            <el-tag :type="publishTagType(row.publishStatus)" size="small">{{ publishLabel(row.publishStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="投放位" min-width="160">
          <template #default="{ row }">
            <span v-if="!row.placements?.length" class="muted">-</span>
            <el-tag v-for="p in row.placements" :key="p" size="small" type="info" class="mr-1">
              {{ placementLabel(p) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="时间" width="168">
          <template #default="{ row }">
            <div v-if="row.publishStatus === 'SCHEDULED' && row.scheduledPublishTime" class="time-sub">
              定时：{{ row.scheduledPublishTime }}
            </div>
            <div v-else>{{ row.publishedTime || row.updateTime || '-' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="scope">
            <el-button v-if="canEdit" link type="primary" @click="openEditor(scope.row.planId)">编排</el-button>
            <el-button link type="primary" @click="openPublish(scope.row.planId)">预览发布</el-button>
            <el-button v-if="canEdit" link @click="handleCopy(scope.row as StylingPlanVo)">复制</el-button>
            <el-button
              v-if="canPublish && scope.row.publishStatus === 'SCHEDULED'"
              link
              type="warning"
              @click="handleCancelSchedule(scope.row as StylingPlanVo)"
            >
              撤回排期
            </el-button>
            <el-button
              v-if="canOffline && scope.row.publishStatus === 'PUBLISHED'"
              link
              type="danger"
              @click="handleOffline(scope.row as StylingPlanVo)"
            >
              下架
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="total > 0" class="pager-row">
        <span class="pager-total">共 {{ total }} 条</span>
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          layout="prev, pager, next"
          :total="total"
          background
          @current-change="loadList"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import auth from '@/plugins/auth';
import {
  cancelStylingPlanSchedule,
  copyStylingPlan,
  getStylingPlan,
  listStylingPlans,
  offlineStylingPlan
} from '@/api/xiye/platform/styling';
import type { StylingPlanVo } from '@/api/xiye/platform/styling/types';
import StylingPlanEditor from './StylingPlanEditor.vue';
import StylingPlanPublish from './StylingPlanPublish.vue';

const canEdit = computed(() => auth.hasPermi('xiye:stylingPlan:edit'));
const canPublish = computed(() => auth.hasPermi('xiye:stylingPlan:publish'));
const canOffline = computed(() => auth.hasPermi('xiye:stylingPlan:offline'));

const stage = ref<'list' | 'editor' | 'publish'>('list');
const activePlan = ref<StylingPlanVo | null>(null);
const loading = ref(false);
const rows = ref<StylingPlanVo[]>([]);
const total = ref(0);

const query = reactive({
  keyword: '',
  auditStatus: '',
  publishStatus: '',
  pageNum: 1,
  pageSize: 15
});

async function loadList() {
  loading.value = true;
  try {
    const res = await listStylingPlans({
      keyword: query.keyword.trim() || undefined,
      auditStatus: query.auditStatus || undefined,
      publishStatus: query.publishStatus || undefined,
      pageNum: query.pageNum,
      pageSize: query.pageSize
    });
    rows.value = res.data?.rows || [];
    total.value = Number(res.data?.total || 0);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.pageNum = 1;
  void loadList();
}

function resetQuery() {
  query.keyword = '';
  query.auditStatus = '';
  query.publishStatus = '';
  query.pageNum = 1;
  void loadList();
}

function createNew() {
  activePlan.value = null;
  stage.value = 'editor';
}

async function openEditor(planId: string) {
  const res = await getStylingPlan(planId);
  activePlan.value = res.data;
  stage.value = 'editor';
}

async function openPublish(planId: string) {
  const res = await getStylingPlan(planId);
  activePlan.value = res.data;
  stage.value = 'publish';
}

function backToList() {
  stage.value = 'list';
  void loadList();
}

function onPlanSaved(plan: StylingPlanVo) {
  activePlan.value = plan;
}

function onGoPublish(plan: StylingPlanVo) {
  activePlan.value = plan;
  stage.value = 'publish';
}

function onPublished(plan: StylingPlanVo) {
  activePlan.value = plan;
  stage.value = 'list';
  void loadList();
}

async function handleCopy(row: StylingPlanVo) {
  const res = await copyStylingPlan(row.planId);
  ElMessage.success(`已复制为新草稿「${res.data.title}」`);
  void loadList();
}

async function handleCancelSchedule(row: StylingPlanVo) {
  await cancelStylingPlanSchedule(row.planId);
  ElMessage.success('已撤回定时发布排期');
  void loadList();
}

async function handleOffline(row: StylingPlanVo) {
  try {
    const { value } = await ElMessageBox.prompt(`确认下架「${row.title}」？下架后将同步撤下关联投放位与首页轮播。`, '下架造型方案', {
      confirmButtonText: '确认下架',
      cancelButtonText: '取消',
      inputPlaceholder: '选填下架原因'
    });
    await offlineStylingPlan(row.planId, value || '运营下架');
    ElMessage.success('方案已下架');
    void loadList();
  } catch {
    // cancelled
  }
}

function auditLabel(s: string) {
  return ({ DRAFT: '草稿', PENDING_REVIEW: '待审核', APPROVED: '已通过', REJECTED: '已驳回' } as Record<string, string>)[s] || s;
}

function auditTagType(s: string): 'info' | 'warning' | 'success' | 'danger' {
  if (s === 'APPROVED') return 'success';
  if (s === 'PENDING_REVIEW') return 'warning';
  if (s === 'REJECTED') return 'danger';
  return 'info';
}

function publishLabel(s: string) {
  return ({ UNPUBLISHED: '未发布', SCHEDULED: '定时排期', PUBLISHED: '已上线', OFFLINE: '已下架' } as Record<string, string>)[s] || s;
}

function publishTagType(s: string): 'info' | 'warning' | 'success' | 'danger' {
  if (s === 'PUBLISHED') return 'success';
  if (s === 'SCHEDULED') return 'warning';
  if (s === 'OFFLINE') return 'danger';
  return 'info';
}

function placementLabel(p: string) {
  return ({ inspiration: '造型灵感', home_recommend: '首页推荐', home_banner: '首页轮播' } as Record<string, string>)[p] || p;
}

onMounted(() => {
  void loadList();
});
</script>

<style scoped lang="scss">
.plans-list-page {
  padding: 16px 20px 24px;
  background: #f6f7f9;
  min-height: calc(100vh - 112px);
}

.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #18181b;
}

.page-sub {
  margin-top: 3px;
  font-size: 13px;
  color: #71717a;
}

.ootd-primary-btn {
  --el-button-bg-color: #de4934;
  --el-button-border-color: #de4934;
  --el-button-hover-bg-color: #c93d29;
  --el-button-hover-border-color: #c93d29;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  padding: 12px 14px;
  margin-bottom: 14px;
}

.table-card {
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  padding: 12px 14px;
}

.plan-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.plan-thumb {
  width: 44px;
  height: 56px;
  border-radius: 6px;
  object-fit: cover;
  background: #f2efea;
  flex-shrink: 0;

  &.empty {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: #a1a1aa;
  }
}

.plan-name {
  font-weight: 600;
  color: #18181b;
}

.plan-meta,
.time-sub,
.muted {
  font-size: 12px;
  color: #71717a;
}

.pager-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 14px;
}

.pager-total {
  font-size: 13px;
  color: #71717a;
}
</style>
