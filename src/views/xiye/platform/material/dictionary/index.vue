<template>
  <div class="material-page">
    <PlatformPageHeader title="分类与标签" description="维护姿势与服装两库的维度、选项、父子关系、排序、别名和来源词映射；不统计站外参考数量。">
      <template #actions>
        <el-radio-group v-model="kind" @change="loadAbc">
          <el-radio-button label="pose">姿势库</el-radio-button>
          <el-radio-button label="outfit">服装库</el-radio-button>
          <el-radio-button label="styling">妆造库</el-radio-button>
        </el-radio-group>
        <el-button icon="Refresh" :loading="loading" @click="loadAbc">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <el-tabs v-model="activeTab" class="dictionary-tabs">
      <el-tab-pane label="分类选项" name="terms">
        <div class="dict-layout">
          <aside class="dimension-list">
            <div class="side-title">筛选维度 <span>{{ dimensions.length }} 组</span></div>
            <button
              v-for="dimension in dimensions"
              :key="dimension.dimensionId"
              class="dimension-row"
              :class="{ active: selectedDimension?.dimensionId === dimension.dimensionId }"
              @click="selectDimension(dimension)"
            >
              <span>
                <strong>{{ dimension.name }}</strong>
                <small>{{ dimension.key }} · {{ dimension.displayScope === 'top' ? '顶部单级' : '侧栏' }}</small>
              </span>
              <span class="dimension-count">{{ dimension.terms.length }}</span>
            </button>
          </aside>

          <section class="term-panel">
            <div class="term-head">
              <div>
                <strong>{{ selectedDimension?.name || '选择维度' }}</strong>
                <span class="muted">{{ selectedDimension?.key }} · {{ selectedDimension?.multiSelect ? '同组多选' : '单选' }} · {{ selectedDimension?.status === '0' ? '启用' : '停用' }}</span>
              </div>
              <div class="term-tools">
                <el-input
                  v-model="termSearch"
                  size="small"
                  clearable
                  prefix-icon="Search"
                  placeholder="搜索选项名称 / 编码 / 别名"
                  style="width: 250px"
                />
                <el-button type="primary" size="small" icon="Plus" @click="openTerm()">新增标签</el-button>
              </div>
            </div>
            <el-table v-loading="loading" :data="filteredTerms" size="small" class="compact-table" row-key="termId">
              <el-table-column label="名称" min-width="190">
                <template #default="{ row }">
                  <div class="term-name">
                    <strong>{{ row.label }}</strong>
                    <small>{{ row.labelEn }}</small>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="编码" min-width="150">
                <template #default="{ row }"><span class="mono">{{ row.code }}</span></template>
              </el-table-column>
              <el-table-column label="父级" min-width="120">
                <template #default="{ row }">{{ row.parentCode ? parentLabel(row.parentCode) : '—' }}</template>
              </el-table-column>
              <el-table-column label="排序" width="70" align="right">
                <template #default="{ row }">{{ row.sortOrder }}</template>
              </el-table-column>
              <el-table-column label="引用" width="72" align="right">
                <template #default="{ row }">{{ row.usageCount ?? 0 }}</template>
              </el-table-column>
              <el-table-column label="别名 / 来源" min-width="170">
                <template #default="{ row }">
                  <span class="alias-text" :title="row.aliases">{{ row.aliases || '—' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="76">
                <template #default="{ row }">
                  <el-tag :type="row.status === '0' ? 'success' : 'info'" size="small" effect="plain">
                    {{ row.status === '0' ? '启用' : '停用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="190" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="openTerm(row)">编辑</el-button>
                  <el-button link type="primary" @click="openMigrate(row)">迁移</el-button>
                  <el-button link type="danger" @click="removeTerm(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </section>
        </div>
      </el-tab-pane>

      <el-tab-pane label="来源映射" name="maps">
        <div class="map-head">
          <span class="muted">开源包或外部词表 → 本地标签；映射用于导入和自动分类，禁止模糊覆盖。</span>
          <el-button type="primary" size="small" icon="Plus" @click="openMap()">新增映射</el-button>
        </div>
        <el-table v-loading="mapLoading" :data="maps" size="small" class="compact-table" row-key="mapId">
          <el-table-column label="来源系统" prop="sourceSystem" min-width="220" />
          <el-table-column label="维度" prop="dimensionKey" width="120" />
          <el-table-column label="来源词" prop="sourceTerm" min-width="170" />
          <el-table-column label="本地标签" min-width="180">
            <template #default="{ row }">
              <span v-if="row.localTermLabel">{{ row.localTermLabel }} <small class="mono">{{ row.localTermCode }}</small></span>
              <span v-else class="warn-text">待映射</span>
            </template>
          </el-table-column>
          <el-table-column label="备注" prop="remark" min-width="180" />
          <el-table-column label="操作" width="80" fixed="right">
            <template #default="{ row }">
              <el-button link type="danger" @click="removeMap(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="termDialog" :title="termForm.termId ? '编辑标签' : '新增标签'" width="560px" destroy-on-close>
      <el-form label-position="top">
        <div class="dialog-grid">
          <el-form-item label="所属维度">
            <el-input :model-value="selectedDimension?.name" disabled />
          </el-form-item>
          <el-form-item label="排序">
            <el-input-number v-model="termForm.sortOrder" :min="0" :max="99999" controls-position="right" style="width: 100%" />
          </el-form-item>
        </div>
        <div class="dialog-grid">
          <el-form-item label="显示名称" required>
            <el-input v-model="termForm.label" maxlength="128" />
          </el-form-item>
          <el-form-item label="英文名称">
            <el-input v-model="termForm.labelEn" maxlength="160" />
          </el-form-item>
        </div>
        <div class="dialog-grid">
          <el-form-item label="稳定编码">
            <el-input v-model="termForm.code" maxlength="64" placeholder="留空自动生成" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="termForm.status" style="width: 100%">
              <el-option label="启用" value="0" />
              <el-option label="停用" value="1" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="父级（可跨维度，例如小类 → 体态）">
          <el-select v-model="termForm.parentId" clearable filterable style="width: 100%" placeholder="无父级">
            <el-option-group v-for="group in dimensions" :key="group.dimensionId" :label="group.name">
              <el-option
                v-for="term in group.terms.filter((item) => item.termId !== termForm.termId)"
                :key="term.termId"
                :label="`${term.label} · ${term.code}`"
                :value="term.termId"
              />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="别名，分号分隔">
          <el-input v-model="termForm.aliases" maxlength="1000" placeholder="别名1;别名2" />
        </el-form-item>
        <el-form-item label="来源词（保留来源用词，不冒充本地同义词）">
          <el-input v-model="termForm.sourceLabel" maxlength="255" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="termForm.remark" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="termDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveTerm">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="migrateDialog" title="迁移标签引用" width="520px" destroy-on-close>
      <el-alert type="warning" :closable="false" show-icon :title="`将 ${migrateSource?.label} 的引用迁移到同维度另一个标签，不删除已有人工标签语义。`" />
      <el-form label-position="top" class="migrate-form">
        <el-form-item label="目标标签（同维度）" required>
          <el-select v-model="migrateForm.targetTermId" filterable style="width: 100%">
            <el-option
              v-for="term in targetMigrationTerms"
              :key="term.termId"
              :label="`${term.label} · ${term.code}`"
              :value="term.termId"
            />
          </el-select>
        </el-form-item>
        <el-checkbox v-model="migrateForm.disableSource">迁移后停用来源标签</el-checkbox>
      </el-form>
      <template #footer>
        <el-button @click="migrateDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitMigrate">执行迁移</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="mapDialog" title="新增来源映射" width="580px" destroy-on-close>
      <el-form label-position="top">
        <div class="dialog-grid">
          <el-form-item label="来源系统" required>
            <el-input v-model="mapForm.sourceSystem" placeholder="例如 figurecue-open-pack-v2026.12.09" />
          </el-form-item>
          <el-form-item label="维度" required>
            <el-select v-model="mapForm.dimensionId" style="width: 100%">
              <el-option v-for="dimension in dimensions" :key="dimension.dimensionId" :label="dimension.name" :value="dimension.dimensionId" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="来源词" required>
          <el-input v-model="mapForm.sourceTerm" placeholder="保留来源词原始大小写/词形" />
        </el-form-item>
        <el-form-item label="本地标签（留空为待映射）">
          <el-select v-model="mapForm.localTermId" clearable filterable style="width: 100%">
            <el-option
              v-for="term in mapLocalTerms"
              :key="term.termId"
              :label="`${term.label} · ${term.code}`"
              :value="term.termId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="mapForm.remark" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mapDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitMap">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import PlatformPageHeader from '../../components/PlatformPageHeader.vue';
import {
  addTerm,
  deleteTerm,
  deleteTermMap,
  getDictionary,
  getTermImpact,
  getTermMaps,
  migrateTerm,
  saveTermMap,
  updateTerm
} from '@/api/xiye/platform/material';
import type { MaterialDictionary, MaterialDimension, MaterialTerm, MaterialTermMap } from '@/api/xiye/platform/material/types';

const kind = ref<'pose' | 'outfit'>('pose');
const activeTab = ref<'terms' | 'maps'>('terms');
const loading = ref(false);
const mapLoading = ref(false);
const saving = ref(false);
const dictionary = ref<MaterialDictionary | null>(null);
const dimensions = computed(() => dictionary.value?.dimensions || []);
const selectedDimensionId = ref('');
const selectedDimension = computed(() => dimensions.value.find((item) => item.dimensionId === selectedDimensionId.value));
const termSearch = ref('');
const maps = ref<MaterialTermMap[]>([]);

const termDialog = ref(false);
const termForm = reactive({
  termId: '',
  label: '',
  labelEn: '',
  code: '',
  parentId: '',
  sortOrder: 0,
  status: '0',
  aliases: '',
  sourceLabel: '',
  remark: ''
});
const migrateDialog = ref(false);
const migrateSource = ref<MaterialTerm>();
const migrateForm = reactive({ targetTermId: '', disableSource: false });
const mapDialog = ref(false);
const mapForm = reactive({
  dimensionId: '',
  sourceSystem: 'figurecue-open-pack-v2026.12.09',
  sourceTerm: '',
  localTermId: '',
  remark: ''
});

const filteredTerms = computed(() => {
  const search = termSearch.value.trim().toLowerCase();
  return (selectedDimension.value?.terms || []).filter((term) => {
    if (!search) return true;
    return [term.label, term.labelEn, term.code, term.aliases, term.sourceLabel]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(search));
  });
});
const targetMigrationTerms = computed(() =>
  (selectedDimension.value?.terms || []).filter((term) => term.termId !== migrateSource.value?.termId)
);
const mapLocalTerms = computed(() => {
  const dimension = dimensions.value.find((item) => item.dimensionId === mapForm.dimensionId);
  return dimension?.terms || [];
});

onMounted(loadAbc);

async function loadAbc() {
  await Promise.all([loadDictionary(), loadMaps()]);
}

async function loadDictionary() {
  loading.value = true;
  try {
    const res = await getDictionary(kind.value, true);
    dictionary.value = res.data;
    if (!selectedDimensionId.value || !res.data.dimensions.some((d) => d.dimensionId === selectedDimensionId.value)) {
      selectedDimensionId.value = res.data.dimensions[0]?.dimensionId || '';
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '分类数据加载失败');
  } finally {
    loading.value = false;
  }
}

async function loadMaps() {
  mapLoading.value = true;
  try {
    const res = await getTermMaps(kind.value);
    maps.value = res.data || [];
  } catch (error: any) {
    ElMessage.error(error?.message || '来源映射加载失败');
  } finally {
    mapLoading.value = false;
  }
}

function selectDimension(dimension: MaterialDimension) {
  selectedDimensionId.value = dimension.dimensionId;
  termSearch.value = '';
}

function parentLabel(code?: string | null) {
  if (!code) return '';
  for (const dimension of dimensions.value) {
    const found = dimension.terms.find((term) => term.code === code);
    if (found) return `${dimension.name} / ${found.label}`;
  }
  return code;
}

function openTerm(term?: any) {
  if (!selectedDimension.value) return;
  if (term) {
    termForm.termId = term.termId;
    termForm.label = term.label;
    termForm.labelEn = term.labelEn || '';
    termForm.code = term.code;
    termForm.parentId = term.parentId && term.parentId !== '0' ? term.parentId : '';
    termForm.sortOrder = term.sortOrder || 0;
    termForm.status = term.status;
    termForm.aliases = term.aliases || '';
    termForm.sourceLabel = term.sourceLabel || '';
    termForm.remark = term.remark || '';
  } else {
    termForm.termId = '';
    termForm.label = '';
    termForm.labelEn = '';
    termForm.code = '';
    termForm.parentId = '';
    termForm.sortOrder = (selectedDimension.value.terms?.length || 0) + 1;
    termForm.status = '0';
    termForm.aliases = '';
    termForm.sourceLabel = '';
    termForm.remark = '';
  }
  termDialog.value = true;
}

async function saveTerm() {
  if (!termForm.label.trim()) {
    ElMessage.warning('请填写标签名称');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      libraryKind: kind.value,
      dimensionId: selectedDimensionId.value,
      label: termForm.label.trim(),
      labelEn: termForm.labelEn,
      code: termForm.code,
      parentId: termForm.parentId || '0',
      sortOrder: termForm.sortOrder,
      status: termForm.status,
      aliases: termForm.aliases,
      sourceLabel: termForm.sourceLabel,
      remark: termForm.remark
    };
    if (termForm.termId) await updateTerm(termForm.termId, payload);
    else await addTerm(payload);
    ElMessage.success('标签已保存');
    termDialog.value = false;
    await Promise.all([loadDictionary(), loadMaps()]);
  } catch (error: any) {
    ElMessage.error(error?.message || '保存标签失败');
  } finally {
    saving.value = false;
  }
}

async function removeTerm(term: any) {
  try {
    const impact = await getTermImpact(term.termId);
    const data = impact.data;
    if (!data?.deletable) {
      await ElMessageBox.alert(
        `该标签仍有 ${data?.materialCount || 0} 条素材引用、${data?.childCount || 0} 个子项。不能直接删除；请先迁移引用或停用。`,
        '不能直接删除',
        { type: 'warning', confirmButtonText: '知道了' }
      );
      return;
    }
    await ElMessageBox.confirm(`确认删除标签「${term.label}」？`, '删除标签', { type: 'warning' });
    await deleteTerm(term.termId);
    ElMessage.success('标签已删除');
    await Promise.all([loadDictionary(), loadMaps()]);
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '删除失败');
  }
}

function openMigrate(term: any) {
  migrateSource.value = term;
  migrateForm.targetTermId = '';
  migrateForm.disableSource = false;
  migrateDialog.value = true;
}

async function submitMigrate() {
  if (!migrateSource.value || !migrateForm.targetTermId) {
    ElMessage.warning('请选择目标标签');
    return;
  }
  saving.value = true;
  try {
    const res = await migrateTerm(migrateSource.value.termId, migrateForm);
    ElMessage.success(`已迁移 ${res.data?.moved || 0} 条引用`);
    migrateDialog.value = false;
    await Promise.all([loadDictionary(), loadMaps()]);
  } catch (error: any) {
    ElMessage.error(error?.message || '迁移失败');
  } finally {
    saving.value = false;
  }
}

function openMap() {
  mapForm.dimensionId = selectedDimensionId.value;
  mapForm.sourceSystem = 'figurecue-open-pack-v2026.12.09';
  mapForm.sourceTerm = '';
  mapForm.localTermId = '';
  mapForm.remark = '';
  mapDialog.value = true;
}

async function submitMap() {
  if (!mapForm.sourceTerm.trim()) {
    ElMessage.warning('请填写来源词');
    return;
  }
  saving.value = true;
  try {
    await saveTermMap({
      libraryKind: kind.value,
      dimensionId: mapForm.dimensionId,
      sourceSystem: mapForm.sourceSystem,
      sourceTerm: mapForm.sourceTerm,
      localTermId: mapForm.localTermId || null,
      remark: mapForm.remark
    });
    ElMessage.success('来源映射已保存');
    mapDialog.value = false;
    await loadMaps();
  } catch (error: any) {
    ElMessage.error(error?.message || '来源映射保存失败');
  } finally {
    saving.value = false;
  }
}

async function removeMap(map: any) {
  try {
    await ElMessageBox.confirm(`确认删除来源映射「${map.sourceTerm}」？`, '删除映射', { type: 'warning' });
    await deleteTermMap(map.mapId);
    ElMessage.success('映射已删除');
    await loadMaps();
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '删除失败');
  }
}
</script>

<style scoped lang="scss">
.material-page {
  min-width: 0;
}
.dictionary-tabs {
  margin-top: 10px;
}
.dict-layout {
  display: grid;
  grid-template-columns: 238px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
.dimension-list {
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
}
.side-title {
  display: flex;
  justify-content: space-between;
  padding: 11px 12px;
  border-bottom: 1px solid #eef1f4;
  color: #3a434e;
  font-size: 13px;
  font-weight: 600;
}
.side-title span {
  color: #929aa3;
  font-weight: 400;
  font-size: 12px;
}
.dimension-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 9px 12px;
  border: none;
  border-bottom: 1px solid #f1f3f5;
  background: #fff;
  text-align: left;
  cursor: pointer;
}
.dimension-row:hover {
  background: #f8f9fb;
}
.dimension-row.active {
  background: #fff5ef;
  box-shadow: none;
}
.dimension-row span:first-child {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.dimension-row strong {
  color: #3b444f;
  font-size: 13px;
  font-weight: 500;
}
.dimension-row small {
  color: #9aa1aa;
  font-size: 11px;
}
.dimension-count {
  min-width: 26px;
  padding: 2px 6px;
  border-radius: 8px;
  background: #f2f4f6;
  color: #77828e;
  font-size: 11px;
  text-align: center;
}
.term-panel {
  min-width: 0;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
  padding: 12px;
}
.term-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}
.term-head strong {
  margin-right: 8px;
  color: #303740;
  font-size: 15px;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
.term-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.term-name {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.term-name strong {
  color: #333b45;
  font-size: 13px;
  font-weight: 500;
}
.term-name small {
  color: #98a0a9;
  font-size: 11px;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}
.alias-text {
  display: block;
  overflow: hidden;
  color: #76808b;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.warn-text {
  color: #c07a22;
}
.map-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.dialog-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.migrate-form {
  padding-top: 12px;
}
@media (max-width: 850px) {
  .dict-layout {
    grid-template-columns: 1fr;
  }
  .dimension-list {
    max-height: 240px;
    overflow: auto;
  }
  .dialog-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
