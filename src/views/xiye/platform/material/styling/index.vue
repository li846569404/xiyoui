<template>
  <div class="styling-lib-page">
    <!-- 顶部标题与操作栏（严格对齐原型 03-后台妆造库） -->
    <div class="page-head">
      <div>
        <h2 class="page-title">妆造库</h2>
        <div class="page-sub">共 {{ total }} 条妆造素材</div>
      </div>
      <div class="page-actions">
        <el-button v-if="canEdit" plain @click="capabilityOpen = true">批量修正试穿能力</el-button>
        <el-button v-if="canGenerate" plain @click="goGeneration">
          <el-icon class="mr-1"><MagicStick /></el-icon>
          批量制作缺图
        </el-button>
        <el-button v-if="canImport" plain @click="importOpen = true">
          <el-icon class="mr-1"><Upload /></el-icon>
          批量导入
        </el-button>
        <el-button v-if="canEdit" type="primary" class="ootd-primary-btn" @click="openCreate">
          <el-icon class="mr-1"><Plus /></el-icon>
          新增素材
        </el-button>
      </div>
    </div>

    <!-- 类型切换、搜索框与网格/列表切换 -->
    <div class="toolbar-card">
      <div class="type-pills" role="tablist" aria-label="妆造类型">
        <button
          v-for="tab in TYPE_TABS"
          :key="tab.value"
          type="button"
          class="type-pill"
          :class="{ active: activeStylingType === tab.value }"
          @click="selectStylingType(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="toolbar-right">
        <el-input
          v-model="keyword"
          clearable
          placeholder="搜索名称或编号"
          class="search-input"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="view-toggle" role="group" aria-label="视图切换">
          <button
            type="button"
            class="toggle-btn"
            :class="{ active: viewMode === 'grid' }"
            title="网格视图"
            @click="viewMode = 'grid'"
          >
            <el-icon><Grid /></el-icon>
          </button>
          <button
            type="button"
            class="toggle-btn"
            :class="{ active: viewMode === 'list' }"
            title="列表视图"
            @click="viewMode = 'list'"
          >
            <el-icon><List /></el-icon>
          </button>
        </div>
        <el-button class="mobile-filter-btn" plain size="small" @click="filterCollapsed = !filterCollapsed">
          筛选
        </el-button>
      </div>
    </div>

    <!-- 批量操作栏 -->
    <div v-if="selectedIds.length > 0" class="batch-bar">
      <span class="batch-count">已选 <strong>{{ selectedIds.length }}</strong> 条素材</span>
      <div class="batch-actions">
        <el-button v-if="canBatch" size="small" @click="openBatchTag">批量打标签</el-button>
        <el-button v-if="canPublish" size="small" type="success" plain @click="runBatchStatus('PUBLISHED')">批量上架</el-button>
        <el-button v-if="canPublish" size="small" type="warning" plain @click="runBatchStatus('OFFLINE')">批量下架</el-button>
        <el-button size="small" link @click="selectedIds = []">取消选择</el-button>
      </div>
    </div>

    <!-- 主体：左侧筛选 + 右侧四列卡片或列表 -->
    <div class="catalog-body" :class="{ 'filter-hidden': filterCollapsed }">
      <aside class="filter-panel">
        <div class="filter-head">
          <span class="filter-title">筛选</span>
          <button type="button" class="reset-btn" @click="resetFilters">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </button>
        </div>

        <div class="filter-group">
          <button type="button" class="group-header" @click="groupsOpen.status = !groupsOpen.status">
            <span>状态</span>
            <el-icon :class="{ rotated: !groupsOpen.status }"><ArrowDown /></el-icon>
          </button>
          <div v-show="groupsOpen.status" class="group-body">
            <label v-for="st in STATUS_OPTIONS" :key="st.value" class="check-row">
              <el-checkbox
                :model-value="selectedStatuses.includes(st.value)"
                @change="toggleArrayValue(selectedStatuses, st.value)"
              />
              <span class="check-label">{{ st.label }}</span>
              <span class="check-count">（{{ statusCounts[st.value] ?? 0 }}）</span>
            </label>
          </div>
        </div>

        <div class="filter-group">
          <button type="button" class="group-header" @click="groupsOpen.style = !groupsOpen.style">
            <span>风格</span>
            <el-icon :class="{ rotated: !groupsOpen.style }"><ArrowDown /></el-icon>
          </button>
          <div v-show="groupsOpen.style" class="group-body">
            <label v-for="opt in styleFacetOptions" :key="opt.code" class="check-row">
              <el-checkbox
                :model-value="selectedStyles.includes(opt.code)"
                @change="toggleArrayValue(selectedStyles, opt.code)"
              />
              <span class="check-label">{{ opt.label }}</span>
              <span class="check-count">（{{ opt.count }}）</span>
            </label>
            <div v-if="styleFacetOptions.length === 0" class="empty-facet">暂无风格标签</div>
          </div>
        </div>

        <div class="filter-group">
          <button type="button" class="group-header" @click="groupsOpen.source = !groupsOpen.source">
            <span>来源</span>
            <el-icon :class="{ rotated: !groupsOpen.source }"><ArrowDown /></el-icon>
          </button>
          <div v-show="groupsOpen.source" class="group-body">
            <label v-for="src in SOURCE_OPTIONS" :key="src.value" class="check-row">
              <el-checkbox
                :model-value="selectedSources.includes(src.value)"
                @change="toggleArrayValue(selectedSources, src.value)"
              />
              <span class="check-label">{{ src.label }}</span>
              <span class="check-count">（{{ sourceCounts[src.value] ?? 0 }}）</span>
            </label>
          </div>
        </div>
      </aside>

      <section class="content-area">
        <div v-if="loadError" class="error-box">
          <span>{{ loadError }}</span>
          <el-button size="small" type="primary" plain @click="loadList">重试</el-button>
        </div>

        <div v-else-if="loading && rows.length === 0" class="loading-grid">
          <div v-for="i in 8" :key="i" class="skeleton-card" />
        </div>

        <el-empty v-else-if="!loading && rows.length === 0" description="暂无符合条件的妆造素材">
          <el-button v-if="canEdit" type="primary" class="ootd-primary-btn" @click="openCreate">新增妆造素材</el-button>
        </el-empty>

        <!-- 四列卡片视图 -->
        <div v-else-if="viewMode === 'grid'" v-loading="loading" class="styling-grid">
          <article
            v-for="item in rows"
            :key="item.materialId"
            class="styling-card"
            :class="{ selected: selectedIds.includes(item.materialId) }"
            @click="openEdit(item.materialId)"
          >
            <div class="card-media">
              <img
                v-if="item.coverThumbUrl || item.coverUrl"
                :src="item.coverThumbUrl || item.coverUrl"
                :alt="item.title"
                class="card-img"
                loading="lazy"
              />
              <div
                v-else-if="item.stylingExt?.hairColorHex || item.stylingExt?.lipColorHex"
                class="card-swatch-fallback"
                :style="{ background: item.stylingExt?.hairColorHex || item.stylingExt?.lipColorHex }"
              >
                <span>{{ item.stylingExt?.hairColorHex || item.stylingExt?.lipColorHex }}</span>
              </div>
              <div v-else class="card-placeholder">暂无样图</div>

              <div class="card-check" @click.stop>
                <el-checkbox
                  :model-value="selectedIds.includes(item.materialId)"
                  @change="toggleSelect(item.materialId)"
                />
              </div>
              <span class="status-badge" :class="`st-${item.status.toLowerCase()}`">
                {{ statusLabel(item.status) }}
              </span>
              <span v-if="item.stylingExt?.pendingVersionNo" class="pending-ver-badge">
                v{{ item.stylingExt.pendingVersionNo }} 待审
              </span>
              <span v-if="item.stylingExt?.colorCard" class="color-card-badge">HEX 色卡</span>
              <span v-if="item.stylingExt?.tryOnMode === 'DISPLAY_ONLY'" class="mode-badge display">仅展示</span>
              <span v-if="item.stylingExt?.productRefMissing" class="mode-badge warn">缺商品图</span>
            </div>

            <div class="card-footer">
              <div class="card-meta">
                <div class="card-title" :title="item.title">{{ item.title }}</div>
                <div class="card-code">
                  {{ stylingTypeLabel(item.stylingExt?.stylingType) }} · {{ item.externalId }}
                </div>
              </div>
              <el-dropdown trigger="click" @click.stop @command="(cmd: string) => handleCardCommand(cmd, item)">
                <button type="button" class="more-btn" aria-label="更多操作" @click.stop>
                  <el-icon><MoreFilled /></el-icon>
                </button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">{{ canEdit ? '编辑素材' : '查看详情' }}</el-dropdown-item>
                    <el-dropdown-item
                      v-if="canEdit && (item.status === 'DRAFT' || item.status === 'REJECTED')"
                      command="submit"
                    >
                      提交审核
                    </el-dropdown-item>
                    <el-dropdown-item
                      v-if="canPublish && item.status !== 'PUBLISHED'"
                      command="publish"
                    >
                      上架
                    </el-dropdown-item>
                    <el-dropdown-item
                      v-if="canPublish && item.status === 'PUBLISHED'"
                      command="offline"
                    >
                      下架
                    </el-dropdown-item>
                    <el-dropdown-item
                      v-if="canPublish && item.status !== 'ARCHIVED'"
                      command="archive"
                      divided
                    >
                      归档
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </article>
        </div>

        <!-- 等价列表视图 -->
        <div v-else v-loading="loading" class="list-wrap">
          <el-table :data="rows" row-key="materialId" class="clean-table" @selection-change="onTableSelect">
            <el-table-column type="selection" width="44" />
            <el-table-column label="素材" min-width="240">
              <template #default="{ row }">
                <div class="list-item-cell" @click="openEdit(row.materialId)">
                  <img
                    v-if="row.coverThumbUrl || row.coverUrl"
                    :src="row.coverThumbUrl || row.coverUrl"
                    class="list-thumb"
                    alt=""
                  />
                  <div v-else class="list-thumb list-thumb-empty">无图</div>
                  <div>
                    <div class="list-title">{{ row.title }}</div>
                    <div class="list-sub">{{ row.externalId }} · v{{ row.version || 1 }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="类型" width="120">
              <template #default="{ row }">
                {{ stylingTypeLabel(row.stylingExt?.stylingType) }}
                <span v-if="row.stylingExt?.subType" class="muted-sub"> / {{ subTypeLabel(row.stylingExt.subType) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="108">
              <template #default="{ row }">
                <span class="status-inline" :class="`st-${row.status.toLowerCase()}`">{{ statusLabel(row.status) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="来源" width="110">
              <template #default="{ row }">{{ sourceLabel(row.sourceType) }}</template>
            </el-table-column>
            <el-table-column label="更新时间" width="168">
              <template #default="{ row }">{{ row.updateTime || '-' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button link type="primary" @click="openEdit(scope.row.materialId)">{{ canEdit ? '编辑' : '查看' }}</el-button>
                <el-button
                  v-if="canPublish && scope.row.status !== 'PUBLISHED'"
                  link
                  type="success"
                  @click="handleCardCommand('publish', scope.row as MaterialCard)"
                >
                  上架
                </el-button>
                <el-button
                  v-if="canPublish && scope.row.status === 'PUBLISHED'"
                  link
                  type="warning"
                  @click="handleCardCommand('offline', scope.row as MaterialCard)"
                >
                  下架
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div v-if="total > 0" class="pager-row">
          <span class="pager-total">共 {{ total }} 条</span>
          <el-pagination
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            layout="prev, pager, next"
            :total="total"
            background
            @current-change="loadList"
          />
        </div>
      </section>
    </div>

    <!-- B2 编辑妆造素材抽屉 -->
    <StylingEditDrawer
      v-model="drawerOpen"
      :material-id="editingId"
      :default-type="activeStylingType || 'makeup'"
      :readonly="!canEdit"
      @saved="loadList"
    />

    <!-- 妆造批量导入对话框 -->
    <StylingImportDialog v-model="importOpen" @imported="loadList" />
    <StylingCapabilityDialog v-model="capabilityOpen" @applied="loadList" />

    <!-- 批量打标签对话框 -->
    <el-dialog v-model="batchTagOpen" title="批量打风格标签" width="440px" destroy-on-close>
      <p class="batch-dialog-tip">将为已选的 {{ selectedIds.length }} 条妆造素材追加以下风格标签：</p>
      <el-select v-model="batchTagCodes" multiple placeholder="请选择风格标签" style="width: 100%">
        <el-option v-for="opt in styleFacetOptions" :key="opt.code" :label="opt.label" :value="opt.code" />
      </el-select>
      <template #footer>
        <el-button @click="batchTagOpen = false">取消</el-button>
        <el-button type="primary" class="ootd-primary-btn" :loading="batchBusy" @click="applyBatchTags">确认添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowDown, Grid, List, MoreFilled, Plus, RefreshLeft, Search, Upload } from '@element-plus/icons-vue';
import auth from '@/plugins/auth';
import {
  batchApplyMaterials,
  getMaterialImpact,
  searchMaterials,
  setMaterialStatus
} from '@/api/xiye/platform/material';
import type { MaterialCard, MaterialFacetGroup, StylingType } from '@/api/xiye/platform/material/types';
import StylingEditDrawer from './StylingEditDrawer.vue';
import StylingImportDialog from './StylingImportDialog.vue';
import StylingCapabilityDialog from './StylingCapabilityDialog.vue';

const router = useRouter();

const TYPE_TABS: Array<{ value: '' | StylingType; label: string }> = [
  { value: '', label: '全部' },
  { value: 'makeup', label: '妆容' },
  { value: 'hair', label: '发型' },
  { value: 'hair_color', label: '发色' },
  { value: 'accessory', label: '配饰' }
];

const STATUS_OPTIONS = [
  { value: 'PUBLISHED', label: '已上架' },
  { value: 'DRAFT', label: '草稿' },
  { value: 'PENDING_REVIEW', label: '待审核' },
  { value: 'OFFLINE', label: '已下架' }
];

const SOURCE_OPTIONS = [
  { value: 'OWN_AUTHORIZED', label: '平台自制' },
  { value: 'MERCHANT_AUTHORIZED', label: '商家授权' },
  { value: 'AI_ORIGINAL', label: 'AI 原创' }
];

const canEdit = computed(() => auth.hasPermi('xiye:material:edit'));
const canPublish = computed(() => auth.hasPermi('xiye:material:publish'));
const canBatch = computed(() => auth.hasPermi('xiye:material:batch'));
const canImport = computed(() => auth.hasPermi('xiye:material:import'));
const canGenerate = computed(() => auth.hasPermi('xiye:material:generate'));

const activeStylingType = ref<'' | StylingType>('');
const keyword = ref('');
const viewMode = ref<'grid' | 'list'>('grid');
const filterCollapsed = ref(false);
const groupsOpen = reactive({ status: true, style: true, source: true });

const selectedStatuses = ref<string[]>([]);
const selectedStyles = ref<string[]>([]);
const selectedSources = ref<string[]>([]);

const pageNum = ref(1);
const pageSize = ref(16);
const total = ref(0);
const rows = ref<MaterialCard[]>([]);
const facets = ref<MaterialFacetGroup[]>([]);
const statusCounts = ref<Record<string, number>>({});
const sourceCounts = ref<Record<string, number>>({});
const loading = ref(false);
const loadError = ref('');
let requestSeq = 0;

const selectedIds = ref<string[]>([]);
const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const importOpen = ref(false);
const capabilityOpen = ref(false);
const batchTagOpen = ref(false);
const batchTagCodes = ref<string[]>([]);
const batchBusy = ref(false);

const styleFacetOptions = computed(() => {
  const group = facets.value.find(g => g.key === 'style');
  return group?.options || [];
});

function goGeneration() {
  router.push({ path: '/xiye-platform/material/generation', query: { tab: 'styling' } });
}

async function loadList() {
  const seq = ++requestSeq;
  loading.value = true;
  loadError.value = '';
  try {
    const filters: Record<string, string[]> = {};
    if (selectedStyles.value.length > 0) {
      filters.style = [...selectedStyles.value];
    }
    const res = await searchMaterials({
      kind: 'styling',
      stylingType: activeStylingType.value || undefined,
      keyword: keyword.value.trim() || undefined,
      statuses: selectedStatuses.value.length > 0 ? [...selectedStatuses.value] : undefined,
      sourceTypes: selectedSources.value.length > 0 ? [...selectedSources.value] : undefined,
      filters,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      sort: 'updated',
      includeFacets: true
    });
    if (seq !== requestSeq) return;
    const data = res.data;
    rows.value = data?.rows || [];
    total.value = Number(data?.total || 0);
    facets.value = data?.facets || [];
    statusCounts.value = data?.statusCounts || {};
    sourceCounts.value = data?.sourceCounts || {};
  } catch (err: any) {
    if (seq !== requestSeq) return;
    loadError.value = err?.message || '妆造库加载失败，请重试';
  } finally {
    if (seq === requestSeq) {
      loading.value = false;
    }
  }
}

function selectStylingType(type: '' | StylingType) {
  activeStylingType.value = type;
  pageNum.value = 1;
  void loadList();
}

function handleSearch() {
  pageNum.value = 1;
  void loadList();
}

function toggleArrayValue(list: string[], val: string) {
  const idx = list.indexOf(val);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(val);
  pageNum.value = 1;
  void loadList();
}

function resetFilters() {
  activeStylingType.value = '';
  keyword.value = '';
  selectedStatuses.value = [];
  selectedStyles.value = [];
  selectedSources.value = [];
  pageNum.value = 1;
  void loadList();
}

function toggleSelect(id: string) {
  const idx = selectedIds.value.indexOf(id);
  if (idx >= 0) selectedIds.value.splice(idx, 1);
  else selectedIds.value.push(id);
}

function onTableSelect(selection: MaterialCard[]) {
  selectedIds.value = selection.map(item => item.materialId);
}

function openCreate() {
  editingId.value = null;
  drawerOpen.value = true;
}

function openEdit(materialId: string) {
  editingId.value = materialId;
  drawerOpen.value = true;
}

async function handleCardCommand(cmd: string, item: MaterialCard) {
  if (cmd === 'edit') {
    openEdit(item.materialId);
    return;
  }
  if (cmd === 'submit') {
    await setMaterialStatus(item.materialId, 'PENDING_REVIEW', '后台列表提交审核');
    ElMessage.success(`「${item.title}」已提交审核`);
    void loadList();
    return;
  }
  if (cmd === 'publish') {
    await setMaterialStatus(item.materialId, 'PUBLISHED', '后台列表上架');
    ElMessage.success(`「${item.title}」已上架`);
    void loadList();
    return;
  }
  if (cmd === 'offline' || cmd === 'archive') {
    let impactHint = '';
    try {
      const impact = (await getMaterialImpact(item.materialId)).data;
      if (impact && impact.referencedPlanCount > 0) {
        const names = impact.impactedPlans.map(p => `${p.title}(${p.publishStatus})`).join('、');
        impactHint = `\n\n影响范围：该素材正被 ${impact.referencedPlanCount} 套造型方案引用（${names}）。下架后相关线上方案将暂停新曝光与试穿。`;
      }
    } catch {
      // ignore impact query failure
    }
    const label = cmd === 'offline' ? '下架' : '归档';
    try {
      await ElMessageBox.confirm(`确认将「${item.title}」${label}？${impactHint}`, `确认${label}`, {
        type: 'warning',
        confirmButtonText: `确认${label}`,
        cancelButtonText: '取消'
      });
    } catch {
      return;
    }
    await setMaterialStatus(item.materialId, cmd === 'offline' ? 'OFFLINE' : 'ARCHIVED', `后台${label}`);
    ElMessage.success(`「${item.title}」已${label}`);
    void loadList();
  }
}

function openBatchTag() {
  batchTagCodes.value = [];
  batchTagOpen.value = true;
}

async function applyBatchTags() {
  if (batchTagCodes.value.length === 0) {
    ElMessage.warning('请至少选择一个风格标签');
    return;
  }
  batchBusy.value = true;
  try {
    const res = await batchApplyMaterials({
      materialIds: selectedIds.value,
      mode: 'ADD',
      tagCodes: batchTagCodes.value,
      dryRun: false
    });
    const ok = res.data?.affectedCount ?? 0;
    ElMessage.success(`批量打标签完成，成功更新 ${ok} 条`);
    batchTagOpen.value = false;
    selectedIds.value = [];
    void loadList();
  } finally {
    batchBusy.value = false;
  }
}

async function runBatchStatus(status: 'PUBLISHED' | 'OFFLINE') {
  const label = status === 'PUBLISHED' ? '上架' : '下架';
  try {
    await ElMessageBox.confirm(`确认批量${label}已选的 ${selectedIds.value.length} 条素材？`, `批量${label}`, {
      type: 'warning'
    });
  } catch {
    return;
  }
  const res = await batchApplyMaterials({
    materialIds: selectedIds.value,
    status,
    note: `批量${label}`,
    dryRun: false
  });
  const results: Array<{ materialId: string; success: boolean; message: string }> = res.data?.results || [];
  const okCount = results.filter(r => r.success).length;
  const failCount = results.length - okCount;
  if (failCount > 0) {
    ElMessage.warning(`批量${label}完成：成功 ${okCount} 条，失败 ${failCount} 条`);
  } else {
    ElMessage.success(`批量${label}成功，共 ${okCount} 条`);
  }
  selectedIds.value = [];
  void loadList();
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    PUBLISHED: '已上架',
    DRAFT: '草稿',
    PENDING_REVIEW: '待审核',
    REJECTED: '已驳回',
    OFFLINE: '已下架',
    ARCHIVED: '已归档'
  };
  return map[status] || status;
}

function stylingTypeLabel(type?: string) {
  const map: Record<string, string> = {
    makeup: '妆容',
    hair: '发型',
    hair_color: '发色',
    accessory: '配饰'
  };
  return type ? map[type] || type : '妆造';
}

function subTypeLabel(sub?: string) {
  const map: Record<string, string> = {
    full_makeup: '全妆',
    lip: '唇色',
    eye: '眼妆',
    blush: '腮红',
    earring: '耳饰',
    necklace: '项链',
    glasses: '眼镜',
    hair_accessory: '发饰',
    hat: '帽子',
    hand_jewelry: '手饰',
    bag: '包袋'
  };
  return sub ? map[sub] || sub : '';
}

function sourceLabel(src?: string) {
  if (src === 'MERCHANT_AUTHORIZED') return '商家授权';
  if (src === 'AI_ORIGINAL') return 'AI 原创';
  return '平台自制';
}

watch(selectedIds, val => {
  if (val.length === 0) batchTagOpen.value = false;
});

onMounted(() => {
  void loadList();
});
</script>

<style scoped lang="scss">
.styling-lib-page {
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
  line-height: 1.3;
}

.page-sub {
  margin-top: 3px;
  font-size: 13px;
  color: #71717a;
}

.page-actions {
  display: flex;
  gap: 10px;
}

.ootd-primary-btn {
  --el-button-bg-color: #de4934;
  --el-button-border-color: #de4934;
  --el-button-hover-bg-color: #c93d29;
  --el-button-hover-border-color: #c93d29;
}

.toolbar-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 14px;
}

.type-pills {
  display: flex;
  align-items: center;
  gap: 6px;
}

.type-pill {
  border: none;
  background: transparent;
  color: #3f3f46;
  font-size: 14px;
  font-weight: 500;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: #f4f4f5;
  }

  &.active {
    background: #de4934;
    color: #fff;
    font-weight: 600;
  }
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-input {
  width: 260px;
}

.view-toggle {
  display: inline-flex;
  border: 1px solid #e4e4e7;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
}

.toggle-btn {
  border: none;
  background: transparent;
  width: 34px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #71717a;
  cursor: pointer;

  &.active {
    background: #de4934;
    color: #fff;
  }
}

.mobile-filter-btn {
  display: none;
}

.batch-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff7f5;
  border: 1px solid #f7c7be;
  border-radius: 8px;
  padding: 8px 14px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #3f3f46;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.catalog-body {
  display: grid;
  grid-template-columns: 212px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.filter-panel {
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  padding: 14px;
}

.filter-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f1f4;
  margin-bottom: 10px;
}

.filter-title {
  font-size: 14px;
  font-weight: 700;
  color: #18181b;
}

.reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #71717a;
  font-size: 12px;
  cursor: pointer;

  &:hover {
    color: #de4934;
  }
}

.filter-group {
  border-bottom: 1px solid #f0f1f4;
  padding: 8px 0;

  &:last-child {
    border-bottom: none;
  }
}

.group-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: none;
  background: transparent;
  padding: 4px 0;
  font-size: 13px;
  font-weight: 600;
  color: #27272a;
  cursor: pointer;

  .rotated {
    transform: rotate(-90deg);
  }
}

.group-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 6px;
}

.check-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #3f3f46;
  cursor: pointer;
  padding: 2px 0;
}

.check-label {
  flex: 1;
}

.check-count {
  font-size: 12px;
  color: #8c8c94;
}

.empty-facet {
  font-size: 12px;
  color: #a1a1aa;
  padding: 4px 0;
}

.content-area {
  min-width: 0;
}

.styling-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.styling-card {
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.15s, transform 0.15s;

  &:hover {
    border-color: #d4d4d8;
    transform: translateY(-1px);
  }

  &.selected {
    border-color: #de4934;
    box-shadow: 0 0 0 1px #de4934;
  }
}

.card-media {
  position: relative;
  aspect-ratio: 1 / 1;
  background: #f2efea;
  overflow: hidden;
}

.card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card-swatch-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 10px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.card-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a1a1aa;
  font-size: 13px;
}

.card-check {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 4px;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;

  &.st-published {
    background: #eaf7ee;
    color: #2c7a47;
  }

  &.st-draft {
    background: rgba(255, 255, 255, 0.92);
    color: #6b7280;
  }

  &.st-pending_review {
    background: #fef3c7;
    color: #b45309;
  }

  &.st-rejected {
    background: #fee2e2;
    color: #b91c1c;
  }

  &.st-offline,
  &.st-archived {
    background: #f4f4f5;
    color: #71717a;
  }
}

.mode-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  background: #e4e4e7;
  color: #3f3f46;
  &.warn {
    top: 32px;
    background: #fef3c7;
    color: #92400e;
  }
}
.color-card-badge {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 7px;
  border-radius: 4px;
  background: rgba(24, 24, 27, 0.78);
  color: #fff;
  font-size: 11px;
  letter-spacing: 0.02em;
}
.pending-ver-badge {
  position: absolute;
  left: 8px;
  bottom: 8px;
  background: rgba(24, 24, 27, 0.78);
  color: #fef3c7;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
}

.card-footer {
  padding: 10px 12px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}

.card-meta {
  min-width: 0;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #18181b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-code {
  margin-top: 2px;
  font-size: 12px;
  color: #71717a;
}

.more-btn {
  border: none;
  background: transparent;
  color: #71717a;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    background: #f4f4f5;
    color: #18181b;
  }
}

.list-wrap {
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  overflow: hidden;
}

.list-item-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.list-thumb {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  object-fit: cover;
  background: #f2efea;
  flex-shrink: 0;
}

.list-thumb-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #a1a1aa;
}

.list-title {
  font-weight: 600;
  color: #18181b;
}

.list-sub,
.muted-sub {
  font-size: 12px;
  color: #71717a;
}

.status-inline {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;

  &.st-published {
    background: #eaf7ee;
    color: #2c7a47;
  }

  &.st-draft {
    background: #f4f4f5;
    color: #52525b;
  }

  &.st-pending_review {
    background: #fef3c7;
    color: #b45309;
  }

  &.st-offline,
  &.st-rejected {
    background: #fee2e2;
    color: #b91c1c;
  }
}

.pager-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

.pager-total {
  font-size: 13px;
  color: #71717a;
}

.loading-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.skeleton-card {
  aspect-ratio: 4 / 5;
  border-radius: 8px;
  background: linear-gradient(90deg, #eceef2 25%, #f4f5f7 50%, #eceef2 75%);
}

.error-box {
  background: #fff;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #b91c1c;
}

.batch-dialog-tip {
  margin: 0 0 12px;
  font-size: 13px;
  color: #52525b;
}

@media (max-width: 1279px) {
  .styling-grid,
  .loading-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 960px) {
  .mobile-filter-btn {
    display: inline-flex;
  }

  .catalog-body {
    grid-template-columns: 1fr;
  }

  .catalog-body.filter-hidden .filter-panel {
    display: none;
  }

  .styling-grid,
  .loading-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
