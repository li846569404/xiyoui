<template>
  <div class="material-page">
    <PlatformPageHeader
      :title="pageTitle"
      :description="pageDescription"
    >
      <template #meta>
        <span class="result-meta">共 {{ total }} 条已匹配素材</span>
        <span v-if="activeFilterChips.length" class="result-meta">已选 {{ activeFilterChips.length }} 个条件</span>
      </template>
      <template #actions>
        <el-button icon="Refresh" :loading="loading" @click="load">刷新</el-button>
        <el-button v-if="canEdit" type="primary" icon="Plus" @click="openCreate">新增素材</el-button>
      </template>
    </PlatformPageHeader>

    <section class="search-bar" aria-label="素材检索">
      <el-input
        v-model="query.keyword"
        clearable
        prefix-icon="Search"
        placeholder="搜索编号、中英文标题、描述或标签别名"
        class="keyword-input"
        @input="onKeywordInput"
        @keyup.enter="applyQueryChange"
        @clear="applyQueryChange"
      />
      <div class="search-actions">
        <el-select v-model="query.sort" style="width: 128px" @change="applyQueryChange">
          <el-option label="来源顺序" value="source" />
          <el-option label="运营排序" value="sort" />
          <el-option label="最近更新" value="updated" />
          <el-option label="标题" value="title" />
        </el-select>
        <el-radio-group v-model="viewMode" size="small" aria-label="展示方式">
          <el-radio-button label="grid"><el-icon><Grid /></el-icon></el-radio-button>
          <el-radio-button label="table"><el-icon><List /></el-icon></el-radio-button>
        </el-radio-group>
        <el-popover v-model:visible="managerVisible" placement="bottom-end" :width="330" trigger="click">
          <template #reference>
            <el-badge :is-dot="hasManagerFilter" :offset="[-2, 2]">
              <el-button icon="Filter">管理筛选</el-button>
            </el-badge>
          </template>
          <div class="manager-panel">
            <div class="manager-title">管理筛选</div>
            <el-form label-position="top" size="small">
              <el-form-item label="上下架状态">
                <el-select v-model="query.status" clearable placeholder="全部状态" style="width: 100%" @change="applyQueryChange">
                  <el-option v-for="(name, value) in materialStatusOptions" :key="value" :label="name" :value="value" />
                </el-select>
              </el-form-item>
              <el-form-item label="来源">
                <el-select v-model="query.sourceType" clearable placeholder="全部来源" style="width: 100%" @change="applyQueryChange">
                  <el-option label="官方开源包" value="OPEN_PACK" />
                  <el-option label="自有 / 已授权" value="OWN_AUTHORIZED" />
                  <el-option label="AI 原创" value="AI_ORIGINAL" />
                </el-select>
              </el-form-item>
              <el-form-item label="质量状态">
                <el-select v-model="query.qualityStatus" clearable placeholder="全部" style="width: 100%" @change="applyQueryChange">
                  <el-option label="通过" value="PASSED" />
                  <el-option label="疑似重复" value="DUPLICATE_SUSPECT" />
                  <el-option label="未通过" value="FAILED" />
                  <el-option label="未检查" value="NOT_CHECKED" />
                </el-select>
              </el-form-item>
              <el-form-item label="缺失字段">
                <el-select v-model="query.missing" clearable placeholder="不限" style="width: 100%" @change="applyQueryChange">
                  <el-option
                    v-for="item in missingOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="测试替身">
                <el-switch v-model="query.includeTest" active-text="包含" inactive-text="不包含" @change="applyQueryChange" />
              </el-form-item>
              <el-form-item label="来源批次 ID">
                <el-input v-model="query.sourceBatchId" clearable placeholder="导入或生成批次 ID" @change="applyQueryChange" />
              </el-form-item>
            </el-form>
            <div class="manager-footer">
              <el-button size="small" @click="resetManager">清空管理筛选</el-button>
            </div>
          </div>
        </el-popover>
        <el-button icon="Delete" :disabled="!activeFilterChips.length" @click="clearAllFilters">清除全部</el-button>
      </div>
    </section>

    <section v-if="topGroups.length" class="top-facets" aria-label="顶部筛选">
      <div v-for="group in topGroups" :key="group.key" class="top-row">
        <span class="top-label">{{ group.name }}</span>
        <div class="top-options">
          <button class="chip" :class="{ active: !(query.filters[group.key] || []).length }" @click="clearGroup(group.key)">
            不限
          </button>
          <button
            v-for="option in visibleTopOptions(group)"
            :key="option.code"
            class="chip"
            :class="{ active: (query.filters[group.key] || []).includes(option.code) }"
            :title="option.label"
            @click="selectTop(group, option.code)"
          >
            {{ option.label }}
            <small>{{ option.count }}</small>
          </button>
        </div>
      </div>
    </section>

    <section v-if="activeFilterChips.length" class="active-filters" aria-label="当前条件">
      <span class="active-label">当前条件</span>
      <button v-for="chip in activeFilterChips" :key="chip.key + chip.code" class="active-chip" @click="removeFilterCode(chip.key, chip.code)">
        <span v-if="chip.group">{{ chip.group }} · </span>{{ chip.label }}
        <el-icon><Close /></el-icon>
      </button>
    </section>

    <section class="library-layout">
      <aside class="filter-sidebar" aria-label="筛选条件">
        <div class="sidebar-head">
          <div>
            <strong>筛选</strong>
            <span class="muted">{{ total }} 条结果</span>
          </div>
          <el-button v-if="activeFilterChips.length" size="small" text @click="clearAllFilters">清除全部</el-button>
        </div>
        <div class="sidebar-tools">
          <el-checkbox v-model="showZeroOptions" size="small">显示 0 结果选项</el-checkbox>
        </div>
        <div v-if="!sidebarGroups.length" class="empty-filter">暂无可用筛选组</div>
        <div v-for="group in sidebarGroups" :key="group.key" class="facet-group">
          <div class="facet-head" @click="toggleGroup(group.key)">
            <span class="facet-title">{{ group.name }}</span>
            <span class="facet-selected">{{ (query.filters[group.key] || []).length || '' }}</span>
            <el-icon class="facet-arrow" :class="{ collapsed: collapsedGroups[group.key] }"><ArrowDown /></el-icon>
          </div>
          <div v-show="!collapsedGroups[group.key]" class="facet-body">
            <div v-if="(group.options.length > 12) || groupSearch[group.key]" class="group-search">
              <el-input
                v-model="groupSearch[group.key]"
                size="small"
                clearable
                prefix-icon="Search"
                placeholder="组内搜索"
              />
            </div>
            <div class="facet-options">
              <button
                v-for="option in visibleSidebarOptions(group)"
                :key="option.code"
                class="facet-option"
                :class="{ active: (query.filters[group.key] || []).includes(option.code), child: !!option.parentCode }"
                @click="toggleFilter(group.key, option.code)"
              >
                <span class="option-mark">{{ (query.filters[group.key] || []).includes(option.code) ? '✓' : '' }}</span>
                <span class="option-name">{{ option.label }}</span>
                <small>{{ option.count }}</small>
              </button>
            </div>
            <el-button
              v-if="expandedLimitNeeded(group)"
              size="small"
              text
              type="primary"
              class="more-button"
              @click="toggleExpand(group.key)"
            >
              {{ expandedGroups[group.key] ? '收起' : `显示全部 ${filteredOptions(group).length} 项` }}
            </el-button>
            <div v-if="(query.filters[group.key] || []).length" class="facet-clear">
              <el-button size="small" text type="primary" @click="clearGroup(group.key)">清除本组</el-button>
            </div>
          </div>
        </div>
      </aside>

      <div class="result-area">
        <div v-if="selectedIds.length" class="batch-bar">
          <span>已选择 <strong>{{ selectedIds.length }}</strong> 条素材</span>
          <div class="batch-actions">
            <el-button v-if="canBatch" size="small" type="primary" @click="batchVisible = true">批量打标</el-button>
            <el-button size="small" @click="selectedIds = []">清空选择</el-button>
          </div>
        </div>

        <div v-if="loadError" class="error-state" role="alert">
          <span>{{ loadError }}</span>
          <el-button size="small" @click="load">重试</el-button>
        </div>

        <template v-if="viewMode === 'grid'">
          <div v-if="rows.length" class="material-grid" v-loading="loading">
            <article
              v-for="row in rows"
              :key="row.materialId"
              class="material-card"
              @click="openDetail(row.materialId)"
            >
              <div class="card-media">
                <el-image
                  v-if="row.coverThumbUrl || row.coverUrl"
                  :src="row.coverThumbUrl || row.coverUrl"
                  fit="contain"
                  lazy
                  class="card-image"
                />
                <div v-else class="image-empty">无图</div>
                <el-checkbox
                  class="card-check"
                  :model-value="selectedIds.includes(row.materialId)"
                  @click.stop
                  @change="(checked) => toggleSelected(row.materialId, checked as boolean)"
                />
                <el-tag class="card-status" :type="statusType(row.status)" size="small">{{ label(row.status) }}</el-tag>
                <el-tag v-if="row.isTest" class="card-test" type="warning" size="small">测试</el-tag>
              </div>
              <div class="card-body">
                <div class="card-title" :title="row.title">{{ row.title }}</div>
                <div class="card-sub">
                  <span class="mono">{{ row.externalId }}</span>
                  <span>{{ row.version ? `v${row.version}` : '' }}</span>
                  <span v-if="row.currentAssetCount">{{ row.currentAssetCount }} 文件</span>
                </div>
                <div class="card-tags">
                  <span v-for="tag in (row.tags || []).slice(0, 3)" :key="tag.code">{{ tag.label }}</span>
                  <span v-if="(row.tags || []).length > 3" class="more-tag">+{{ (row.tags || []).length - 3 }}</span>
                </div>
                <div class="card-foot">
                  <span :class="['source-pill', row.sourceType]">{{ label(row.sourceType) }}</span>
                  <span v-if="row.qualityStatus === 'DUPLICATE_SUSPECT'" class="warn-text">疑似重复</span>
                </div>
              </div>
            </article>
          </div>
          <div v-else-if="!loading" class="empty-result">
            <div class="empty-icon"><el-icon><Picture /></el-icon></div>
            <strong>没有匹配的素材</strong>
            <span>调整关键词或条件，或清除当前筛选。</span>
            <el-button v-if="activeFilterChips.length" size="small" @click="clearAllFilters">清除全部筛选</el-button>
          </div>
        </template>

        <el-table
          v-else
          v-loading="loading"
          :data="rows"
          class="compact-table"
          row-key="materialId"
          @row-click="(row) => openDetail(row.materialId)"
        >
          <el-table-column width="42">
            <template #default="{ row }">
              <el-checkbox
                :model-value="selectedIds.includes(row.materialId)"
                @click.stop
                @change="(checked) => toggleSelected(row.materialId, checked as boolean)"
              />
            </template>
          </el-table-column>
          <el-table-column label="素材" min-width="270">
            <template #default="{ row }">
              <div class="table-material">
                <img v-if="row.coverThumbUrl || row.coverUrl" :src="row.coverThumbUrl || row.coverUrl" alt="" />
                <div v-else class="table-no-image">无图</div>
                <div class="table-material-text">
                  <strong>{{ row.title }}</strong>
                  <span class="mono">{{ row.externalId }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="标签" min-width="170">
            <template #default="{ row }">
              <span class="table-tags">{{ (row.tags || []).slice(0, 3).map((tag) => tag.label).join(' · ') || '未标注' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="来源" width="120">
            <template #default="{ row }"><span class="source-pill" :class="row.sourceType">{{ label(row.sourceType) }}</span></template>
          </el-table-column>
          <el-table-column label="版本" width="76">
            <template #default="{ row }">v{{ row.version || 1 }}</template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }"><el-tag :type="statusType(row.status)" size="small">{{ label(row.status) }}</el-tag></template>
          </el-table-column>
          <el-table-column label="操作" width="92" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click.stop="openDetail(row.materialId)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div v-if="total > 0" class="pagination-wrap">
          <span class="muted">每页 {{ pageSize }} 条</span>
          <el-pagination
            v-model:current-page="query.pageNum"
            :page-size="pageSize"
            :total="total"
            layout="prev, pager, next"
            background
            @current-change="load"
          />
        </div>
      </div>
    </section>

    <MaterialDetailDrawer
      ref="detailDrawerRef"
      v-model="detailVisible"
      :material-id="detailId"
      :can-edit="canEdit"
      :can-upload="canUpload"
      :can-review="canReview"
      :can-publish="canPublish"
      :can-download="canDownload"
      @changed="onDetailChanged"
      @edit="openEdit"
      @upload="openUpload"
      @open="openDetail"
      @regenerate="handleRegenerate"
    />
    <MaterialEditDrawer
      v-model="editVisible"
      :material-id="editId"
      :kind="kind"
      @saved="onEditSaved"
    />
    <MaterialUploadDialog
      v-model="uploadVisible"
      :material-id="uploadMaterialId"
      :detail="uploadDetail"
      @uploaded="onUploaded"
    />
    <MaterialBatchDialog
      v-model="batchVisible"
      :selected-ids="selectedIds"
      :kind="kind"
      @applied="onBatchApplied"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowDown, Close, Grid, List, Picture } from '@element-plus/icons-vue';
import auth from '@/plugins/auth';
import PlatformPageHeader from '../../components/PlatformPageHeader.vue';
import MaterialDetailDrawer from './MaterialDetailDrawer.vue';
import MaterialEditDrawer from './MaterialEditDrawer.vue';
import MaterialUploadDialog from './MaterialUploadDialog.vue';
import MaterialBatchDialog from './MaterialBatchDialog.vue';
import { getMaterialDetail, regenerateMaterial, searchMaterials } from '@/api/xiye/platform/material';
import type {
  MaterialCard,
  MaterialDetail,
  MaterialFacetGroup,
  MaterialFacetOption,
  MaterialKind,
  MaterialSearchResult
} from '@/api/xiye/platform/material/types';
import { label, sourceLabels, statusLabels, statusType } from '../utils';

const props = defineProps<{ kind: MaterialKind }>();
const route = useRoute();
const router = useRouter();

const canEdit = computed(() => auth.hasPermi('xiye:material:edit'));
const canUpload = computed(() => auth.hasPermi('xiye:material:upload'));
const canBatch = computed(() => auth.hasPermi('xiye:material:batch'));
const canReview = computed(() => auth.hasPermi('xiye:material:review'));
const canPublish = computed(() => auth.hasPermi('xiye:material:publish'));
const canDownload = computed(() => auth.hasPermi('xiye:material:download'));

const pageTitle = computed(() => (props.kind === 'pose' ? '姿势库' : '服装库'));
const pageDescription = computed(() =>
  props.kind === 'pose'
    ? '管理公共姿势白模、线稿、骨架、关键点与构图版本；按体态、动作、机位、性别定位版本。'
    : '管理整套穿搭参考图；按大类、场合、地域、时代、身份、风格与季节筛选。'
);

const query = reactive({
  keyword: '',
  sort: 'source',
  status: '',
  sourceType: '',
  qualityStatus: '',
  missing: '',
  includeTest: false,
  sourceBatchId: '',
  pageNum: 1,
  filters: {} as Record<string, string[]>
});
const pageSize = 48;
const rows = ref<MaterialCard[]>([]);
const facets = ref<MaterialFacetGroup[]>([]);
const total = ref(0);
const loading = ref(false);
const loadError = ref('');
const viewMode = ref<'grid' | 'table'>('grid');
const selectedIds = ref<string[]>([]);
const showZeroOptions = ref(false);
const managerVisible = ref(false);
const groupSearch = reactive<Record<string, string>>({});
const expandedGroups = reactive<Record<string, boolean>>({});
const collapsedGroups = reactive<Record<string, boolean>>({});
let keywordTimer: ReturnType<typeof setTimeout> | undefined;
let requestSequence = 0;

const detailVisible = ref(false);
const detailId = ref('');
const detailDrawerRef = ref<any>(null);
const editVisible = ref(false);
const editId = ref<string>();
const editMode = ref<'create' | 'edit'>('edit');
const uploadVisible = ref(false);
const uploadMaterialId = ref('');
const uploadDetail = ref<MaterialDetail>();
const batchVisible = ref(false);

const materialStatusOptions: Record<string, string> = {
  DRAFT: statusLabels.DRAFT,
  PENDING_REVIEW: statusLabels.PENDING_REVIEW,
  PUBLISHED: statusLabels.PUBLISHED,
  REJECTED: statusLabels.REJECTED,
  OFFLINE: statusLabels.OFFLINE,
  ARCHIVED: statusLabels.ARCHIVED
};

const topGroups = computed(() =>
  (facets.value || [])
    .filter((group) => group.displayScope === 'top')
    .filter((group) => !(props.kind === 'pose' && group.key === 'subfamily' && !selectedFamily.value))
);
const sidebarGroups = computed(() =>
  (facets.value || [])
    .filter((group) => group.displayScope !== 'top')
    .filter((group) => {
      if (showZeroOptions.value || (query.filters[group.key] || []).length) return true;
      return (group.options || []).some((option) => option.count > 0);
    })
);
const selectedFamily = computed(() => (query.filters.family || [])[0] || '');
const selectedFamilyOption = computed(() =>
  (facets.value || []).flatMap((group) => group.options || []).find((option) => option.code === selectedFamily.value)
);
const hasManagerFilter = computed(
  () => Boolean(query.status || query.sourceType || query.qualityStatus || query.missing || query.includeTest || query.sourceBatchId)
);

const missingOptions = computed(() => {
  const groups = (facets.value || [])
    .map((group) => ({ value: group.key, label: group.name }))
    .toSorted((a, b) => a.label.localeCompare(b.label));
  return [
    ...groups,
    { value: 'titleEn', label: '英文标题' },
    { value: 'description', label: '中文描述' },
    { value: 'descriptionEn', label: '英文描述' },
    { value: 'prompt', label: '提示词' }
  ];
});

const activeFilterChips = computed(() => {
  const optionLabels = new Map<string, { label: string; group: string }>();
  for (const group of facets.value || []) {
    for (const option of group.options || []) {
      optionLabels.set(`${group.key}:${option.code}`, { label: option.label, group: group.name });
    }
  }
  const chips: { key: string; code: string; label: string; group: string }[] = [];
  for (const [groupKey, codes] of Object.entries(query.filters || {})) {
    for (const code of codes || []) {
      const info = optionLabels.get(`${groupKey}:${code}`);
      chips.push({ key: groupKey, code, label: info?.label || code, group: info?.group || groupKey });
    }
  }
  if (query.keyword) chips.push({ key: 'keyword', code: query.keyword, label: `搜索：${query.keyword}`, group: '' });
  return chips;
});

function visibleTopOptions(group: MaterialFacetGroup): MaterialFacetOption[] {
  const options = group.options || [];
  if (props.kind === 'pose' && group.key === 'subfamily') {
    const familyCodes = new Set(
      (facets.value || []).flatMap((item) => item.options || [])
        .filter((option) => option.code === selectedFamily.value)
        .map((option) => option.code)
    );
    if (!familyCodes.size) return [];
    return options.filter((option) => option.parentCode && familyCodes.has(option.parentCode));
  }
  return options;
}

function filteredOptions(group: MaterialFacetGroup): MaterialFacetOption[] {
  const selected = query.filters[group.key] || [];
  const search = (groupSearch[group.key] || '').trim().toLowerCase();
  return (group.options || []).filter((option) => {
    if (!showZeroOptions.value && option.count === 0 && !selected.includes(option.code)) return false;
    if (search && !option.label.toLowerCase().includes(search)) return false;
    return true;
  });
}

function visibleSidebarOptions(group: MaterialFacetGroup): MaterialFacetOption[] {
  const options = filteredOptions(group);
  const search = (groupSearch[group.key] || '').trim();
  const limit = search ? options.length : expandedGroups[group.key] ? options.length : Math.min(options.length, 10);
  return options.slice(0, limit);
}

function expandedLimitNeeded(group: MaterialFacetGroup): boolean {
  const search = (groupSearch[group.key] || '').trim();
  return !search && filteredOptions(group).length > 10;
}

function toggleExpand(key: string) {
  expandedGroups[key] = !expandedGroups[key];
}

function toggleGroup(key: string) {
  collapsedGroups[key] = !collapsedGroups[key];
}

function onKeywordInput() {
  if (keywordTimer) clearTimeout(keywordTimer);
  keywordTimer = setTimeout(() => {
    query.pageNum = 1;
    selectedIds.value = [];
    load();
  }, 320);
}

function applyQueryChange() {
  query.pageNum = 1;
  selectedIds.value = [];
  load();
}

function selectTop(group: MaterialFacetGroup, code: string) {
  if (props.kind === 'pose' && group.key === 'subfamily') {
    // 小类单选，且只在当前物理体态下展示。
  }
  query.filters[group.key] = (query.filters[group.key] || []).includes(code) ? [] : [code];
  if (!query.filters[group.key]?.length) delete query.filters[group.key];
  if (props.kind === 'pose' && group.key === 'family') {
    delete query.filters.subfamily;
  }
  query.pageNum = 1;
  selectedIds.value = [];
  load();
}

function toggleFilter(groupKey: string, code: string) {
  const list = query.filters[groupKey] || [];
  query.filters[groupKey] = list.includes(code) ? list.filter((item) => item !== code) : [...list, code];
  if (!query.filters[groupKey]?.length) delete query.filters[groupKey];
  query.pageNum = 1;
  selectedIds.value = [];
  load();
}

function clearGroup(key: string) {
  delete query.filters[key];
  query.pageNum = 1;
  selectedIds.value = [];
  load();
}

function clearAllFilters() {
  query.keyword = '';
  query.filters = {};
  query.sort = 'source';
  query.status = '';
  query.sourceType = '';
  query.qualityStatus = '';
  query.missing = '';
  query.includeTest = false;
  query.sourceBatchId = '';
  query.pageNum = 1;
  selectedIds.value = [];
  load();
}

function resetManager() {
  query.status = '';
  query.sourceType = '';
  query.qualityStatus = '';
  query.missing = '';
  query.includeTest = false;
  query.sourceBatchId = '';
  managerVisible.value = false;
  applyQueryChange();
}

function removeFilterCode(groupKey: string, code: string) {
  if (groupKey === 'keyword') {
    query.keyword = '';
  } else {
    query.filters[groupKey] = (query.filters[groupKey] || []).filter((item) => item !== code);
    if (!query.filters[groupKey]?.length) delete query.filters[groupKey];
    if (props.kind === 'pose' && groupKey === 'family') {
      // 体态改变后，原小类不再有效。
      delete query.filters.subfamily;
    }
  }
  query.pageNum = 1;
  selectedIds.value = [];
  load();
}

function toggleSelected(materialId: string, checked: boolean) {
  if (checked) {
    if (!selectedIds.value.includes(materialId)) selectedIds.value.push(materialId);
  } else {
    selectedIds.value = selectedIds.value.filter((id) => id !== materialId);
  }
}

async function load() {
  if (!props.kind) return;
  const sequence = ++requestSequence;
  loading.value = true;
  loadError.value = '';
  try {
    const res = await searchMaterials({
      kind: props.kind,
      keyword: query.keyword || undefined,
      filters: cleanFilters(query.filters),
      pageNum: query.pageNum,
      pageSize,
      sort: query.sort,
      status: query.status || undefined,
      sourceType: query.sourceType || undefined,
      qualityStatus: query.qualityStatus || undefined,
      missing: query.missing || undefined,
      includeTest: query.includeTest,
      sourceBatchId: query.sourceBatchId || undefined,
      includeFacets: true
    } as any);
    if (sequence !== requestSequence) return;
    const data = res.data as MaterialSearchResult;
    rows.value = data.rows || [];
    facets.value = data.facets || [];
    sidebarGroups.value.forEach((group, index) => {
      if (collapsedGroups[group.key] === undefined) collapsedGroups[group.key] = index >= 2;
    });
    total.value = data.total || 0;
    // 后端按来源顺序返回，客户端只对已选分组做失效清理。
    pruneInvalidSubfamily();
    syncUrl();
  } catch (error: any) {
    if (sequence !== requestSequence) return;
    loadError.value = error?.message || '素材加载失败';
  } finally {
    if (sequence === requestSequence) loading.value = false;
  }
}

function cleanFilters(filters: Record<string, string[]>): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const [key, values] of Object.entries(filters || {})) {
    const clean = (values || []).filter(Boolean);
    if (clean.length) result[key] = clean;
  }
  return result;
}

function pruneInvalidSubfamily() {
  if (props.kind !== 'pose') return;
  const familyCode = selectedFamily.value;
  if (!familyCode) return;
  const allowed = new Set(
    (facets.value || []).flatMap((group) => group.options || [])
      .filter((option) => option.parentCode === familyCode)
      .map((option) => option.code)
  );
  const current = query.filters.subfamily || [];
  const clean = current.filter((code) => allowed.has(code));
  if (clean.length) query.filters.subfamily = clean;
  else delete query.filters.subfamily;
}

function syncUrl() {
  const queryParams: Record<string, string> = {};
  if (query.keyword) queryParams.keyword = query.keyword;
  if (query.pageNum > 1) queryParams.page = String(query.pageNum);
  if (query.sort !== 'source') queryParams.sort = query.sort;
  if (query.status) queryParams.status = query.status;
  if (query.sourceType) queryParams.sourceType = query.sourceType;
  if (query.qualityStatus) queryParams.qualityStatus = query.qualityStatus;
  if (query.missing) queryParams.missing = query.missing;
  if (query.includeTest) queryParams.includeTest = '1';
  if (query.sourceBatchId) queryParams.sourceBatchId = query.sourceBatchId;
  const clean = cleanFilters(query.filters);
  if (Object.keys(clean).length) queryParams.f = JSON.stringify(clean);
  router.replace({ path: route.path, query: queryParams }).catch(() => undefined);
}

function restoreFromUrl() {
  const q = route.query;
  query.keyword = typeof q.keyword === 'string' ? q.keyword : '';
  query.pageNum = Number(q.page) > 0 ? Number(q.page) : 1;
  query.sort = typeof q.sort === 'string' ? q.sort : 'source';
  query.status = typeof q.status === 'string' ? q.status : '';
  query.sourceType = typeof q.sourceType === 'string' ? q.sourceType : '';
  query.qualityStatus = typeof q.qualityStatus === 'string' ? q.qualityStatus : '';
  query.missing = typeof q.missing === 'string' ? q.missing : '';
  query.includeTest = q.includeTest === '1';
  query.sourceBatchId = typeof q.sourceBatchId === 'string' ? q.sourceBatchId : '';
  try {
    const parsed = typeof q.f === 'string' ? JSON.parse(q.f) : {};
    query.filters = parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    query.filters = {};
  }
}

function openDetail(materialId: string) {
  detailId.value = materialId;
  detailVisible.value = true;
}

function openCreate() {
  editMode.value = 'create';
  editId.value = undefined;
  editVisible.value = true;
}

function openEdit(detail: MaterialDetail) {
  editMode.value = 'edit';
  editId.value = detail.summary.materialId;
  editVisible.value = true;
}

async function onEditSaved(detail: MaterialDetail) {
  await load();
  if (editMode.value === 'create') {
    uploadMaterialId.value = detail.summary.materialId;
    uploadDetail.value = detail;
    detailId.value = detail.summary.materialId;
    detailVisible.value = true;
    await nextTick();
    uploadVisible.value = true;
  }
}

function openUpload(detail: MaterialDetail) {
  uploadMaterialId.value = detail.summary.materialId;
  uploadDetail.value = detail;
  uploadVisible.value = true;
}

async function onUploaded(detail: MaterialDetail) {
  uploadDetail.value = detail;
  await load();
  if (detailDrawerRef.value?.reload) {
    await detailDrawerRef.value.reload();
  }
}

function onDetailChanged() {
  load();
}

function onBatchApplied() {
  selectedIds.value = [];
  load();
}

async function handleRegenerate(detail: MaterialDetail) {
  try {
    await ElMessageBox.confirm('重做会创建新的生成批次，保留当前素材与旧版本文件；不会立即产生费用，需在批次中确认后启动。', '重新生成素材', {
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

onMounted(() => {
  restoreFromUrl();
  load();
});
</script>

<style scoped lang="scss">
.material-page {
  min-width: 0;
  color: #222831;
}
.result-meta {
  color: #727a85;
  font-size: 12px;
}
.search-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 14px 0 0;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #e6eaee;
  border-radius: 6px;
}
.keyword-input {
  width: min(420px, 100%);
}
.search-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.manager-panel {
  padding: 2px 2px 0;
}
.manager-title {
  margin-bottom: 6px;
  color: #303741;
  font-size: 14px;
  font-weight: 600;
}
.manager-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 2px;
}
.top-facets {
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
}
.top-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 5px 0;
}
.top-row + .top-row {
  border-top: 1px solid #f0f2f4;
}
.top-label {
  flex: 0 0 64px;
  padding-top: 4px;
  color: #7c8590;
  font-size: 12px;
}
.top-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: #f5f7f9;
  color: #4a535e;
  font-size: 13px;
  cursor: pointer;
}
.chip small {
  color: #9aa1a9;
  font-size: 11px;
}
.chip:hover {
  background: #eef2f5;
}
.chip.active {
  border-color: #e7b9a5;
  background: #fff5ef;
  color: #b65028;
}
.active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}
.active-label {
  color: #7e8792;
  font-size: 12px;
}
.active-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border: 1px solid #e4e9ee;
  border-radius: 4px;
  background: #fff;
  color: #515b67;
  font-size: 12px;
  cursor: pointer;
}
.active-chip:hover {
  border-color: #d7a68e;
  color: #b64b21;
}
.library-layout {
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
  margin-top: 14px;
}
.filter-sidebar {
  position: sticky;
  top: 12px;
  max-height: calc(100vh - 96px);
  overflow: auto;
  padding: 12px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
}
.sidebar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid #eef1f4;
}
.sidebar-head strong {
  margin-right: 8px;
  font-size: 14px;
}
.muted {
  color: #969da6;
  font-size: 12px;
}
.sidebar-tools {
  padding: 8px 0;
  border-bottom: 1px solid #f0f2f4;
}
.facet-group {
  padding: 8px 0;
  border-bottom: 1px solid #f0f2f4;
}
.facet-group:last-child {
  border-bottom: none;
}
.facet-head {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}
.facet-title {
  flex: 1;
  color: #39424d;
  font-size: 13px;
  font-weight: 600;
}
.facet-selected {
  color: #ba572e;
  font-size: 11px;
}
.facet-arrow {
  color: #9ca3ac;
  transition: transform 0.15s ease;
}
.facet-arrow.collapsed {
  transform: rotate(-90deg);
}
.facet-body {
  padding-top: 8px;
}
.group-search {
  margin-bottom: 7px;
}
.facet-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.facet-option {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  min-height: 29px;
  padding: 3px 3px;
  border: none;
  border-radius: 3px;
  background: transparent;
  color: #56606c;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.facet-option:hover {
  background: #f5f7f9;
}
.facet-option.active {
  color: #b44d25;
  background: #fff6f0;
}
.facet-option.child {
  padding-left: 15px;
}
.option-mark {
  flex: 0 0 12px;
  color: #ca6438;
}
.option-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.facet-option small {
  color: #a0a7b0;
  font-size: 11px;
}
.more-button,
.facet-clear {
  padding-left: 0;
}
.empty-filter,
.empty-text {
  color: #98a0a9;
  font-size: 12px;
  padding: 8px 0;
}
.result-area {
  min-width: 0;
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
.material-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(178px, 1fr));
  gap: 12px;
}
.material-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #e7ebef;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.material-card:hover {
  border-color: #d9c1b4;
  box-shadow: none;
}
.card-media {
  position: relative;
  height: 204px;
  background: #f8f9fa;
  border-bottom: 1px solid #eef1f4;
}
.card-image {
  width: 100%;
  height: 100%;
}
.card-image :deep(.el-image__inner) {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.image-empty,
.table-no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #a2a9b1;
  font-size: 12px;
  background: #f6f7f8;
}
.card-check {
  position: absolute;
  top: 6px;
  left: 7px;
  z-index: 2;
  padding: 1px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.86);
}
.card-status {
  position: absolute;
  top: 7px;
  right: 7px;
  z-index: 2;
}
.card-test {
  position: absolute;
  bottom: 7px;
  left: 7px;
  z-index: 2;
}
.card-body {
  padding: 9px 10px 8px;
}
.card-title {
  overflow: hidden;
  color: #2a3139;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.55;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
  color: #9299a2;
  font-size: 11px;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 22px;
  margin-top: 7px;
}
.card-tags span {
  padding: 1px 5px;
  border-radius: 3px;
  background: #f4f6f8;
  color: #75808c;
  font-size: 11px;
}
.card-tags .more-tag {
  color: #b06a4c;
}
.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 7px;
}
.source-pill {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 3px;
  background: #f2f5f8;
  color: #67717d;
  font-size: 11px;
  white-space: nowrap;
}
.source-pill.OPEN_PACK {
  background: #edf8f2;
  color: #2d7a54;
}
.source-pill.AI_ORIGINAL {
  background: #fff6e9;
  color: #a2661b;
}
.source-pill.OWN_AUTHORIZED {
  background: #eef4fc;
  color: #416d9d;
}
.warn-text {
  color: #c27a22;
  font-size: 11px;
}
.compact-table {
  width: 100%;
  border: 1px solid #e6eaee;
  border-radius: 5px;
}
.compact-table :deep(.el-table__row) {
  cursor: pointer;
}
.table-material {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.table-material img {
  width: 42px;
  height: 52px;
  flex: none;
  object-fit: cover;
  border-radius: 3px;
  background: #f5f6f7;
}
.table-material-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 3px;
}
.table-material-text strong {
  overflow: hidden;
  color: #303741;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.table-material-text span {
  color: #8d959f;
  font-size: 11px;
}
.table-tags {
  color: #6c7682;
  font-size: 12px;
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
.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #f3f5f7;
  color: #a2aab4;
  font-size: 22px;
}
.pagination-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
}
@media (max-width: 1100px) {
  .library-layout {
    grid-template-columns: 210px minmax(0, 1fr);
  }
  .material-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }
}
@media (max-width: 900px) {
  .library-layout {
    grid-template-columns: 1fr;
  }
  .filter-sidebar {
    position: static;
    max-height: none;
  }
  .top-facets {
    overflow-x: auto;
  }
}
@media (max-width: 640px) {
  .search-actions {
    width: 100%;
  }
  .keyword-input {
    width: 100%;
  }
  .top-row {
    flex-direction: column;
    gap: 5px;
  }
  .top-label {
    flex: none;
    padding-top: 0;
  }
  .material-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .card-media {
    height: 170px;
  }
  .card-body {
    padding: 7px 8px;
  }
  .batch-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
