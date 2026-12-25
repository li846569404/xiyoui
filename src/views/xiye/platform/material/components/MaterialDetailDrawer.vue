<template>
  <el-drawer
    :model-value="modelValue"
    :size="drawerSize"
    destroy-on-close
    class="material-detail-drawer"
    @update:model-value="emit('update:modelValue', $event)"
    @open="load"
  >
    <template #header>
      <div class="drawer-head">
        <div class="drawer-heading">
          <span class="eyebrow">{{ detail?.summary?.externalId || '素材详情' }}</span>
          <strong>{{ detail?.summary?.title || '素材' }}</strong>
        </div>
        <div class="drawer-head-actions">
          <el-button v-if="canEdit" size="small" icon="Edit" @click="emit('edit', detail)">编辑</el-button>
          <el-button v-if="canUpload" size="small" icon="Upload" @click="emit('upload', detail)">上传文件</el-button>
          <el-button v-if="canDownload && detail?.downloadPermission === 'allowed'" size="small" icon="Download" @click="downloadCurrent">下载当前</el-button>
        </div>
      </div>
    </template>

    <div v-loading="loading" class="detail-body">
      <el-alert
        v-if="loadError"
        type="error"
        :closable="false"
        show-icon
        :title="loadError"
        class="mb-12"
      >
        <template #default>
          <el-button size="small" @click="load">重试</el-button>
        </template>
      </el-alert>

      <template v-if="detail">
        <div class="status-line">
          <el-tag :type="statusType(detail.summary.status)" size="small">{{ label(detail.summary.status) }}</el-tag>
          <el-tag :type="sourceTagType[detail.summary.sourceType] || 'info'" size="small" effect="plain">
            {{ label(detail.summary.sourceType) }}
          </el-tag>
          <el-tag v-if="detail.summary.isTest" type="warning" size="small" effect="plain">测试替身</el-tag>
          <el-tag v-if="detail.summary.qualityStatus === 'DUPLICATE_SUSPECT'" type="warning" size="small" effect="plain">疑似近似重复</el-tag>
          <el-tag v-if="detail.summary.qualityStatus === 'FAILED'" type="danger" size="small" effect="plain">质检未通过</el-tag>
          <span class="muted">版本 {{ detail.summary.version }} · {{ detail.currentAssets.length }} 个当前文件</span>
        </div>

        <div class="image-layout">
          <div class="preview-pane">
            <div class="preview-main">
              <template v-if="activeAsset">
                <template v-if="isJsonAsset(activeAsset)">
                  <div class="json-preview">
                    <div class="json-preview-head">
                      <span>关键点 JSON</span>
                      <el-button size="small" text icon="Copy" @click="copy(activeAsset.metadataJson || '')">复制摘要</el-button>
                    </div>
                    <pre v-if="keypointsText">{{ keypointsText }}</pre>
                    <div v-else class="json-fallback">
                      关键点文件未展示。请下载后查看坐标坐标系、图像尺寸和关节定义。
                    </div>
                  </div>
                </template>
                <el-image
                  v-else
                  :src="activeAsset.url"
                  :preview-src-list="previewList"
                  :initial-index="previewIndex"
                  fit="contain"
                  preview-teleported
                  class="main-image"
                />
              </template>
              <div v-else class="empty-preview">当前素材没有可预览文件</div>
            </div>

            <div v-if="activeAsset && !isJsonAsset(activeAsset)" class="large-actions">
              <span class="muted">{{ activeAsset.originalName }}</span>
              <span class="muted">
                {{ activeAsset.width || '-' }} × {{ activeAsset.height || '-' }} · {{ (activeAsset.imageFormat || '').toUpperCase() }}
              </span>
              <el-button
                v-if="canEdit && !activeAsset.isPrimary"
                size="small"
                text
                type="primary"
                @click="setCover(activeAsset)"
              >设为封面</el-button>
            </div>

            <div v-if="assetGroups.length" class="asset-tabs">
              <button
                v-for="group in assetGroups"
                :key="group.key"
                class="asset-tab"
                :class="{ active: group.key === activeGroupKey }"
                @click="selectGroup(group.key)"
              >
                <span>{{ group.label }}</span>
                <small>{{ group.assets.length }}</small>
              </button>
            </div>
            <div v-if="groupAssets.length" class="asset-thumbs">
              <button
                v-for="asset in groupAssets"
                :key="asset.assetId"
                class="asset-thumb"
                :class="{ active: asset.assetId === activeAsset?.assetId }"
                :title="`${mediaLabel(asset.mediaType)} ${asset.gender || ''} ${asset.framing || ''} ${asset.imageFormat || ''}`"
                @click="activeAssetId = asset.assetId"
              >
                <img v-if="asset.thumbUrl || asset.url" :src="asset.thumbUrl || asset.url" alt="" />
                <span v-else class="thumb-empty">{{ mediaLabel(asset.mediaType) }}</span>
              </button>
            </div>
            <el-alert
              v-if="detail.missingMediaTypes?.length"
              type="info"
              :closable="false"
              show-icon
              :title="`缺失版本：${detail.missingMediaTypes.map(mediaLabel).join('、')}`"
              class="mt-10"
            />
          </div>

          <div class="info-pane">
            <div class="info-title-row">
              <h3>{{ detail.summary.title }}</h3>
              <span class="muted">{{ detail.summary.externalId }}</span>
            </div>
            <p v-if="detail.summary.titleEn" class="en-title">{{ detail.summary.titleEn }}</p>
            <p v-if="detail.summary.description" class="description">{{ detail.summary.description }}</p>
            <p v-if="detail.summary.descriptionEn" class="description en">{{ detail.summary.descriptionEn }}</p>

            <el-tabs v-model="infoTab" class="detail-tabs">
              <el-tab-pane label="标签" name="tags">
                <div v-if="detail.tags?.length" class="tag-list">
                  <span v-for="tag in detail.tags" :key="tag.code" class="tag-chip" :title="tag.relationSource || ''">
                    <small>{{ tag.dimensionName }}</small>
                    {{ tag.label }}
                  </span>
                </div>
                <div v-else class="empty-text">暂无标签。开源包未提供的字段保持缺标，等待人工补全或 AI 识别。</div>
              </el-tab-pane>
              <el-tab-pane label="提示词 / 目标描述" name="prompt">
                <div v-if="targetBrief" class="target-block">
                  <div class="block-label">目标描述</div>
                  <p>{{ targetBrief }}</p>
                </div>
                <div v-if="detail.prompt" class="prompt-block">
                  <div class="block-label">
                    实际提示词
                    <el-button size="small" text icon="Copy" @click="copy(detail.prompt)">复制</el-button>
                  </div>
                  <pre>{{ detail.prompt }}</pre>
                </div>
                <div v-else class="empty-text">没有提示词。来源包没有提供提示词时保持为空，不伪造。</div>
              </el-tab-pane>
              <el-tab-pane label="来源与授权" name="license">
                <div v-if="detail.license" class="license-box">
                  <div><b>{{ detail.license.sourceName }}</b> · {{ detail.license.licenseName }}</div>
                  <p>{{ detail.license.attribution }}</p>
                  <a v-if="detail.license.licenseUrl" :href="detail.license.licenseUrl" target="_blank" rel="noopener">
                    {{ detail.license.licenseUrl }}
                  </a>
                  <p v-if="detail.license.modificationNote" class="muted">{{ detail.license.modificationNote }}</p>
                  <div class="license-flags">
                    <el-tag size="small" :type="detail.license.publicPreview ? 'success' : 'info'">
                      {{ detail.license.publicPreview ? '允许公开预览' : '仅管理预览' }}
                    </el-tag>
                    <el-tag size="small" :type="detail.license.downloadAllowed ? 'success' : 'info'">
                      {{ detail.license.downloadAllowed ? '允许下载' : '禁止下载' }}
                    </el-tag>
                    <el-tag size="small" :type="detail.license.inferenceAllowed ? 'success' : 'info'">
                      {{ detail.license.inferenceAllowed ? '允许推理' : '禁止推理' }}
                    </el-tag>
                  </div>
                </div>
                <div v-else class="empty-text">来源授权缺失，请联系管理员核验。</div>
              </el-tab-pane>
              <el-tab-pane label="相似" name="similar">
                <div v-if="detail.similar?.length" class="similar-list">
                  <button
                    v-for="item in detail.similar"
                    :key="item.materialId"
                    class="similar-row"
                    @click="emit('open', item.materialId)"
                  >
                    <img v-if="item.coverUrl" :src="item.coverUrl" alt="" />
                    <span class="similar-info">
                      <strong>{{ item.title }}</strong>
                      <small>{{ item.externalId }} · {{ item.reason }}</small>
                    </span>
                  </button>
                </div>
                <div v-else class="empty-text">暂无同标签相似素材。</div>
              </el-tab-pane>
              <el-tab-pane label="审核履历" name="history">
                <div v-if="detail.reviewHistory?.length" class="history-list">
                  <div v-for="log in detail.reviewHistory" :key="log.reviewId" class="history-row">
                    <el-tag size="small" effect="plain">{{ log.action }}</el-tag>
                    <div>
                      <div>{{ log.note || '无备注' }}</div>
                      <small>{{ log.actorName || '系统' }} · {{ log.createTime }}</small>
                    </div>
                  </div>
                </div>
                <div v-else class="empty-text">暂无审核履历。</div>
                <div v-if="detail.qualityReport" class="quality-box">
                  <div class="block-label">质量检查</div>
                  <pre>{{ prettyJson(detail.qualityReport) }}</pre>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>

        <div v-if="canReview || canPublish || detail.summary.sourceType === 'AI_ORIGINAL'" class="review-bar">
          <div class="review-buttons">
            <el-button
              v-if="canReview && ['DRAFT', 'PENDING_REVIEW', 'REJECTED'].includes(detail.summary.status)"
              type="success"
              :loading="acting"
              @click="approve"
            >通过并上架</el-button>
            <el-button
              v-if="canReview && !['PUBLISHED', 'REJECTED', 'ARCHIVED'].includes(detail.summary.status)"
              type="danger"
              plain
              :loading="acting"
              @click="reject"
            >驳回</el-button>
            <el-button
              v-if="canPublish && ['PUBLISHED', 'PENDING_REVIEW', 'DRAFT'].includes(detail.summary.status)"
              :loading="acting"
              @click="offline"
            >下架</el-button>
            <el-button
              v-if="canReview && detail.summary.sourceType === 'AI_ORIGINAL'"
              :loading="acting"
              @click="regenerate"
            >重新生成（保留旧版本）</el-button>
          </div>
          <span class="muted">审核只变更公共素材状态，不影响个人试穿、衣橱或商户库存。</span>
        </div>
      </template>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getMaterialDetail,
  getMaterialDownloadUrl,
  reviewMaterial,
  setMaterialPrimary,
  setMaterialStatus
} from '@/api/xiye/platform/material';
import type { MaterialAsset, MaterialDetail } from '@/api/xiye/platform/material/types';
import { label, mediaLabel, mediaLabels, parseJson, prettyJson, statusType, sourceTagType } from '../utils';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    materialId?: string;
    canEdit?: boolean;
    canUpload?: boolean;
    canReview?: boolean;
    canPublish?: boolean;
    canDownload?: boolean;
  }>(),
  { canEdit: false, canUpload: false, canReview: false, canPublish: false, canDownload: false }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'changed'): void;
  (e: 'edit', detail: MaterialDetail): void;
  (e: 'upload', detail: MaterialDetail): void;
  (e: 'open', materialId: string): void;
  (e: 'regenerate', detail: MaterialDetail): void;
}>();

const loading = ref(false);
const loadError = ref('');
const acting = ref(false);
const detail = ref<MaterialDetail | null>(null);
const activeGroupKey = ref('');
const activeAssetId = ref('');
const infoTab = ref('tags');
const keypointsText = ref('');

const drawerSize = computed(() => (window.innerWidth < 760 ? '100%' : '1040px'));

const assets = computed(() => detail.value?.currentAssets || []);
const activeAsset = computed<MaterialAsset | undefined>(() => assets.value.find((item) => item.assetId === activeAssetId.value) || groupAssets.value[0]);
const groupAssets = computed(() =>
  assets.value.filter((asset) => assetGroupKey(asset) === activeGroupKey.value)
);
const assetGroups = computed(() => {
  const groups: { key: string; label: string; assets: MaterialAsset[] }[] = [];
  for (const asset of assets.value) {
    const key = assetGroupKey(asset);
    let group = groups.find((item) => item.key === key);
    if (!group) {
      group = { key, label: groupLabel(asset), assets: [] };
      groups.push(group);
    }
    group.assets.push(asset);
  }
  return groups;
});
const imageAssets = computed(() => assets.value.filter((asset) => !isJsonAsset(asset) && asset.url));
const previewList = computed(() => imageAssets.value.map((asset) => asset.url as string));
const previewIndex = computed(() => Math.max(0, imageAssets.value.findIndex((asset) => asset.assetId === activeAsset.value?.assetId)));

watch(activeAsset, (asset) => {
  if (asset && isJsonAsset(asset)) loadKeypoints(asset);
});
watch(() => [props.materialId, props.modelValue], ([id, visible]) => {
  if (id && visible) load();
});

const targetBrief = computed(() => {
  const raw = detail.value?.sourceRaw ? parseJson<any>(detail.value.sourceRaw, null) : null;
  return raw?.brief || raw?.targetBrief || '';
});

async function load() {
  if (!props.materialId) return;
  loading.value = true;
  loadError.value = '';
  detail.value = null;
  try {
    const res = await getMaterialDetail(props.materialId);
    detail.value = res.data;
    const firstImage = res.data.currentAssets.find((asset) => !isJsonAsset(asset));
    const cover = res.data.currentAssets.find((asset) => asset.assetId === res.data.summary.coverAssetId);
    const initial = cover || firstImage || res.data.currentAssets[0];
    if (initial) {
      activeGroupKey.value = assetGroupKey(initial);
      activeAssetId.value = initial.assetId;
      if (isJsonAsset(initial)) loadKeypoints(initial);
    }
  } catch (error: any) {
    loadError.value = error?.message || '加载素材详情失败';
  } finally {
    loading.value = false;
  }
}

function assetGroupKey(asset: MaterialAsset): string {
  if (detail.value?.summary.libraryKind === 'outfit') {
    return `${asset.mediaType}#${asset.viewIndex}`;
  }
  return asset.mediaType;
}

function groupLabel(asset: MaterialAsset): string {
  if (detail.value?.summary.libraryKind === 'outfit' && asset.mediaType === 'OUTFIT_VIEW') {
    return `视图 ${asset.viewIndex || 1}`;
  }
  return mediaLabel(asset.mediaType) || mediaLabels[asset.mediaType] || asset.mediaType;
}

function selectGroup(key: string) {
  activeGroupKey.value = key;
  const first = assets.value.find((asset) => assetGroupKey(asset) === key);
  if (first) {
    activeAssetId.value = first.assetId;
    if (isJsonAsset(first)) loadKeypoints(first);
  }
}

function isJsonAsset(asset?: MaterialAsset): boolean {
  return Boolean(asset && (asset.mediaType === 'KEYPOINTS' || asset.imageFormat === 'keypoints.json' || asset.previewKind === 'json'));
}

async function loadKeypoints(asset: MaterialAsset) {
  keypointsText.value = '';
  if (!asset.url) return;
  try {
    const response = await fetch(asset.url);
    if (!response.ok) throw new Error('fetch failed');
    keypointsText.value = await response.text();
  } catch {
    keypointsText.value = '';
  }
}

async function copy(value: string) {
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
    ElMessage.success('已复制');
  } catch {
    ElMessage.warning('浏览器未允许复制，请手动选择文本');
  }
}

async function setCover(asset: MaterialAsset) {
  if (!detail.value) return;
  try {
    const res = await setMaterialPrimary(detail.value.summary.materialId, asset.assetId);
    detail.value = res.data;
    activeAssetId.value = asset.assetId;
    ElMessage.success('封面已更新');
    emit('changed');
  } catch (error: any) {
    ElMessage.error(error?.message || '设置封面失败');
  }
}

async function downloadCurrent() {
  if (!detail.value || !activeAsset.value) return;
  try {
    const res = await getMaterialDownloadUrl(detail.value.summary.materialId, activeAsset.value.assetId);
    if (res.data) window.open(res.data, '_blank', 'noopener');
  } catch (error: any) {
    ElMessage.error(error?.message || '下载失败');
  }
}

async function approve() {
  if (!detail.value) return;
  try {
    await ElMessageBox.confirm('通过后素材将对符合授权范围的前端查询可见。确认通过并上架？', '审核通过', {
      type: 'warning',
      confirmButtonText: '通过并上架'
    });
    acting.value = true;
    const res = await reviewMaterial(detail.value.summary.materialId, { action: 'APPROVE' });
    detail.value = res.data;
    ElMessage.success('已通过并上架');
    emit('changed');
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '审核失败');
  } finally {
    acting.value = false;
  }
}

async function reject() {
  if (!detail.value) return;
  try {
    const result = await ElMessageBox.prompt('请填写驳回原因，审核员可据此重新生成或修正标签。', '驳回素材', {
      inputPlaceholder: '例如：服装部件缺失 / 疑似重复 / 标签错误',
      inputValidator: (value) => Boolean(value && value.trim()) || '请输入原因'
    });
    acting.value = true;
    const res = await reviewMaterial(detail.value.summary.materialId, { action: 'REJECT', note: result.value });
    detail.value = res.data;
    ElMessage.success('已驳回');
    emit('changed');
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '驳回失败');
  } finally {
    acting.value = false;
  }
}

async function offline() {
  if (!detail.value) return;
  try {
    await ElMessageBox.confirm('下架后前端查询不再返回该素材，历史已审核记录保留。', '下架素材', {
      type: 'warning'
    });
    acting.value = true;
    const res = await setMaterialStatus(detail.value.summary.materialId, 'OFFLINE', '审核台下架');
    detail.value = res.data;
    ElMessage.success('已下架');
    emit('changed');
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '下架失败');
  } finally {
    acting.value = false;
  }
}

function regenerate() {
  if (detail.value) emit('regenerate', detail.value);
}

defineExpose({ reload: load });
</script>

<style scoped>
.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding-right: 24px;
}
.drawer-heading {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.drawer-heading strong {
  overflow: hidden;
  color: #222831;
  font-size: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.drawer-head-actions {
  flex: none;
  display: flex;
  gap: 6px;
}
.eyebrow {
  color: #8a9199;
  font-size: 12px;
  letter-spacing: 0.02em;
}
.detail-body {
  min-height: 300px;
  padding-top: 4px;
}
.mb-12 {
  margin-bottom: 12px;
}
.mt-10 {
  margin-top: 10px;
}
.muted {
  color: #9299a2;
  font-size: 12px;
}
.status-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.image-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(360px, 0.95fr);
  gap: 18px;
  align-items: start;
}
.preview-pane {
  min-width: 0;
}
.preview-main {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 420px;
  max-height: 660px;
  overflow: hidden;
  background: #f6f7f8;
  border: 1px solid #e8ebee;
  border-radius: 6px;
}
.main-image {
  width: 100%;
  max-height: 660px;
}
.main-image :deep(.el-image__inner) {
  max-height: 660px;
  object-fit: contain;
}
.empty-preview,
.json-fallback {
  color: #8f969f;
  padding: 28px;
  font-size: 13px;
  text-align: center;
}
.json-preview {
  width: 100%;
  height: 100%;
  max-height: 660px;
  overflow: auto;
  padding: 12px 14px;
  box-sizing: border-box;
  background: #fff;
}
.json-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #55606d;
  font-size: 13px;
  margin-bottom: 8px;
}
.json-preview pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  color: #313842;
  font: 12px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
}
.large-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}
.asset-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}
.asset-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border: 1px solid #dfe4e9;
  border-radius: 5px;
  background: #fff;
  color: #47515d;
  font-size: 12px;
  cursor: pointer;
}
.asset-tab small {
  color: #9aa1a9;
}
.asset-tab.active {
  border-color: #d96b3c;
  color: #ba4d21;
  background: #fff7f2;
}
.asset-thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.asset-thumb {
  width: 66px;
  height: 88px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 4px;
  background: #f6f7f8;
  cursor: pointer;
}
.asset-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.asset-thumb.active {
  border-color: #d96b3c;
}
.thumb-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #9aa1a9;
  font-size: 11px;
}
.info-pane {
  min-width: 0;
}
.info-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}
.info-title-row h3 {
  margin: 0;
  color: #20252b;
  font-size: 18px;
  line-height: 1.45;
}
.en-title {
  margin: 5px 0 0;
  color: #7c8590;
  font-size: 13px;
}
.description {
  margin: 10px 0 0;
  color: #47515d;
  font-size: 13px;
  line-height: 1.75;
}
.description.en {
  color: #7f8791;
  font-size: 12px;
}
.detail-tabs {
  margin-top: 8px;
}
.detail-tabs :deep(.el-tabs__header) {
  margin-bottom: 12px;
}
.detail-tabs :deep(.el-tabs__content) {
  max-height: 380px;
  overflow: auto;
  padding-right: 4px;
}
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border: 1px solid #e4e8ec;
  border-radius: 4px;
  background: #fafbfc;
  color: #3f4852;
  font-size: 12px;
}
.tag-chip small {
  color: #969da6;
}
.empty-text {
  color: #9299a2;
  font-size: 13px;
  line-height: 1.7;
}
.target-block,
.prompt-block,
.quality-box {
  margin-bottom: 14px;
  padding: 10px 12px;
  border: 1px solid #e6eaee;
  border-radius: 5px;
  background: #fbFCFD;
}
.block-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #68717d;
  font-size: 12px;
  margin-bottom: 6px;
}
.target-block p {
  margin: 0;
  color: #3f4852;
  font-size: 13px;
  line-height: 1.7;
}
.prompt-block pre,
.quality-box pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  color: #4a535e;
  font: 12px/1.7 ui-monospace, SFMono-Regular, Menlo, monospace;
}
.license-box {
  color: #3f4852;
  font-size: 13px;
  line-height: 1.8;
}
.license-box p {
  margin: 6px 0;
}
.license-box a {
  color: #b5532a;
  word-break: break-all;
  font-size: 12px;
}
.license-flags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.similar-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.similar-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  border: 1px solid #e8ecf0;
  border-radius: 5px;
  background: #fff;
  text-align: left;
  cursor: pointer;
}
.similar-row img {
  width: 46px;
  height: 58px;
  object-fit: cover;
  border-radius: 3px;
  background: #f4f5f6;
}
.similar-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.similar-info strong {
  overflow: hidden;
  color: #303741;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.similar-info small {
  color: #8f969f;
  font-size: 12px;
}
.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}
.history-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #4a535e;
  font-size: 13px;
}
.history-row small {
  color: #9299a2;
  font-size: 12px;
}
.review-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #e9edf1;
}
.review-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
@media (max-width: 980px) {
  .image-layout {
    grid-template-columns: 1fr;
  }
  .preview-main {
    min-height: 300px;
  }
}
@media (max-width: 640px) {
  .drawer-head {
    align-items: flex-start;
    flex-direction: column;
    padding-right: 0;
  }
  .drawer-head-actions {
    flex-wrap: wrap;
  }
}
</style>
