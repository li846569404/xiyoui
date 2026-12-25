<template>
  <div class="plan-editor">
    <div class="editor-head">
      <div class="editor-head-left">
        <el-button link class="back-link" @click="$emit('back')">← 返回列表</el-button>
        <span class="head-label">编辑造型</span>
        <el-input
          v-model="localTitle"
          placeholder="输入造型名称（如：冬日红茶）"
          class="title-inline-input"
          maxlength="60"
        />
        <span class="draft-pill">{{ statusText }}</span>
      </div>
      <div class="editor-head-actions">
        <el-button :loading="saving" @click="saveDraft(false)">
          <el-icon class="mr-1"><Document /></el-icon>
          保存草稿
        </el-button>
        <el-button type="primary" class="ootd-primary-btn" :loading="saving" @click="saveDraft(true)">
          → 下一步，预览
        </el-button>
      </div>
    </div>

    <div v-if="replacingIndex !== null" class="replace-banner">
      <span>正在替换第 {{ replacingIndex + 1 }} 项「{{ selectedItems[replacingIndex]?.titleSnapshot }}」，请在左侧点击新素材完成替换</span>
      <el-button size="small" link @click="replacingIndex = null">取消替换</el-button>
    </div>

    <div class="editor-columns">
      <!-- 左侧 56%：选择素材 -->
      <section class="picker-card">
        <div class="panel-title">选择素材</div>
        <el-input
          v-model="searchKeyword"
          clearable
          placeholder="搜索素材名称、编码或描述关键词"
          class="picker-search"
          @keyup.enter="searchNow"
          @clear="searchNow"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <div class="picker-tabs" role="tablist">
          <button
            v-for="tab in PICKER_TABS"
            :key="tab.key"
            type="button"
            class="picker-tab"
            :class="{ active: pickerTab === tab.key }"
            @click="switchPickerTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- 二级分类快捷筛选 -->
        <div v-if="pickerTab === 'garment'" class="sub-pills">
          <button
            type="button"
            class="sub-pill"
            :class="{ active: garmentSource === 'material_outfit' }"
            @click="switchGarmentSource('material_outfit')"
          >
            平台服装库
          </button>
          <button
            type="button"
            class="sub-pill"
            :class="{ active: garmentSource === 'public_goods' }"
            @click="switchGarmentSource('public_goods')"
          >
            公开商家商品
          </button>
        </div>
        <div v-else-if="pickerTab === 'hair'" class="sub-pills">
          <button
            type="button"
            class="sub-pill"
            :class="{ active: hairSubTab === 'hair' }"
            @click="switchHairSub('hair')"
          >
            发型
          </button>
          <button
            type="button"
            class="sub-pill"
            :class="{ active: hairSubTab === 'hair_color' }"
            @click="switchHairSub('hair_color')"
          >
            发色
          </button>
        </div>
        <div v-else-if="pickerTab === 'accessory'" class="sub-pills">
          <button
            v-for="slot in ACCESSORY_SLOTS"
            :key="slot.value"
            type="button"
            class="sub-pill"
            :class="{ active: accSlotFilter === slot.value }"
            @click="switchAccSlot(slot.value)"
          >
            {{ slot.label }}
          </button>
        </div>

        <div v-loading="pickerLoading" class="picker-grid">
          <article
            v-for="cand in pickerCards"
            :key="`${cand.sourceType}:${cand.refId}`"
            class="pick-card"
            :class="{ picked: isPicked(cand) }"
            @click="togglePick(cand)"
          >
            <div class="pick-media">
              <img v-if="cand.imageUrl" :src="cand.imageUrl" :alt="cand.title" class="pick-img" loading="lazy" />
              <div v-else class="pick-empty">暂无图</div>
              <span v-if="cand.fullSet" class="fullset-tag">整套</span>
              <span class="pick-indicator" :class="{ checked: isPicked(cand) }">
                <el-icon v-if="isPicked(cand)"><Check /></el-icon>
                <el-icon v-else><Plus /></el-icon>
              </span>
            </div>
            <div class="pick-name" :title="cand.title">{{ cand.title }}</div>
          </article>
        </div>

        <el-empty v-if="!pickerLoading && pickerCards.length === 0" description="暂无可选已上架素材" :image-size="64" />

        <div v-if="pickerTotal > pickerPageSize" class="picker-pager">
          <el-pagination
            v-model:current-page="pickerPage"
            :page-size="pickerPageSize"
            layout="prev, pager, next"
            :total="pickerTotal"
            small
            background
            @current-change="loadPicker"
          />
        </div>
      </section>

      <!-- 右侧 44%：已选素材（拖拽排序、替换、删除、清空、实时校验） -->
      <section class="selected-card">
        <div class="selected-head">
          <div class="panel-title">已选素材 · {{ selectedItems.length }}</div>
          <button
            v-if="selectedItems.length > 0"
            type="button"
            class="clear-btn"
            @click="clearAll"
          >
            <el-icon><Delete /></el-icon>
            清空
          </button>
        </div>

        <div v-if="selectedItems.length === 0" class="selected-empty">
          从左侧选择服装、妆容、发型、发色或配饰，支持拖拽调整客户端展示顺序
        </div>

        <div v-else class="selected-list">
          <div
            v-for="(item, index) in selectedItems"
            :key="`${item.sourceType}:${item.refId}:${index}`"
            class="selected-row"
            :class="{ replacing: replacingIndex === index, dragging: dragIndex === index }"
            draggable="true"
            @dragstart="onDragStart(index)"
            @dragover.prevent="onDragOver(index)"
            @dragend="dragIndex = null"
          >
            <span class="drag-handle" title="拖拽排序">⋮⋮</span>
            <div class="sel-thumb-box">
              <img v-if="item.imageUrl" :src="item.imageUrl" class="sel-thumb" :alt="item.titleSnapshot" />
              <div v-else class="sel-thumb sel-thumb-empty">无</div>
            </div>
            <span class="slot-badge">{{ slotLabel(item.slotType) }}</span>
            <div class="sel-info">
              <div class="sel-name">{{ item.titleSnapshot }}</div>
              <div v-if="item.issueMessage" class="sel-issue">{{ item.issueMessage }}</div>
            </div>
            <button type="button" class="replace-btn" @click="startReplace(index)">
              <el-icon><Refresh /></el-icon>
              替换
            </button>
            <button type="button" class="remove-btn" aria-label="移除" @click="removeItem(index)">
              <el-icon><Delete /></el-icon>
            </button>
          </div>
        </div>

        <!-- 方案封面快速上传区（与清单分开保存） -->
        <div class="cover-quick-box">
          <div class="cover-quick-left">
            <img v-if="coverUrl" :src="coverUrl" class="cover-mini" alt="封面" />
            <div v-else class="cover-mini cover-mini-empty">封面</div>
            <div>
              <div class="cover-quick-title">造型画报封面</div>
              <div class="cover-quick-sub">由运营上传授权封面图，不自动消耗 AI 额度</div>
            </div>
          </div>
          <el-button size="small" plain :loading="uploadingCover" @click="coverInputRef?.click()">
            {{ coverOssId ? '更换封面' : '上传封面' }}
          </el-button>
          <input ref="coverInputRef" type="file" accept="image/jpeg,image/png,image/webp" style="display: none" @change="onCoverFile" />
        </div>

        <!-- 底部实时校验状态条 -->
        <div class="validation-banner" :class="validationIssues.length === 0 && selectedItems.length > 0 ? 'ok' : 'warn'">
          <template v-if="selectedItems.length === 0">
            <el-icon><WarningFilled /></el-icon>
            <span>请至少选择 1 项素材开始编排</span>
          </template>
          <template v-else-if="validationIssues.length === 0">
            <el-icon><CircleCheckFilled /></el-icon>
            <span>素材均已上架</span>
          </template>
          <template v-else>
            <el-icon><WarningFilled /></el-icon>
            <div class="issue-lines">
              <div v-for="(msg, idx) in validationIssues" :key="idx">{{ msg }}</div>
            </div>
          </template>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Check,
  CircleCheckFilled,
  Delete,
  Document,
  Plus,
  Refresh,
  Search,
  WarningFilled
} from '@element-plus/icons-vue';
import { searchMaterials } from '@/api/xiye/platform/material';
import {
  createStylingPlan,
  listSelectablePublicGoods,
  updateStylingPlan,
  uploadStylingPlanImage
} from '@/api/xiye/platform/styling';
import type { StylingPlanItemPayload, StylingPlanVo } from '@/api/xiye/platform/styling/types';

interface EditorItem extends StylingPlanItemPayload {
  imageUrl?: string;
  available?: boolean;
  issueMessage?: string | null;
}

interface CandidateCard {
  sourceType: 'material_outfit' | 'material_styling' | 'public_goods';
  refId: string;
  refVersion?: number;
  slotType: string;
  itemRole: 'garment' | 'styling' | 'accessory';
  fullSet?: boolean;
  title: string;
  imageOssId?: string | null;
  imageUrl?: string;
  refUsage?: string;
  extra?: Record<string, any>;
}

const props = defineProps<{
  plan: StylingPlanVo | null;
}>();

const emit = defineEmits<{
  (e: 'back'): void;
  (e: 'saved', plan: StylingPlanVo): void;
  (e: 'next', plan: StylingPlanVo): void;
}>();

const PICKER_TABS = [
  { key: 'garment', label: '服装' },
  { key: 'makeup', label: '妆容' },
  { key: 'hair', label: '发型' },
  { key: 'accessory', label: '配饰' }
] as const;

const ACCESSORY_SLOTS = [
  { value: '', label: '全部' },
  { value: 'earring', label: '耳饰' },
  { value: 'bag', label: '包袋' },
  { value: 'necklace', label: '项链' },
  { value: 'glasses', label: '眼镜' },
  { value: 'hair_accessory', label: '发饰' },
  { value: 'hat', label: '帽子' },
  { value: 'hand_jewelry', label: '手饰' }
];

const SLOT_LABEL_MAP: Record<string, string> = {
  top: '上装',
  bottom: '下装',
  dress: '连衣裙',
  outerwear: '外套',
  shoes: '鞋履',
  outfit_set: '整套',
  bag: '包袋',
  earring: '耳饰',
  necklace: '项链',
  glasses: '眼镜',
  hair_accessory: '发饰',
  hat: '帽子',
  hand_jewelry: '手饰',
  makeup: '妆容',
  lip: '唇色',
  eye: '眼妆',
  blush: '腮红',
  hair: '发型',
  hair_color: '发色'
};

const localPlanId = ref<string | null>(null);
const localTitle = ref('');
const localTitleEn = ref('');
const coverOssId = ref<string | null>(null);
const coverUrl = ref('');
const optimisticLock = ref<number | undefined>(undefined);
const selectedItems = ref<EditorItem[]>([]);
const saving = ref(false);
const uploadingCover = ref(false);
const coverInputRef = ref<HTMLInputElement | null>(null);

const pickerTab = ref<'garment' | 'makeup' | 'hair' | 'accessory'>('accessory');
const garmentSource = ref<'material_outfit' | 'public_goods'>('material_outfit');
const hairSubTab = ref<'hair' | 'hair_color'>('hair');
const accSlotFilter = ref('');
const searchKeyword = ref('');
const pickerPage = ref(1);
const pickerPageSize = 6;
const pickerTotal = ref(0);
const pickerCards = ref<CandidateCard[]>([]);
const pickerLoading = ref(false);

const replacingIndex = ref<number | null>(null);
const dragIndex = ref<number | null>(null);

const statusText = computed(() => {
  if (!props.plan) return '草稿';
  const map: Record<string, string> = {
    DRAFT: '草稿',
    PENDING_REVIEW: '待审核',
    APPROVED: '已过审',
    REJECTED: '已驳回'
  };
  return map[props.plan.auditStatus] || '草稿';
});

const validationIssues = computed(() => {
  const issues: string[] = [];
  const seenMutex = new Set<string>();
  for (const item of selectedItems.value) {
    if (item.available === false) {
      issues.push(`「${item.titleSnapshot}」${item.issueMessage || '已下架或版本过期'}`);
    }
    if (item.itemRole === 'styling' || item.itemRole === 'accessory') {
      const k = `${item.itemRole}:${item.slotType}`;
      if (seenMutex.has(k)) {
        issues.push(`存在重复的「${slotLabel(item.slotType)}」互斥项，请替换或移除`);
      }
      seenMutex.add(k);
    }
  }
  return issues;
});

function slotLabel(slot: string) {
  return SLOT_LABEL_MAP[slot] || slot;
}

function hydrateFromPlan(plan: StylingPlanVo | null) {
  localPlanId.value = plan?.planId || null;
  localTitle.value = plan?.title || '';
  localTitleEn.value = plan?.titleEn || '';
  coverOssId.value = plan?.coverOssId || null;
  coverUrl.value = plan?.coverUrl || '';
  optimisticLock.value = plan?.optimisticLock;
  selectedItems.value = (plan?.items || []).map((it, idx) => ({
    sourceType: it.sourceType,
    refId: it.refId,
    refVersion: it.refVersion,
    slotType: it.slotType,
    itemRole: it.itemRole,
    fullSet: it.fullSet,
    titleSnapshot: it.title,
    imageOssId: it.imageOssId,
    imageUrl: it.imageUrl,
    refUsage: it.refUsage,
    extra: it.extra,
    sortOrder: idx,
    available: it.available,
    issueMessage: it.issueMessage
  }));
  replacingIndex.value = null;
}

async function loadPicker() {
  pickerLoading.value = true;
  try {
    if (pickerTab.value === 'garment') {
      if (garmentSource.value === 'public_goods') {
        const res = await listSelectablePublicGoods(searchKeyword.value.trim() || undefined);
        const all = res.data || [];
        pickerTotal.value = all.length;
        const start = (pickerPage.value - 1) * pickerPageSize;
        pickerCards.value = all.slice(start, start + pickerPageSize).map(g => ({
          sourceType: 'public_goods',
          refId: g.refId,
          refVersion: 1,
          slotType: g.slotType || 'top',
          itemRole: g.itemRole || 'garment',
          fullSet: false,
          title: g.title,
          imageOssId: g.imageOssId,
          imageUrl: g.imageUrl,
          refUsage: 'product_ref',
          extra: { storeId: g.storeId, storeName: g.storeName, price: g.price }
        }));
      } else {
        const res = await searchMaterials({
          kind: 'outfit',
          status: 'PUBLISHED',
          keyword: searchKeyword.value.trim() || undefined,
          pageNum: pickerPage.value,
          pageSize: pickerPageSize,
          sort: 'sort',
          includeFacets: false
        });
        const data = res.data;
        pickerTotal.value = Number(data?.total || 0);
        pickerCards.value = (data?.rows || []).map(m => ({
          sourceType: 'material_outfit',
          refId: m.materialId,
          refVersion: m.version || 1,
          slotType: 'outfit_set',
          itemRole: 'garment',
          fullSet: true,
          title: m.title,
          imageUrl: m.coverThumbUrl || m.coverUrl,
          refUsage: 'product_ref'
        }));
      }
      return;
    }

    const stylingType =
      pickerTab.value === 'makeup'
        ? 'makeup'
        : pickerTab.value === 'hair'
          ? hairSubTab.value
          : 'accessory';

    const res = await searchMaterials({
      kind: 'styling',
      status: 'PUBLISHED',
      stylingType,
      stylingSubType: pickerTab.value === 'accessory' && accSlotFilter.value ? accSlotFilter.value : undefined,
      keyword: searchKeyword.value.trim() || undefined,
      pageNum: pickerPage.value,
      pageSize: pickerPageSize,
      sort: 'updated',
      includeFacets: false
    });
    const data = res.data;
    pickerTotal.value = Number(data?.total || 0);
    pickerCards.value = (data?.rows || []).map(m => {
      const ext = m.stylingExt;
      const isAcc = ext?.stylingType === 'accessory';
      const slot = isAcc
        ? ext?.subType || 'earring'
        : ext?.stylingType === 'makeup'
          ? ext?.subType === 'full_makeup' || !ext?.subType
            ? 'makeup'
            : ext.subType
          : ext?.stylingType || 'hair';
      return {
        sourceType: 'material_styling',
        refId: m.materialId,
        refVersion: m.version || 1,
        slotType: slot,
        itemRole: isAcc ? 'accessory' : 'styling',
        fullSet: false,
        title: m.title,
        imageUrl: m.productRefUrl || m.coverThumbUrl || m.coverUrl,
        refUsage: ext?.refUsage || (isAcc ? 'product_ref' : 'text_only')
      };
    });
  } finally {
    pickerLoading.value = false;
  }
}

function switchPickerTab(tab: 'garment' | 'makeup' | 'hair' | 'accessory') {
  pickerTab.value = tab;
  pickerPage.value = 1;
  void loadPicker();
}

function switchGarmentSource(src: 'material_outfit' | 'public_goods') {
  garmentSource.value = src;
  pickerPage.value = 1;
  void loadPicker();
}

function switchHairSub(sub: 'hair' | 'hair_color') {
  hairSubTab.value = sub;
  pickerPage.value = 1;
  void loadPicker();
}

function switchAccSlot(slot: string) {
  accSlotFilter.value = slot;
  pickerPage.value = 1;
  void loadPicker();
}

function searchNow() {
  pickerPage.value = 1;
  void loadPicker();
}

function isPicked(cand: CandidateCard) {
  return selectedItems.value.some(i => i.sourceType === cand.sourceType && i.refId === cand.refId);
}

function togglePick(cand: CandidateCard) {
  const newItem: EditorItem = {
    sourceType: cand.sourceType,
    refId: cand.refId,
    refVersion: cand.refVersion,
    slotType: cand.slotType,
    itemRole: cand.itemRole,
    fullSet: cand.fullSet,
    titleSnapshot: cand.title,
    imageOssId: cand.imageOssId,
    imageUrl: cand.imageUrl,
    refUsage: cand.refUsage,
    extra: cand.extra,
    available: true
  };

  if (replacingIndex.value !== null) {
    selectedItems.value.splice(replacingIndex.value, 1, newItem);
    replacingIndex.value = null;
    ElMessage.success(`已替换为「${cand.title}」`);
    return;
  }

  const existingIdx = selectedItems.value.findIndex(i => i.sourceType === cand.sourceType && i.refId === cand.refId);
  if (existingIdx >= 0) {
    selectedItems.value.splice(existingIdx, 1);
    return;
  }
  // 互斥部位自动提示替换
  if (cand.itemRole === 'styling' || cand.itemRole === 'accessory') {
    const conflictIdx = selectedItems.value.findIndex(
      i => i.itemRole === cand.itemRole && i.slotType === cand.slotType
    );
    if (conflictIdx >= 0) {
      const oldName = selectedItems.value[conflictIdx].titleSnapshot;
      selectedItems.value.splice(conflictIdx, 1, newItem);
      ElMessage.info(`已用「${cand.title}」替换同部位的「${oldName}」`);
      return;
    }
  }
  selectedItems.value.push(newItem);
}

function startReplace(index: number) {
  replacingIndex.value = index;
  const item = selectedItems.value[index];
  if (item.itemRole === 'garment') switchPickerTab('garment');
  else if (item.itemRole === 'accessory') switchPickerTab('accessory');
  else if (item.slotType === 'hair' || item.slotType === 'hair_color') {
    hairSubTab.value = item.slotType === 'hair_color' ? 'hair_color' : 'hair';
    switchPickerTab('hair');
  } else switchPickerTab('makeup');
}

function removeItem(index: number) {
  selectedItems.value.splice(index, 1);
  if (replacingIndex.value === index) replacingIndex.value = null;
}

function clearAll() {
  selectedItems.value = [];
  replacingIndex.value = null;
}

function onDragStart(index: number) {
  dragIndex.value = index;
}

function onDragOver(overIndex: number) {
  if (dragIndex.value === null || dragIndex.value === overIndex) return;
  const [moved] = selectedItems.value.splice(dragIndex.value, 1);
  selectedItems.value.splice(overIndex, 0, moved);
  dragIndex.value = overIndex;
}

async function onCoverFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  uploadingCover.value = true;
  try {
    const res = await uploadStylingPlanImage(file);
    coverOssId.value = res.data.ossId;
    coverUrl.value = res.data.previewUrl;
    ElMessage.success('封面图已上传');
  } catch (err: any) {
    ElMessage.error(err?.message || '封面上传失败');
  } finally {
    uploadingCover.value = false;
  }
}

async function saveDraft(goNext: boolean) {
  if (!localTitle.value.trim()) {
    ElMessage.warning('请先填写造型名称');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      title: localTitle.value.trim(),
      titleEn: localTitleEn.value || undefined,
      coverOssId: coverOssId.value,
      optimisticLock: optimisticLock.value,
      items: selectedItems.value.map((item, idx) => ({
        sourceType: item.sourceType,
        refId: item.refId,
        refVersion: item.refVersion,
        slotType: item.slotType,
        itemRole: item.itemRole,
        fullSet: item.fullSet,
        titleSnapshot: item.titleSnapshot,
        imageOssId: item.imageOssId,
        refUsage: item.refUsage,
        extra: item.extra,
        sortOrder: idx
      }))
    };
    const res = localPlanId.value
      ? await updateStylingPlan(localPlanId.value, payload)
      : await createStylingPlan(payload);
    const saved = res.data;
    hydrateFromPlan(saved);
    ElMessage.success(goNext ? '草稿已保存，进入预览与发布' : '造型草稿已保存');
    emit('saved', saved);
    if (goNext) emit('next', saved);
  } catch (err: any) {
    ElMessage.error(err?.message || '保存失败');
  } finally {
    saving.value = false;
  }
}

watch(
  () => props.plan,
  val => hydrateFromPlan(val),
  { immediate: true }
);

onMounted(() => {
  void loadPicker();
});
</script>

<style scoped lang="scss">
.plan-editor {
  padding: 16px 20px 24px;
  background: #f6f7f9;
  min-height: calc(100vh - 112px);
}

.editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.editor-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.back-link {
  color: #52525b;
  padding: 0;
}

.head-label {
  font-size: 20px;
  font-weight: 700;
  color: #18181b;
}

.title-inline-input {
  width: 210px;
  font-weight: 600;
}

.draft-pill {
  background: #e4e4e7;
  color: #52525b;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.editor-head-actions {
  display: flex;
  gap: 10px;
}

.ootd-primary-btn {
  --el-button-bg-color: #de4934;
  --el-button-border-color: #de4934;
  --el-button-hover-bg-color: #c93d29;
  --el-button-hover-border-color: #c93d29;
}

.replace-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  color: #9a3412;
  padding: 8px 14px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 13px;
}

.editor-columns {
  display: grid;
  grid-template-columns: 56% 1fr;
  gap: 16px;
  align-items: start;
}

.picker-card,
.selected-card {
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  padding: 16px;
}

.panel-title {
  font-size: 15px;
  font-weight: 700;
  color: #18181b;
}

.picker-search {
  margin-top: 12px;
}

.picker-tabs {
  display: flex;
  gap: 20px;
  border-bottom: 1px solid #eceef2;
  margin-top: 12px;
}

.picker-tab {
  border: none;
  background: transparent;
  padding: 8px 2px;
  font-size: 14px;
  font-weight: 500;
  color: #52525b;
  cursor: pointer;
  position: relative;

  &.active {
    color: #de4934;
    font-weight: 700;

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 2px;
      background: #de4934;
    }
  }
}

.sub-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.sub-pill {
  border: 1px solid #e4e4e7;
  background: #fafafa;
  color: #52525b;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;

  &.active {
    background: #fff5f3;
    border-color: #de4934;
    color: #de4934;
    font-weight: 600;
  }
}

.picker-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
  min-height: 280px;
}

.pick-card {
  border: 1px solid #eceef2;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s;

  &:hover {
    border-color: #d4d4d8;
  }

  &.picked {
    border-color: #de4934;
    box-shadow: 0 0 0 1px #de4934;
  }
}

.pick-media {
  position: relative;
  aspect-ratio: 1 / 1;
  background: #ece7e0;
  overflow: hidden;
}

.pick-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pick-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a1a1aa;
  font-size: 12px;
}

.fullset-tag {
  position: absolute;
  left: 6px;
  top: 6px;
  background: rgba(24, 24, 27, 0.72);
  color: #fff;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
}

.pick-indicator {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.92);
  color: #52525b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;

  &.checked {
    background: #de4934;
    color: #fff;
  }
}

.pick-name {
  padding: 8px 6px;
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  color: #18181b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.picker-pager {
  display: flex;
  justify-content: center;
  margin-top: 14px;
}

.selected-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.clear-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #71717a;
  font-size: 13px;
  cursor: pointer;

  &:hover {
    color: #de4934;
  }
}

.selected-empty {
  padding: 40px 16px;
  text-align: center;
  color: #8c8c94;
  font-size: 13px;
  border: 1px dashed #e4e4e7;
  border-radius: 8px;
}

.selected-list {
  display: flex;
  flex-direction: column;
}

.selected-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 4px;
  border-bottom: 1px solid #f0f1f4;

  &.replacing {
    background: #fff7ed;
    border-radius: 6px;
  }

  &.dragging {
    opacity: 0.5;
  }
}

.drag-handle {
  color: #a1a1aa;
  cursor: grab;
  font-size: 14px;
  user-select: none;
  padding: 0 2px;
}

.sel-thumb-box {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  overflow: hidden;
  background: #f2efea;
  flex-shrink: 0;
}

.sel-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sel-thumb-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #a1a1aa;
}

.slot-badge {
  background: #f4f4f5;
  color: #52525b;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.sel-info {
  flex: 1;
  min-width: 0;
}

.sel-name {
  font-size: 14px;
  font-weight: 600;
  color: #18181b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sel-issue {
  font-size: 11px;
  color: #dc2626;
  margin-top: 2px;
}

.replace-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid #e4e4e7;
  background: #fff;
  color: #3f3f46;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;

  &:hover {
    border-color: #de4934;
    color: #de4934;
  }
}

.remove-btn {
  border: none;
  background: transparent;
  color: #8c8c94;
  cursor: pointer;
  padding: 4px;

  &:hover {
    color: #dc2626;
  }
}

.cover-quick-box {
  margin-top: 14px;
  padding: 10px 12px;
  background: #fafafa;
  border: 1px solid #eceef2;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.cover-quick-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cover-mini {
  width: 40px;
  height: 50px;
  border-radius: 4px;
  object-fit: cover;
  background: #e4e4e7;
}

.cover-mini-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #71717a;
}

.cover-quick-title {
  font-size: 13px;
  font-weight: 600;
  color: #18181b;
}

.cover-quick-sub {
  font-size: 11px;
  color: #71717a;
}

.validation-banner {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 8px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;

  &.ok {
    background: #eefbf1;
    color: #1f7a38;
  }

  &.warn {
    background: #fef3c7;
    color: #92400e;
  }
}

.issue-lines {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

@media (max-width: 1024px) {
  .editor-columns {
    grid-template-columns: 1fr;
  }
}
</style>
