<template>
  <div class="styling-gen-panel">
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="只生成缺图妆造样片。先本地生成计划并展示预计图片数量与费用；创建草稿批次后仍需在任务中确认费用，未确认后端拒绝调用收费模型。"
    />

    <section class="form-card">
      <div class="form-head">
        <div>
          <strong>妆造缺图批量制作计划</strong>
          <span class="muted">按素材编号绑定既有草稿，成功后自动关联样图并进入审核。</span>
        </div>
      </div>
      <el-form label-position="top">
        <div class="form-row">
          <el-form-item label="批次名称">
            <el-input v-model.trim="form.name" placeholder="例如：首批妆造270张样片" style="width: 260px" />
          </el-form-item>
          <el-form-item label="妆造类型">
            <el-select v-model="form.stylingType" clearable placeholder="全部类型" style="width: 150px">
              <el-option label="妆容" value="makeup" />
              <el-option label="发型" value="hair" />
              <el-option label="发色" value="hair_color" />
              <el-option label="配饰" value="accessory" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model.trim="form.keyword" clearable placeholder="编号/名称/描述" style="width: 200px" />
          </el-form-item>
          <el-form-item label="范围">
            <el-radio-group v-model="form.mode">
              <el-radio-button label="ALL_MISSING">全部缺图素材</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="">
            <el-button type="primary" icon="MagicStick" :loading="planning" @click="runPlan">生成计划</el-button>
          </el-form-item>
        </div>

        <el-collapse v-model="settingsOpen">
          <el-collapse-item name="settings">
            <template #title>
              <span>统一参考模特 / 背景 / 构图 <small class="muted">留空时按妆容、发型、配饰使用默认统一设置</small></span>
            </template>
            <div class="settings-grid">
              <el-form-item label="统一参考模特（可选）">
                <el-input v-model.trim="form.settings.referenceModel" type="textarea" :rows="2" placeholder="例如：同一位自有成年模特，锁骨以上正面近景，柔光。留空按类型默认。配饰默认无人物。" />
              </el-form-item>
              <el-form-item label="统一背景">
                <el-input v-model.trim="form.settings.background" placeholder="默认：暖浅灰背景" />
              </el-form-item>
              <el-form-item label="统一构图">
                <el-input v-model.trim="form.settings.composition" placeholder="默认：正方形，主体居中" />
              </el-form-item>
            </div>
          </el-collapse-item>
        </el-collapse>
      </el-form>
    </section>

    <template v-if="plan">
      <section class="plan-summary">
        <div><span>缺图素材</span><strong>{{ plan.requestedCount }}</strong></div>
        <div><span>计划记录</span><strong>{{ plan.recordCount }}</strong></div>
        <div><span>预计图片</span><strong>{{ plan.imageFileCount }}</strong></div>
        <div><span>预计模型调用</span><strong>{{ plan.modelCallCount }}</strong></div>
        <div><span>预计费用</span><strong :class="{ warn: plan.estimatedCost == null }">{{ plan.estimatedCost == null ? '未配置单价' : money(plan.estimatedCost, plan.currency || 'CNY') }}</strong></div>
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

      <div class="toolbar">
        <span class="muted">共 {{ plan.items.length }} 条候选；生成前只保存计划与费用，不触发模型调用。</span>
        <el-button type="primary" :disabled="!canCreate" :loading="creating" @click="createBatch">创建批次（草稿）</el-button>
      </div>

      <el-table :data="plan.items" size="small" max-height="520">
        <el-table-column label="#" width="48" prop="sequence" />
        <el-table-column label="素材" min-width="220">
          <template #default="{ row }">
            <strong>{{ row.title }}</strong>
            <div class="muted">{{ row.variables?.targetMaterialId }} · {{ row.targetLabel || '' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="目标版本" width="90">
          <template #default="{ row }">v{{ row.variables?.targetVersion || '—' }}</template>
        </el-table-column>
        <el-table-column label="输出" width="100">
          <template #default="{ row }">{{ (row.outputs || []).join(' / ') }}</template>
        </el-table-column>
        <el-table-column label="预计" width="110" align="right">
          <template #default="{ row }">{{ row.costEstimate == null ? '未配置' : money(row.costEstimate, plan.currency || 'CNY') }}</template>
        </el-table-column>
        <el-table-column type="expand">
          <template #default="{ row }">
            <pre class="prompt">{{ row.prompt }}</pre>
          </template>
        </el-table-column>
      </el-table>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { createGenerationBatch, planStylingGeneration } from '@/api/xiye/platform/material';
import type { MaterialPlan } from '@/api/xiye/platform/material/types';
import { money } from '../utils';

const emit = defineEmits<{ (e: 'created', batchId: string): void }>();

const form = reactive({
  name: '妆造缺图批量制作',
  mode: 'ALL_MISSING',
  stylingType: '',
  keyword: '',
  settings: {
    referenceModel: '',
    background: '暖浅灰背景',
    composition: '正方形，主体居中'
  }
});
const settingsOpen = ref<string[]>([]);
const planning = ref(false);
const creating = ref(false);
const plan = ref<MaterialPlan | null>(null);

const canCreate = computed(() => !!plan.value && plan.value.items.length > 0 && plan.value.blockers.length === 0);

async function runPlan() {
  planning.value = true;
  try {
    const res = await planStylingGeneration({
      name: form.name,
      mode: form.mode as 'ALL_MISSING',
      stylingType: form.stylingType || undefined,
      keyword: form.keyword || undefined,
      settings: { ...form.settings }
    });
    plan.value = res.data;
    if (res.data.recordCount === 0) {
      ElMessage.warning('当前没有缺图素材');
    } else {
      ElMessage.success(`已生成计划：${res.data.recordCount} 条，预计图片 ${res.data.imageFileCount} 张`);
    }
  } catch (err: any) {
    ElMessage.error(err?.message || '计划生成失败');
  } finally {
    planning.value = false;
  }
}

async function createBatch() {
  if (!plan.value) return;
  try {
    await ElMessageBox.confirm(
      `将创建草稿批次：${plan.value.recordCount} 条，预计图片 ${plan.value.imageFileCount} 张，预计费用 ${plan.value.estimatedCost == null ? '未配置' : money(plan.value.estimatedCost, plan.value.currency || 'CNY')}。创建后仍需在任务中确认费用才会调用模型。`,
      '创建妆造生成批次',
      { type: 'warning', confirmButtonText: '创建草稿批次' }
    );
    creating.value = true;
    const res = await createGenerationBatch({
      name: form.name || '妆造缺图批量制作',
      libraryKind: 'styling',
      sampleOnly: false,
      targetTotal: null,
      requestedCount: plan.value.requestedCount,
      items: plan.value.items,
      styleOptions: { ...form.settings }
    });
    ElMessage.success('妆造草稿批次已创建，请在任务中确认费用后启动');
    emit('created', res.data.batch.batchId);
  } catch (err: any) {
    if (err !== 'cancel' && err !== 'close') ElMessage.error(err?.message || '创建批次失败');
  } finally {
    creating.value = false;
  }
}
</script>

<style scoped lang="scss">
.styling-gen-panel { display: flex; flex-direction: column; gap: 12px; }
.form-card { border: 1px solid #e4e4e7; border-radius: 8px; padding: 14px 16px; background: #fff; }
.form-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
.form-head strong { font-size: 15px; }
.muted { color: #929aa3; font-size: 12px; font-weight: 400; }
.form-row { display: flex; flex-wrap: wrap; gap: 0 16px; align-items: flex-end; }
.settings-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
.plan-summary { display: flex; gap: 24px; flex-wrap: wrap; padding: 12px 16px; border-radius: 8px; background: #f4f4f5; }
.plan-summary div { display: flex; flex-direction: column; gap: 3px; }
.plan-summary span { color: #71717a; font-size: 12px; }
.plan-summary strong { font-size: 18px; color: #18181b; }
.plan-summary .warn { color: #b45309; }
.plan-blocker { margin: 0; }
.toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.prompt { white-space: pre-wrap; font-size: 12px; color: #3f3f46; line-height: 1.6; margin: 0; }
@media (max-width: 900px) { .settings-grid { grid-template-columns: 1fr; } }
</style>
