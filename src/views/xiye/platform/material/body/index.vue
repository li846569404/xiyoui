<template>
  <BodyTemplateEditor v-if="editing" :template-id="editId" @back="closeEditor" @saved="onSaved" />
  <div v-else class="body-library-page">
    <PlatformPageHeader title="身材模板库">
      <template #meta><span class="result-count">共 {{ total }} 套</span></template>
      <template #actions>
        <el-button v-hasPermi="['xiye:bodyTemplate:import']" icon="Upload" @click="importVisible = true">批量导入</el-button>
        <el-button v-hasPermi="['xiye:bodyTemplate:edit']" type="primary" icon="Plus" @click="openCreate">新增模板</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-panel" aria-label="身材模板筛选">
      <div class="filter-main">
        <el-input v-model="query.keyword" class="keyword" clearable prefix-icon="Search" placeholder="搜索模板名称或编号" @keyup.enter="applyFilters" @clear="applyFilters" />
        <el-select v-model="query.status" class="status-select" placeholder="全部状态" @change="applyFilters">
          <el-option label="全部状态" value="" />
          <el-option v-for="(text, key) in statusLabels" :key="key" :label="text" :value="key" />
        </el-select>
        <el-radio-group v-model="viewMode" class="view-switch" aria-label="展示方式">
          <el-radio-button value="grid" aria-label="网格"><el-icon><Grid /></el-icon></el-radio-button>
          <el-radio-button value="list" aria-label="列表"><el-icon><List /></el-icon></el-radio-button>
        </el-radio-group>
      </div>
      <div class="filter-row">
        <span>性别</span>
        <button v-for="item in genderOptions" :key="item.value" type="button" :class="{ active: query.gender === item.value }" @click="setFilter('gender', item.value)">{{ item.label }}</button>
      </div>
      <div class="filter-row">
        <span>体型</span>
        <button v-for="item in bodyTypeOptions" :key="item.value" type="button" :class="{ active: query.bodyType === item.value }" @click="setFilter('bodyType', item.value)">{{ item.label }}</button>
        <button class="clear-filter" type="button" @click="resetFilters">清空筛选</button>
      </div>
    </section>

    <div v-if="selectedIds.length" class="batch-bar">
      <span>已选择本页 {{ selectedIds.length }} 项</span>
      <el-button size="small" @click="runBatch('PUBLISH')">批量上架</el-button>
      <el-button size="small" @click="runBatch('OFFLINE')">批量下架</el-button>
      <el-button size="small" @click="runBatch('ARCHIVE')">批量归档</el-button>
      <el-button size="small" text @click="selectedIds = []">取消选择</el-button>
    </div>

    <el-alert v-if="loadError" :title="loadError" type="error" show-icon :closable="false" class="load-error">
      <el-button size="small" @click="load">重试</el-button>
    </el-alert>

    <div v-if="viewMode === 'grid'" v-loading="loading" class="template-grid">
      <article v-for="row in rows" :key="row.templateId" class="template-card">
        <div class="template-media" @click="openPreview(row)">
          <el-checkbox class="card-check" :model-value="selectedIds.includes(row.templateId)" @click.stop @change="toggleSelected(row.templateId, $event as boolean)" />
          <span class="status-badge" :class="row.status.toLowerCase()">{{ statusLabels[row.status] }}</span>
          <div v-for="view in ['front', 'side'] as const" :key="view" class="view-frame">
            <img v-if="row.views[view]?.thumbUrl || row.views[view]?.url" :src="row.views[view]?.thumbUrl || row.views[view]?.url" :alt="`${row.name}${view === 'front' ? '正面' : '侧面'}`" />
            <span v-else>待上传{{ view === 'front' ? '正面' : '侧面' }}</span>
          </div>
        </div>
        <div class="template-info">
          <strong>{{ row.name || '未命名模板' }}</strong>
          <span>编号：{{ row.code }}</span>
        </div>
        <div class="card-actions">
          <el-button v-if="canEdit" link @click="openEdit(row.templateId)">编辑</el-button>
          <el-button link @click="openPreview(row)">预览</el-button>
          <el-dropdown trigger="click" @command="runAction(row, $event)">
            <el-button link icon="MoreFilled" aria-label="更多操作" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-if="canEdit" command="copy">复制为草稿</el-dropdown-item>
                <el-dropdown-item v-if="canPublish && row.status !== 'PUBLISHED'" command="publish">上架</el-dropdown-item>
                <el-dropdown-item v-if="canPublish && row.status === 'PUBLISHED'" command="offline">下架</el-dropdown-item>
                <el-dropdown-item v-if="canEdit && row.status !== 'ARCHIVED'" command="archive">归档</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </article>
      <el-empty v-if="!loading && !rows.length" description="暂无匹配的身材模板" class="grid-empty" />
    </div>

    <el-table v-else v-loading="loading" :data="rows" row-key="templateId" class="template-table">
      <el-table-column width="44"><template #default="{ row }"><el-checkbox :model-value="selectedIds.includes(row.templateId)" @change="toggleSelected(row.templateId, $event as boolean)" /></template></el-table-column>
      <el-table-column label="模板" min-width="220">
        <template #default="{ row }"><div class="table-name"><strong>{{ row.name || '未命名模板' }}</strong><span>{{ row.code }} · v{{ row.versionNo }}</span></div></template>
      </el-table-column>
      <el-table-column label="性别 / 体型" width="150"><template #default="{ row }">{{ genderText(row.gender) }} · {{ bodyTypeText(row.bodyType) }}</template></el-table-column>
      <el-table-column label="参考范围" min-width="200"><template #default="{ row }">{{ row.heightMin ?? '—' }}–{{ row.heightMax ?? '—' }} cm　{{ row.weightMin ?? '—' }}–{{ row.weightMax ?? '—' }} kg</template></el-table-column>
      <el-table-column label="推荐" width="90"><template #default="{ row }">{{ row.recommendAllowed ? '允许' : '关闭' }}</template></el-table-column>
      <el-table-column label="状态" width="100"><template #default="{ row }"><el-tag :type="row.status === 'PUBLISHED' ? 'success' : 'info'">{{ statusLabels[row.status] }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="170" fixed="right"><template #default="{ row }"><el-button v-if="canEdit" link type="primary" @click="openEdit(String(row.templateId))">编辑</el-button><el-button link @click="openPreview(row as BodyTemplate)">预览</el-button></template></el-table-column>
    </el-table>

    <div class="pagination-row">
      <span>共 {{ total }} 条</span>
      <el-pagination v-model:current-page="query.pageNum" v-model:page-size="query.pageSize" :total="total" :page-sizes="[8, 16, 32]" layout="sizes, prev, pager, next" background @current-change="load" @size-change="applyFilters" />
    </div>

    <el-dialog v-model="previewVisible" :title="previewRow?.name || '模板预览'" width="760px">
      <div v-if="previewRow" class="preview-three">
        <figure v-for="view in views" :key="view.key">
          <img v-if="previewRow.views[view.key]?.url" :src="previewRow.views[view.key]?.url" :alt="view.label" />
          <span v-else>暂无{{ view.label }}图</span>
          <figcaption>{{ view.label }}</figcaption>
        </figure>
      </div>
      <p v-if="previewRow" class="preview-note">{{ previewRow.viewNotes.front || '尚未填写对比说明' }}</p>
    </el-dialog>
    <BodyTemplateImportDialog v-model="importVisible" @imported="load" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Grid, List } from '@element-plus/icons-vue';
import auth from '@/plugins/auth';
import PlatformPageHeader from '../../components/PlatformPageHeader.vue';
import BodyTemplateEditor from './BodyTemplateEditor.vue';
import BodyTemplateImportDialog from './BodyTemplateImportDialog.vue';
import { batchBodyTemplates, bodyTemplateAction, listBodyTemplates, type BodyTemplate, type BodyTemplateQuery } from '@/api/xiye/platform/material/bodyTemplates';

const route = useRoute();
const router = useRouter();
const canEdit = computed(() => auth.hasPermi('xiye:bodyTemplate:edit'));
const canPublish = computed(() => auth.hasPermi('xiye:bodyTemplate:publish'));
const query = reactive<BodyTemplateQuery>({ pageNum: 1, pageSize: 8, keyword: '', status: '', gender: '', bodyType: '' });
const rows = ref<BodyTemplate[]>([]);
const total = ref(0);
const loading = ref(false);
const loadError = ref('');
const viewMode = ref<'grid' | 'list'>('grid');
const selectedIds = ref<string[]>([]);
const previewVisible = ref(false);
const previewRow = ref<BodyTemplate>();
const importVisible = ref(false);
const editing = ref(false);
const editId = ref('');
let sequence = 0;

const statusLabels: Record<BodyTemplate['status'], string> = { DRAFT: '草稿', PENDING_REVIEW: '待审核', PUBLISHED: '已上架', REJECTED: '已驳回', OFFLINE: '已下架', ARCHIVED: '已归档' };
const genderOptions = [{ value: '', label: '全部' }, { value: 'FEMALE', label: '女' }, { value: 'MALE', label: '男' }];
const bodyTypeOptions = [{ value: '', label: '全部' }, { value: 'SLIM', label: '纤细' }, { value: 'LEAN', label: '偏瘦' }, { value: 'BALANCED', label: '匀称' }, { value: 'FULL', label: '丰满' }, { value: 'PLUS', label: '大码' }, { value: 'ATHLETIC', label: '运动型' }];
const views = [{ key: 'front', label: '正面' }, { key: 'side', label: '侧面' }, { key: 'back', label: '背面' }] as const;

onMounted(() => {
  Object.assign(query, { keyword: String(route.query.keyword || ''), status: String(route.query.status || ''), gender: String(route.query.gender || ''), bodyType: String(route.query.bodyType || ''), pageNum: Number(route.query.pageNum) || 1, pageSize: Number(route.query.pageSize) || 8 });
  load();
});

async function load() {
  const current = ++sequence;
  loading.value = true;
  loadError.value = '';
  await router.replace({ query: { ...route.query, keyword: query.keyword || undefined, status: query.status || undefined, gender: query.gender || undefined, bodyType: query.bodyType || undefined, pageNum: String(query.pageNum), pageSize: String(query.pageSize) } });
  try {
    const res = await listBodyTemplates(query);
    if (current !== sequence) return;
    rows.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
    selectedIds.value = selectedIds.value.filter(id => rows.value.some(row => row.templateId === id));
  } catch (error: any) {
    if (current === sequence) loadError.value = error?.message || '模板加载失败';
  } finally {
    if (current === sequence) loading.value = false;
  }
}
function applyFilters() { query.pageNum = 1; load(); }
function setFilter(key: 'gender' | 'bodyType', value: string) { query[key] = value; applyFilters(); }
function resetFilters() { Object.assign(query, { keyword: '', status: '', gender: '', bodyType: '', pageNum: 1 }); load(); }
function toggleSelected(id: string, checked: boolean) { selectedIds.value = checked ? [...selectedIds.value, id] : selectedIds.value.filter(item => item !== id); }
function openCreate() { editId.value = ''; editing.value = true; }
function openEdit(id: string) { editId.value = id; editing.value = true; }
function closeEditor() { editing.value = false; editId.value = ''; load(); }
function onSaved(template: BodyTemplate) { editId.value = template.templateId; load(); }
function openPreview(row: BodyTemplate) { previewRow.value = row; previewVisible.value = true; }
function genderText(value: string) { return genderOptions.find(item => item.value === value)?.label || '未指定'; }
function bodyTypeText(value: string) { return bodyTypeOptions.find(item => item.value === value)?.label || value; }
async function runAction(row: BodyTemplate, action: 'publish' | 'offline' | 'archive' | 'copy') {
  const labels = { publish: '上架', offline: '下架', archive: '归档', copy: '复制为草稿' };
  await ElMessageBox.confirm(`确认${labels[action]}「${row.name || row.code}」？`, '操作确认', { type: 'warning' });
  try {
    const res = await bodyTemplateAction(row.templateId, action);
    ElMessage.success(`${labels[action]}成功`);
    if (action === 'copy') openEdit(res.data.templateId);
    else load();
  } catch (error: any) { ElMessage.error(error?.message || '操作失败'); }
}
async function runBatch(action: string) {
  await ElMessageBox.confirm(`本次仅处理已选 ${selectedIds.value.length} 项，确认继续？`, '批量操作', { type: 'warning' });
  const res = await batchBodyTemplates(selectedIds.value, action);
  const failed = res.data.filter(item => !item.success);
  if (failed.length) ElMessage.warning(`成功 ${res.data.length - failed.length} 项；失败：${failed.map(item => item.message).join('；')}`);
  else ElMessage.success('批量操作完成');
  selectedIds.value = [];
  load();
}
</script>

<style scoped lang="scss">
.body-library-page { padding: 18px 22px 28px; background: #f5f6f8; min-height: calc(100vh - 108px); color: #222; }
.result-count { color: #777; font-size: 14px; font-weight: 400; }
.filter-panel { margin: 14px 0; padding: 14px 16px; border: 1px solid #e7e8eb; border-radius: 8px; background: #fff; }
.filter-main { display: flex; align-items: center; gap: 12px; }
.keyword { width: min(360px, 42%); }
.status-select { width: 220px; }
.view-switch { margin-left: auto; }
.filter-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.filter-row > span { width: 40px; color: #666; font-size: 13px; }
.filter-row button { min-width: 48px; height: 30px; padding: 0 14px; border: 1px solid #e3e4e7; border-radius: 5px; background: #fff; color: #444; cursor: pointer; }
.filter-row button.active { border-color: #e6432f; background: #e6432f; color: #fff; }
.filter-row .clear-filter { margin-left: auto; border: 0; color: #888; }
.batch-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 10px 14px; border: 1px solid #f0c6bd; border-radius: 6px; background: #fff8f5; }
.batch-bar > span { margin-right: auto; }
.template-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; min-height: 240px; }
.template-card { min-width: 0; overflow: hidden; border: 1px solid #e1e2e5; border-radius: 7px; background: #fff; }
.template-media { position: relative; display: grid; grid-template-columns: 1fr 1fr; height: 222px; background: #eeeae6; cursor: zoom-in; }
.view-frame { min-width: 0; display: grid; place-items: center; overflow: hidden; color: #999; font-size: 12px; }
.view-frame img { width: 100%; height: 100%; object-fit: contain; }
.card-check { position: absolute; z-index: 2; top: 8px; left: 8px; }
.status-badge { position: absolute; z-index: 2; top: 8px; right: 8px; padding: 3px 7px; border-radius: 4px; background: #eee; color: #666; font-size: 12px; }
.status-badge.published { background: #e3f6e6; color: #31833b; }
.status-badge.pending_review { background: #fff0d7; color: #a05a00; }
.template-info { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px 8px; }
.template-info strong { font-size: 15px; }
.template-info span { color: #777; font-size: 12px; }
.card-actions { display: flex; align-items: center; justify-content: space-around; border-top: 1px solid #eee; padding: 4px 8px; }
.template-table { width: 100%; background: #fff; }
.table-name { display: flex; flex-direction: column; gap: 4px; }.table-name span { color: #888; font-size: 12px; }
.pagination-row { display: flex; align-items: center; justify-content: center; gap: 20px; margin-top: 18px; color: #777; }
.preview-three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.preview-three figure { height: 420px; margin: 0; background: #f1eeea; text-align: center; }
.preview-three img { width: 100%; height: calc(100% - 36px); object-fit: contain; }.preview-three figcaption { line-height: 36px; }
.preview-note { color: #666; }.grid-empty { grid-column: 1 / -1; }.load-error { margin-bottom: 12px; }
@media (max-width: 1200px) { .template-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 800px) { .body-library-page { padding: 12px; }.template-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }.filter-main { flex-wrap: wrap; }.keyword, .status-select { width: 100%; }.view-switch { margin-left: 0; }.template-media { height: 180px; } }
</style>
