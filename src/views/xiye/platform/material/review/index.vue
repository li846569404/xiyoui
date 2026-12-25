<template>
  <div class="material-page">
    <PlatformPageHeader title="AI 素材审核" description="核对原创方案与生成成图，修正标签、通过上架、驳回或重新生成。">
      <template #meta>
        <span class="muted">待审核 {{ total }} 条</span>
      </template>
      <template #actions>
        <el-radio-group v-model="kind" @change="onKindChange">
          <el-radio-button label="pose">姿势</el-radio-button>
          <el-radio-button label="outfit">服装</el-radio-button>
          <el-radio-button label="styling">妆造</el-radio-button>
        </el-radio-group>
        <el-button icon="Refresh" :loading="loading" @click="load()">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <section class="review-tip">
      <span>仅展示待审核批次生成的素材。审核员已确认的标签不会被后续识别重跑覆盖。</span>
      <el-tag type="warning" effect="plain" size="small">AI 原创</el-tag>
    </section>

    <div v-if="selectedIds.length" class="batch-bar">
      <span>已选择 <strong>{{ selectedIds.length }}</strong> 条待审素材</span>
      <div class="batch-actions">
        <el-button size="small" type="success" :loading="acting" @click="batchReview('APPROVE')">批量通过并上架</el-button>
        <el-button size="small" type="danger" plain :loading="acting" @click="batchReview('REJECT')">批量驳回</el-button>
        <el-button size="small" @click="selectedIds = []">清空选择</el-button>
      </div>
    </div>

    <div v-if="loadError" class="error-state" role="alert">
      <span>{{ loadError }}</span>
      <el-button size="small" @click="load()">重试</el-button>
    </div>

    <div v-loading="loading" class="review-grid">
      <article
        v-for="row in rows"
        :key="row.materialId"
        class="review-card"
        @click="openDetail(row.materialId)"
      >
        <div class="review-image">
          <el-image
            v-if="row.coverThumbUrl || row.coverUrl"
            :src="row.coverThumbUrl || row.coverUrl"
            fit="contain"
            lazy
          />
          <div v-else class="no-image">无图</div>
          <el-checkbox
            class="review-check"
            :model-value="selectedIds.includes(row.materialId)"
            @click.stop
            @change="(checked) => toggleSelected(row.materialId, checked as boolean)"
          />
          <el-tag v-if="row.isTest" class="review-test" type="warning" size="small">测试替身</el-tag>
        </div>
        <div class="review-body">
          <strong>{{ row.title }}</strong>
          <span class="mono">{{ row.externalId }}</span>
          <p>{{ row.description || '待审核描述' }}</p>
          <div class="review-tags">
            <span v-for="tag in (row.tags || []).slice(0, 3)" :key="tag.code">{{ tag.label }}</span>
            <span v-if="!row.tags?.length">未标注</span>
            <span v-if="row.qualityStatus === 'DUPLICATE_SUSPECT'" class="warn">疑似重复</span>
          </div>
          <div class="review-foot">
            <el-tag size="small" :type="row.qualityStatus === 'FAILED' ? 'danger' : 'info'" effect="plain">
              {{ row.qualityStatus === 'FAILED' ? '质检未通过' : row.qualityStatus === 'DUPLICATE_SUSPECT' ? '疑似重复' : '待人工核对' }}
            </el-tag>
            <el-button link type="primary" @click.stop="openDetail(row.materialId)">并排审核</el-button>
          </div>
        </div>
      </article>
    </div>
    <div v-if="!loading && !rows.length && !loadError" class="empty-result">
      <strong>当前没有待审核素材</strong>
      <span>在「AI 批量生成」创建并运行批次后，生成结果会进入这里。</span>
    </div>

    <div v-if="total > 48" class="pagination-wrap">
      <el-pagination
        v-model:current-page="pageNum"
        :page-size="48"
        :total="total"
        layout="prev, pager, next"
        background
        @current-change="load(false)"
      />
    </div>

    <MaterialDetailDrawer
      ref="detailRef"
      v-model="detailVisible"
      :material-id="detailId"
      :can-edit="canEdit"
      :can-upload="canUpload"
      :can-review="canReview"
      :can-publish="canPublish"
      :can-download="canDownload"
      @changed="load()"
      @edit="openEdit"
      @upload="openUpload"
      @regenerate="onRegenerate"
    />
    <MaterialEditDrawer
      v-model="editVisible"
      :material-id="editId"
      :kind="kind"
      @saved="onEdited"
    />
    <MaterialUploadDialog
      v-model="uploadVisible"
      :material-id="uploadId"
      :detail="uploadDetail"
      @uploaded="onUploaded"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import auth from '@/plugins/auth';
import PlatformPageHeader from '../../components/PlatformPageHeader.vue';
import MaterialDetailDrawer from '../components/MaterialDetailDrawer.vue';
import MaterialEditDrawer from '../components/MaterialEditDrawer.vue';
import MaterialUploadDialog from '../components/MaterialUploadDialog.vue';
import { batchApplyMaterials, regenerateMaterial, searchMaterials } from '@/api/xiye/platform/material';
import type { MaterialCard, MaterialDetail, MaterialKind } from '@/api/xiye/platform/material/types';

const router = useRouter();
const kind = ref<MaterialKind>('pose');
const rows = ref<MaterialCard[]>([]);
const total = ref(0);
const pageNum = ref(1);
const loading = ref(false);
const loadError = ref('');
const acting = ref(false);
const selectedIds = ref<string[]>([]);
const detailVisible = ref(false);
const detailId = ref('');
const detailRef = ref<any>(null);
const editVisible = ref(false);
const editId = ref('');
const uploadVisible = ref(false);
const uploadId = ref('');
const uploadDetail = ref<MaterialDetail>();
const canEdit = computed(() => auth.hasPermi('xiye:material:edit'));
const canUpload = computed(() => auth.hasPermi('xiye:material:upload'));
const canReview = computed(() => auth.hasPermi('xiye:material:review'));
const canPublish = computed(() => auth.hasPermi('xiye:material:publish'));
const canDownload = computed(() => auth.hasPermi('xiye:material:download'));

onMounted(() => load(false));

async function load(resetPage = true) {
  if (resetPage) pageNum.value = 1;
  loading.value = true;
  loadError.value = '';
  try {
    const res = await searchMaterials({
      kind: kind.value,
      status: 'PENDING_REVIEW',
      pageNum: pageNum.value,
      pageSize: 48,
      includeTest: true,
      sort: 'updated',
      includeFacets: false
    });
    rows.value = res.data.rows || [];
    total.value = res.data.total || 0;
  } catch (error: any) {
    loadError.value = error?.message || '待审核列表加载失败';
  } finally {
    loading.value = false;
  }
}

function onKindChange() {
  selectedIds.value = [];
  load();
}

function toggleSelected(id: string, checked: boolean) {
  if (checked) {
    if (!selectedIds.value.includes(id)) selectedIds.value.push(id);
  } else {
    selectedIds.value = selectedIds.value.filter((item) => item !== id);
  }
}

function openDetail(id: string) {
  detailId.value = id;
  detailVisible.value = true;
}

function openEdit(detail: MaterialDetail) {
  editId.value = detail.summary.materialId;
  editVisible.value = true;
}

function openUpload(detail: MaterialDetail) {
  uploadId.value = detail.summary.materialId;
  uploadDetail.value = detail;
  uploadVisible.value = true;
}

async function onEdited() {
  await load(false);
}

async function onUploaded(detail: MaterialDetail) {
  uploadDetail.value = detail;
  await load(false);
  detailRef.value?.reload?.();
}

async function batchReview(action: 'APPROVE' | 'REJECT') {
  if (!selectedIds.value.length) return;
  try {
    let note = '';
    if (action === 'REJECT') {
      const result = await ElMessageBox.prompt('填写批量驳回原因，将记录到每条审核履历。', '批量驳回', {
        inputValidator: (value) => Boolean(value && value.trim()) || '请输入原因'
      });
      note = result.value;
    } else {
      await ElMessageBox.confirm(`确认批量通过并上架 ${selectedIds.value.length} 条素材？`, '批量通过', { type: 'warning' });
    }
    acting.value = true;
    const res = await batchApplyMaterials({
      materialIds: selectedIds.value,
      mode: action,
      note,
      dryRun: false
    });
    ElMessage.success(`已完成 ${res.data?.affectedCount || 0} 条`);
    selectedIds.value = [];
    await load(false);
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '批量审核失败');
  } finally {
    acting.value = false;
  }
}

async function onRegenerate(detail: MaterialDetail) {
  try {
    await ElMessageBox.confirm('重做会创建新的生成批次，保留当前素材与旧版本；不会立即产生费用。', '重新生成', {
      type: 'warning',
      confirmButtonText: '创建重做批次'
    });
    const res = await regenerateMaterial(detail.summary.materialId);
    ElMessage.success('重做批次已创建');
    detailVisible.value = false;
    router.push({ path: '/xiye-platform/material/generation', query: { batchId: res.data.batch.batchId } });
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '创建重做批次失败');
  }
}
</script>

<style scoped lang="scss">
.material-page {
  min-width: 0;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
.review-tip {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
  padding: 8px 12px;
  border: 1px solid #e6eaee;
  border-radius: 5px;
  background: #fff;
  color: #6d7782;
  font-size: 13px;
}
.batch-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  padding: 8px 12px;
  border: 1px solid #f0d4c5;
  border-radius: 5px;
  background: #fff8f4;
  color: #5a4d46;
  font-size: 13px;
}
.batch-actions {
  display: flex;
  gap: 6px;
}
.error-state {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 10px;
  border: 1px solid #f3c8c8;
  border-radius: 5px;
  background: #fff6f6;
  color: #9e3333;
  font-size: 13px;
}
.review-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 14px;
}
.review-card {
  overflow: hidden;
  border: 1px solid #e7ebef;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
}
.review-card:hover {
  border-color: #d9c1b4;
}
.review-image {
  position: relative;
  height: 260px;
  background: #f8f9fa;
  border-bottom: 1px solid #eef1f4;
}
.review-image .el-image {
  width: 100%;
  height: 100%;
}
.review-image :deep(.el-image__inner) {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #a3aab3;
  font-size: 13px;
}
.review-check {
  position: absolute;
  top: 7px;
  left: 8px;
  z-index: 2;
  padding: 1px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.9);
}
.review-test {
  position: absolute;
  bottom: 8px;
  left: 8px;
  z-index: 2;
}
.review-body {
  padding: 11px 12px 10px;
}
.review-body strong {
  display: block;
  overflow: hidden;
  color: #2e3640;
  font-size: 14px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.review-body .mono {
  display: block;
  margin-top: 2px;
  color: #8e96a0;
  font-size: 11px;
}
.review-body p {
  display: -webkit-box;
  margin: 8px 0 0;
  overflow: hidden;
  color: #67717c;
  font-size: 12px;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.review-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  min-height: 22px;
  margin-top: 9px;
}
.review-tags span {
  padding: 1px 5px;
  border-radius: 3px;
  background: #f3f5f7;
  color: #7b8590;
  font-size: 11px;
}
.review-tags .warn {
  background: #fff4e5;
  color: #b4721f;
}
.review-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.empty-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 64px 20px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
  color: #7b8590;
  font-size: 13px;
}
.empty-result strong {
  color: #3d4651;
  font-size: 15px;
}
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
}
@media (max-width: 640px) {
  .review-tip,
  .batch-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
