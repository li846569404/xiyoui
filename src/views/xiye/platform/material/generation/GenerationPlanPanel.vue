<template>
  <div class="plan-panel">
    <el-alert
      v-if="configBlockers.length"
      type="warning"
      :closable="false"
      show-icon
      title="AI 生成配置尚未就绪"
      class="plan-alert"
    >
      <div class="blocker-line">
        {{ configBlockers.join('；') }}
        <el-button link type="primary" @click="emit('config')">前往模型与费用配置</el-button>
      </div>
    </el-alert>

    <section class="plan-form-card">
      <div class="form-head">
        <div>
          <strong>生成原创计划</strong>
          <span class="muted">先本地编排候选清单，不调用模型；计划可删除、锁定、改词和重排。</span>
        </div>
        <div class="form-head-actions">
          <el-select v-model="selectedRecipeId" clearable placeholder="复用配方" size="small" style="width: 180px" @change="applyRecipe">
            <el-option v-for="recipe in recipes" :key="recipe.recipeId" :label="recipe.name" :value="recipe.recipeId" />
          </el-select>
          <el-button size="small" icon="Collection" @click="saveRecipe">保存配方</el-button>
        </div>
      </div>

      <div class="primary-form">
        <el-form label-position="top" class="plan-form">
          <div class="form-row">
            <el-form-item label="生成类型">
              <el-radio-group v-model="kindModel" @change="loadKind(kindModel)">
                <el-radio-button label="pose">姿势</el-radio-button>
                <el-radio-button label="outfit">服装</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="目标分类">
              <el-select v-model="targetFamily" clearable placeholder="全部大类" style="width: 210px" @change="onFamilyChange">
                <el-option v-for="term in familyTerms" :key="term.code" :label="term.label" :value="term.code" />
              </el-select>
            </el-form-item>
            <el-form-item v-if="kindModel === 'pose' && targetFamily" label="小类（可选）">
              <el-select v-model="targetSubfamily" clearable placeholder="全部小类" style="width: 190px">
                <el-option v-for="term in subfamilyTerms" :key="term.code" :label="term.label" :value="term.code" />
              </el-select>
            </el-form-item>
            <el-form-item label="补充方式">
              <el-radio-group v-model="fillMode">
                <el-radio-button label="count">按数量</el-radio-button>
                <el-radio-button label="gap">按缺口</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="fillMode === 'count'" label="生成数量">
              <el-input-number v-model="count" :min="1" :max="maxCount" controls-position="right" style="width: 142px" />
            </el-form-item>
            <el-form-item v-else label="目标上架数">
              <el-input-number v-model="targetTotal" :min="1" :max="100000" controls-position="right" style="width: 142px" />
            </el-form-item>
            <el-form-item label="">
              <el-button type="primary" icon="MagicStick" :loading="planning" @click="createPlan">生成计划</el-button>
            </el-form-item>
          </div>
        </el-form>
        <el-collapse v-model="advancedOpen" class="advanced-collapse">
          <el-collapse-item name="advanced">
            <template #title>
              <span class="advanced-title">高级选项 <small>目标条件、画幅、缓冲模型与预算说明</small></span>
            </template>
            <div class="advanced-grid">
              <el-form-item v-for="group in advancedGroups" :key="group.key" :label="group.name" class="advanced-item">
                <el-select
                  v-if="!group.multiSelect"
                  :model-value="advancedFilters[group.key]?.[0] || ''"
                  clearable
                  filterable
                  :placeholder="`不限${group.name}`"
                  style="width: 100%"
                  @update:model-value="(value) => setSingleFilter(group.key, value)"
                >
                  <el-option v-for="term in activeTerms(group)" :key="term.code" :label="term.label" :value="term.code" />
                </el-select>
                <el-select
                  v-else
                  v-model="advancedFilters[group.key]"
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                  filterable
                  :placeholder="`不限${group.name}`"
                  style="width: 100%"
                >
                  <el-option v-for="term in activeTerms(group)" :key="term.code" :label="term.label" :value="term.code" />
                </el-select>
              </el-form-item>
              <el-form-item label="服装视图数" class="advanced-item">
                <el-input-number v-model="viewCount" :min="1" :max="3" controls-position="right" style="width: 100%" />
              </el-form-item>
              <el-form-item label="计划随机种子" class="advanced-item">
                <el-input v-model="seed" placeholder="留空自动" />
              </el-form-item>
            </div>
            <div class="config-hint">
              <span>当前模型：{{ config.imageModel || '未配置' }} · 视觉：{{ config.visionModel || '未配置' }} · 画幅：{{ config.imageSize || '未配置' }}</span>
              <span>批次预算 {{ money(config.batchBudget, config.currency || 'CNY') }} · 日预算 {{ money(config.dailyBudget, config.currency || 'CNY') }} · 并发 {{ config.maxConcurrency || '—' }}</span>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </section>

    <template v-if="plan">
      <section v-if="planSummary" class="plan-summary">
        <div>
          <span>计划记录</span>
          <strong>{{ plan.recordCount }}</strong>
        </div>
        <div>
          <span>图片文件 / 模型调用</span>
          <strong>{{ plan.imageFileCount }} / {{ plan.modelCallCount }}</strong>
        </div>
        <div>
          <span>预计费用</span>
          <strong :class="{ warn: !plan.estimatedCost }">{{ money(plan.estimatedCost, plan.currency || config.currency || 'CNY') }}</strong>
        </div>
        <div>
          <span>预计重复</span>
          <strong :class="{ warn: plan.estimatedDuplicateCount > 0 }">{{ plan.estimatedDuplicateCount }}</strong>
        </div>
        <div v-if="plan.gap !== undefined">
          <span>当前缺口</span>
          <strong>{{ plan.gap }}</strong>
        </div>
      </section>

      <el-alert
        v-for="blocker in plan.blockers"
        :key="blocker"
        type="warning"
        :closable="false"
        show-icon
        :title="blocker"
        class="plan-blocker"
      />

      <section class="plan-toolbar">
        <div class="plan-toolbar-info">
          <strong>候选计划</strong>
          <span class="muted">共 {{ plan.recordCount }} 行；已锁定 {{ plan.items.filter((item) => item.locked).length }} 行</span>
        </div>
        <div class="plan-toolbar-actions">
          <el-button size="small" @click="clearPlan">清空计划</el-button>
          <el-button
            size="small"
            :disabled="!canCreateBatch || !plan.items.length"
            :loading="creating"
            @click="createSample"
          >试一条（先验证小样）</el-button>
          <el-button
            size="small"
            type="primary"
            :disabled="!canCreateBatch || !plan.items.length"
            :loading="creating"
            @click="createDraftBatch"
          >创建任务批次</el-button>
        </div>
      </section>

      <el-table :data="plan.items" row-key="planKey" class="plan-table" max-height="640">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="prompt-expand">
              <div class="prompt-label">实际提示词 <el-button size="small" text icon="Copy" @click="copy(row.prompt)">复制</el-button></div>
              <pre>{{ row.prompt }}</pre>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="#" width="52">
          <template #default="{ row }">{{ row.sequence }}</template>
        </el-table-column>
        <el-table-column label="原创方案" min-width="280">
          <template #default="{ row }">
            <div class="plan-item-title">
              <strong>{{ row.title }}</strong>
              <small>{{ row.brief }}</small>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="输出" width="150">
          <template #default="{ row }">
            <div class="output-tags">
              <el-tag v-for="output in row.outputs" :key="output" size="small" effect="plain">{{ output }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="目标标签" min-width="180">
          <template #default="{ row }">
            <span class="term-count">{{ row.targetTerms?.length || 0 }} 个</span>
            <span v-if="row.duplicate" class="duplicate-flag">预计重复</span>
          </template>
        </el-table-column>
        <el-table-column label="预估" width="106" align="right">
          <template #default="{ row }">{{ row.costEstimate ? money(row.costEstimate, plan.currency || 'CNY') : '未配置' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="182" fixed="right">
          <template #default="{ row, $index }">
            <el-button link type="primary" :disabled="row.locked" @click="openItemEdit(row)">编辑</el-button>
            <el-button link type="primary" :disabled="row.locked || $index === 0" @click="moveItem($index, -1)">上移</el-button>
            <el-button link type="primary" :disabled="row.locked || $index === plan.items.length - 1" @click="moveItem($index, 1)">下移</el-button>
            <el-button link :type="row.locked ? 'warning' : 'info'" @click="row.locked = !row.locked">{{ row.locked ? '解锁' : '锁定' }}</el-button>
            <el-button link type="danger" :disabled="row.locked" @click="removeItem($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <el-dialog v-model="itemDialog" title="编辑原创方案" width="720px" destroy-on-close>
      <el-form label-position="top">
        <el-form-item label="标题" required>
          <el-input v-model="editItem.title" maxlength="255" />
        </el-form-item>
        <el-form-item label="方案描述">
          <el-input v-model="editItem.brief" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="提示词" required>
          <el-input v-model="editItem.prompt" type="textarea" :rows="9" />
        </el-form-item>
        <el-form-item label="目标标签">
          <MaterialTagSelect v-model="editItem.targetTerms" :dimensions="dictionary?.dimensions || []" />
        </el-form-item>
        <el-form-item label="输出">
          <el-select v-model="editItem.outputs" multiple style="width: 100%" disabled>
            <el-option v-for="output in editItem.outputs" :key="output" :label="output" :value="output" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="itemDialog = false">取消</el-button>
        <el-button type="primary" @click="saveItemEdit">保存方案</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import MaterialTagSelect from '../components/MaterialTagSelect.vue';
import {
  createGenerationBatch,
  getDictionary,
  getGenerationConfig,
  getGenerationGap,
  listRecipes,
  planGeneration,
  saveRecipe as saveGenerationRecipe,
  startGenerationBatch
} from '@/api/xiye/platform/material';
import type {
  MaterialAiConfig,
  MaterialDictionary,
  MaterialDimension,
  MaterialGap,
  MaterialKind,
  MaterialPlan,
  MaterialPlanItem,
  MaterialPlanRequest,
  MaterialRecipe,
  MaterialTerm
} from '@/api/xiye/platform/material/types';
import { money, moneyRaw } from '../utils';

const props = defineProps<{ kind: 'pose' | 'outfit'; configRevision?: number }>();
const emit = defineEmits<{
  (e: 'created', batchId: string): void;
  (e: 'config'): void;
}>();

const kindModel = ref<'pose' | 'outfit'>(props.kind);
const dictionary = ref<MaterialDictionary | null>(null);
const config = ref<MaterialAiConfig>({} as MaterialAiConfig);
const recipes = ref<MaterialRecipe[]>([]);
const selectedRecipeId = ref('');
const planning = ref(false);
const creating = ref(false);
const plan = ref<MaterialPlan | null>(null);
const gap = ref<MaterialGap | null>(null);
const fillMode = ref<'count' | 'gap'>('count');
const targetFamily = ref('');
const targetSubfamily = ref('');
const count = ref(4);
const targetTotal = ref(20);
const advancedOpen = ref<string[]>([]);
const advancedFilters = reactive<Record<string, string[]>>({});
const viewCount = ref(2);
const seed = ref('');
const itemDialog = ref(false);
const editItem = reactive<MaterialPlanItem>({
  planKey: '',
  title: '',
  brief: '',
  prompt: '',
  targetTerms: [],
  outputs: []
});

const dimensions = computed(() => dictionary.value?.dimensions || []);
const familyDimension = computed(() => dimensions.value.find((dimension) => dimension.key === 'family'));
const subfamilyDimension = computed(() => dimensions.value.find((dimension) => dimension.key === 'subfamily'));
const familyTerms = computed(() => activeTerms(familyDimension.value));
const subfamilyTerms = computed(() =>
  activeTerms(subfamilyDimension.value).filter((term) => !targetFamily.value || term.parentCode === targetFamily.value)
);
const advancedGroups = computed(() =>
  dimensions.value.filter((dimension) => {
    if (dimension.key === 'family') return false;
    if (dimension.key === 'subfamily') return false;
    return dimension.status === '0';
  })
);
const configBlockers = computed(() => config.value.blockers || []);
const maxCount = computed(() => Math.min(200, config.value.batchLimit || 20));
const planSummary = computed(() => Boolean(plan.value));
const canCreateBatch = computed(() =>
  Boolean(plan.value?.items?.length) && !configBlockers.value.length && !plan.value?.blockers?.some((item) => item.includes('超过批次上限'))
);

watch(
  () => props.configRevision,
  () => refreshConfig()
);

watch(
  () => props.kind,
  (value) => {
    if (value !== kindModel.value) loadKind(value);
  }
);

onMounted(() => {
  kindModel.value = props.kind;
  loadKind(props.kind);
});

async function loadKind(kind: 'pose' | 'outfit') {
  kindModel.value = kind;
  plan.value = null;
  gap.value = null;
  targetFamily.value = '';
  targetSubfamily.value = '';
  Object.keys(advancedFilters).forEach((key) => delete advancedFilters[key]);
  selectedRecipeId.value = '';
  try {
    const [dict, cfg, recipeRes] = await Promise.all([getDictionary(kind, true), getGenerationConfig(), listRecipes(kind)]);
    dictionary.value = dict.data;
    config.value = cfg.data;
    recipes.value = recipeRes.data || [];
  } catch (error: any) {
    ElMessage.error(error?.message || '生成配置加载失败');
  }
}

function activeTerms(dimension?: MaterialDimension): MaterialTerm[] {
  return (dimension?.terms || []).filter((term) => term.status === '0');
}

function onFamilyChange() {
  targetSubfamily.value = '';
}

function setSingleFilter(key: string, value: string) {
  if (value) advancedFilters[key] = [value];
  else delete advancedFilters[key];
}

function buildFilters(): Record<string, string[]> {
  const filters: Record<string, string[]> = {};
  if (targetFamily.value) filters.family = [targetFamily.value];
  if (kindModel.value === 'pose' && targetSubfamily.value) filters.subfamily = [targetSubfamily.value];
  for (const [key, values] of Object.entries(advancedFilters)) {
    const clean = (values || []).filter(Boolean);
    if (clean.length) filters[key] = clean;
  }
  return filters;
}

function buildRequest(): MaterialPlanRequest {
  return {
    kind: kindModel.value,
    name: `${kindModel.value === 'pose' ? 'AI 原创姿势' : 'AI 原创服装'} ${new Date().toLocaleDateString('zh-CN')}`,
    targetTotal: fillMode.value === 'gap' ? targetTotal.value : null,
    count: fillMode.value === 'count' ? count.value : null,
    filters: buildFilters(),
    sampleOnly: false,
    advanced: {
      viewCount: kindModel.value === 'outfit' ? viewCount.value : 1,
      ...(seed.value.trim() ? { seed: seed.value.trim() } : {})
    }
  };
}

async function refreshConfig() {
  try {
    const res = await getGenerationConfig();
    config.value = res.data;
  } catch {
    // 生成计划前尽量刷新配置；失败时仍展示已有配置。
  }
}

async function createPlan() {
  await refreshConfig();
  planning.value = true;
  try {
    const request = buildRequest();
    const res = await planGeneration(request);
    plan.value = res.data;
    gap.value = null;
    if (!res.data.items?.length) ElMessage.warning('没有生成候选行，请检查条件或数量');
  } catch (error: any) {
    ElMessage.error(error?.message || '生成计划失败');
  } finally {
    planning.value = false;
  }
}

function canConfirmCreate() {
  if (!canCreateBatch.value) return false;
  if (plan.value?.estimatedCost && config.value.batchBudget) {
    const estimate = Number(moneyRaw(plan.value.estimatedCost));
    const budget = Number(moneyRaw(config.value.batchBudget));
    if (Number.isFinite(estimate) && Number.isFinite(budget) && estimate > budget) {
      ElMessage.warning('预计费用超过批次预算上限，请拆分计划或调整预算');
      return false;
    }
  }
  return true;
}

async function createDraftBatch() {
  if (!plan.value || !canConfirmCreate()) return;
  creating.value = true;
  try {
    const res = await createGenerationBatch({
      name: plan.value.name || `AI 素材计划 ${new Date().toLocaleString('zh-CN')}`,
      libraryKind: kindModel.value,
      sampleOnly: false,
      targetTotal: plan.value.targetTotal,
      requestedCount: plan.value.requestedCount,
      items: plan.value.items,
      request: plan.value.recipe || buildRequest()
    });
    ElMessage.success('任务批次已创建，请在任务中确认预算后启动');
    emit('created', res.data.batch.batchId);
  } catch (error: any) {
    ElMessage.error(error?.message || '创建批次失败');
  } finally {
    creating.value = false;
  }
}

async function createSample() {
  if (!plan.value || !canConfirmCreate()) return;
  const item = plan.value.items[0];
  if (!item) return;
  try {
    await ElMessageBox.confirm(
      `先试一条会立即调用模型并可能产生费用，预计 ${money(item.costEstimate, plan.value.currency || config.value.currency || 'CNY')}。确认继续？`,
      '试一条原创素材',
      { type: 'warning', confirmButtonText: '确认试生成' }
    );
    creating.value = true;
    const sampleRequest = {
      ...(plan.value.recipe || buildRequest()),
      sampleOnly: true
    };
    const res = await createGenerationBatch({
      name: `${plan.value.name || 'AI 素材'} · 试一条`,
      libraryKind: kindModel.value,
      sampleOnly: true,
      targetTotal: plan.value.targetTotal,
      requestedCount: plan.value.requestedCount || plan.value.recordCount || plan.value.items.length,
      items: [item],
      request: sampleRequest
    });
    const batchId = res.data.batch.batchId;
    await startGenerationBatch(batchId);
    ElMessage.success('小样已排队生成，可在任务中查看进度');
    emit('created', batchId);
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '试生成失败');
  } finally {
    creating.value = false;
  }
}

function openItemEdit(item: any) {
  Object.assign(editItem, JSON.parse(JSON.stringify(item)));
  itemDialog.value = true;
}

function saveItemEdit() {
  if (!editItem.title.trim() || !editItem.prompt.trim()) {
    ElMessage.warning('标题和提示词不能为空');
    return;
  }
  const target = plan.value?.items.find((item) => item.planKey === editItem.planKey);
  if (!target) return;
  target.title = editItem.title;
  target.brief = editItem.brief;
  target.prompt = editItem.prompt;
  target.targetTerms = [...editItem.targetTerms];
  itemDialog.value = false;
  ElMessage.success('方案已更新');
}

function moveItem(index: number, delta: number) {
  if (!plan.value) return;
  const targetIndex = index + delta;
  if (targetIndex < 0 || targetIndex >= plan.value.items.length) return;
  const [item] = plan.value.items.splice(index, 1);
  if (item?.locked) return;
  plan.value.items.splice(targetIndex, 0, item);
  plan.value.items.forEach((row, i) => (row.sequence = i + 1));
}

function removeItem(index: number) {
  if (!plan.value?.items[index]) return;
  if (plan.value.items[index].locked) return;
  plan.value.items.splice(index, 1);
  plan.value.items.forEach((row, i) => (row.sequence = i + 1));
}

function clearPlan() {
  plan.value = null;
  gap.value = null;
}

async function saveRecipe() {
  if (!plan.value) {
    ElMessage.info('先生成一份计划');
    return;
  }
  try {
    const result = await ElMessageBox.prompt('为当前计划条件保存一个可复用配方。', '保存配方', {
      inputPlaceholder: '例如：现代日常女装 · 春季缺口',
      inputValidator: (value) => Boolean(value && value.trim()) || '请输入配方名称'
    });
    await saveGenerationRecipe({
      name: result.value,
      libraryKind: kindModel.value,
      body: plan.value.recipe || buildRequest()
    });
    ElMessage.success('配方已保存');
    const res = await listRecipes(kindModel.value);
    recipes.value = res.data || [];
  } catch (error: any) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error?.message || '保存配方失败');
  }
}

function applyRecipe(recipeId: string) {
  const recipe = recipes.value.find((item) => item.recipeId === recipeId);
  if (!recipe) return;
  const body = recipe.body || {};
  if (recipe.libraryKind === 'pose' || recipe.libraryKind === 'outfit') {
    kindModel.value = recipe.libraryKind;
  }
  targetFamily.value = body.filters?.family?.[0] || '';
  targetSubfamily.value = body.filters?.subfamily?.[0] || '';
  fillMode.value = body.targetTotal ? 'gap' : 'count';
  count.value = body.count || count.value;
  targetTotal.value = body.targetTotal || targetTotal.value;
  seed.value = body.advanced?.seed || '';
  Object.keys(advancedFilters).forEach((key) => delete advancedFilters[key]);
  for (const [key, values] of Object.entries(body.filters || {})) {
    if (!['family', 'subfamily'].includes(key)) {
      advancedFilters[key] = [...(values as string[])];
    }
  }
  viewCount.value = body.advanced?.viewCount || viewCount.value;
  ElMessage.success('已载入配方条件，可重新生成计划');
}

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    ElMessage.success('已复制');
  } catch {
    ElMessage.warning('浏览器未允许复制');
  }
}
</script>

<style scoped lang="scss">
.plan-panel {
  min-width: 0;
}
.plan-alert {
  margin-bottom: 12px;
}
.blocker-line {
  margin-top: 6px;
  line-height: 1.6;
}
.plan-form-card {
  padding: 14px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
}
.form-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eef1f4;
}
.form-head strong {
  margin-right: 8px;
  color: #333c47;
  font-size: 15px;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
.form-head-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.primary-form {
  padding-top: 12px;
}
.form-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0 14px;
}
.form-row :deep(.el-form-item) {
  margin-bottom: 10px;
}
.advanced-collapse {
  border-top: none;
}
.advanced-title {
  color: #4b5662;
  font-size: 13px;
  font-weight: 500;
}
.advanced-title small {
  margin-left: 6px;
  color: #98a0a9;
  font-weight: 400;
}
.advanced-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 14px;
}
.advanced-item {
  margin-bottom: 8px;
}
.config-hint {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px 14px;
  padding: 8px 10px;
  border: 1px solid #e8edf2;
  border-radius: 5px;
  background: #fafbfc;
  color: #7e8894;
  font-size: 12px;
  line-height: 1.6;
}
.plan-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
  margin-top: 12px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
}
.plan-summary > div {
  flex: 1 1 150px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 11px 13px;
  border-right: 1px solid #eef1f4;
}
.plan-summary > div:last-child {
  border-right: none;
}
.plan-summary span {
  color: #929aa3;
  font-size: 11px;
}
.plan-summary strong {
  color: #36404b;
  font-size: 15px;
}
.plan-summary .warn {
  color: #b96a26;
}
.plan-blocker {
  margin-top: 8px;
}
.plan-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 14px 0 8px;
}
.plan-toolbar-info strong {
  margin-right: 8px;
  color: #36404b;
  font-size: 14px;
}
.plan-toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.plan-table {
  border: 1px solid #e6eaee;
  border-radius: 5px;
}
.plan-item-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.plan-item-title strong {
  color: #333c47;
  font-size: 13px;
  font-weight: 500;
}
.plan-item-title small {
  color: #87919c;
  font-size: 11px;
  line-height: 1.55;
  white-space: normal;
}
.prompt-expand {
  padding: 4px 18px 12px;
}
.prompt-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #727d89;
  font-size: 12px;
  margin-bottom: 5px;
}
.prompt-expand pre {
  margin: 0;
  padding: 10px;
  overflow: auto;
  max-height: 240px;
  border: 1px solid #e6eaee;
  border-radius: 4px;
  background: #fafbfc;
  color: #4e5965;
  font: 12px/1.7 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: pre-wrap;
}
.output-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.term-count {
  color: #727c88;
  font-size: 12px;
}
.duplicate-flag {
  margin-left: 6px;
  color: #bd6a26;
  font-size: 11px;
}
@media (max-width: 1050px) {
  .advanced-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 720px) {
  .advanced-grid {
    grid-template-columns: 1fr;
  }
  .form-head {
    align-items: flex-start;
    flex-direction: column;
  }
  .form-head-actions {
    width: 100%;
    flex-wrap: wrap;
  }
}
</style>
