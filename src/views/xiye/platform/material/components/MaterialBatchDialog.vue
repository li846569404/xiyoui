<template>
  <el-dialog
    :model-value="modelValue"
    title="批量编辑标签"
    width="680px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="batch-head">
      已选择 <strong>{{ selectedIds.length }}</strong> 条素材。切换查询会清空选择；仅本页和跨页保留的 ID 生效。
    </div>
    <el-form label-position="top">
      <el-form-item label="操作方式">
        <el-radio-group v-model="form.mode" @change="resetPreview">
          <el-radio-button value="ADD">追加</el-radio-button>
          <el-radio-button value="REMOVE">移除</el-radio-button>
          <el-radio-button value="REPLACE">替换</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="目标标签">
        <MaterialTagSelect v-model="form.tagCodes" :dimensions="dimensions" @update:model-value="resetPreview" />
      </el-form-item>
    </el-form>
    <el-alert
      v-if="form.mode === 'REPLACE'"
      type="warning"
      :closable="false"
      show-icon
      title="替换会先移除本条素材当前标签，再写入目标标签；请先预检并核对影响数量。"
      class="replace-alert"
    />
    <div v-if="previewResult" class="preview-box">
      <div class="preview-summary">
        影响 {{ previewResult.affectedCount }} / {{ previewResult.selectedCount }} 条，跳过 {{ previewResult.skippedCount }} 条。
      </div>
      <div v-if="previewResult.results?.length" class="preview-results">
        <div v-for="result in previewResult.results.slice(0, 30)" :key="result.materialId" class="preview-row">
          <el-tag size="small" :type="result.success ? 'success' : 'danger'">{{ result.success ? '完成' : '失败' }}</el-tag>
          <span class="mono">{{ result.materialId }}</span>
          <span>{{ result.message }}</span>
        </div>
      </div>
      <div v-if="previewResult.messages?.length" class="preview-messages">{{ previewResult.messages.join('；') }}</div>
    </div>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button :loading="previewing" @click="preview">预检</el-button>
      <el-button type="primary" :loading="applying" :disabled="!previewResult" @click="apply">确认执行</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import MaterialTagSelect from './MaterialTagSelect.vue';
import { batchApplyMaterials, batchPreviewMaterials, getDictionary } from '@/api/xiye/platform/material';
import type { MaterialKind } from '@/api/xiye/platform/material/types';

const props = defineProps<{
  modelValue: boolean;
  selectedIds: string[];
  kind: MaterialKind;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'applied'): void;
}>();

const dictionary = ref<any>(null);
const dimensions = computed(() => dictionary.value?.dimensions || []);
const form = reactive({ mode: 'ADD', tagCodes: [] as string[] });
const previewResult = ref<any>(null);
const previewing = ref(false);
const applying = ref(false);

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      resetPreview();
      loadDictionary().catch(() => undefined);
    }
  }
);

async function loadDictionary() {
  const res = await getDictionary(props.kind, true);
  dictionary.value = res.data;
}

function resetPreview() {
  previewResult.value = null;
}

async function preview() {
  if (!dictionary.value) {
    try {
      await loadDictionary();
    } catch (error: any) {
      ElMessage.error(error?.message || '标签加载失败');
      return;
    }
  }
  previewing.value = true;
  try {
    const res = await batchPreviewMaterials({
      materialIds: props.selectedIds,
      mode: form.mode,
      tagCodes: form.tagCodes,
      dryRun: true
    });
    previewResult.value = res.data;
  } catch (error: any) {
    ElMessage.error(error?.message || '预检失败');
  } finally {
    previewing.value = false;
  }
}

async function apply() {
  applying.value = true;
  try {
    const res = await batchApplyMaterials({
      materialIds: props.selectedIds,
      mode: form.mode,
      tagCodes: form.tagCodes,
      dryRun: false
    });
    ElMessage.success(`批量完成，影响 ${res.data?.affectedCount || 0} 条`);
    emit('applied');
    emit('update:modelValue', false);
  } catch (error: any) {
    ElMessage.error(error?.message || '批量执行失败');
  } finally {
    applying.value = false;
  }
}
</script>

<style scoped>
.batch-head {
  margin-bottom: 14px;
  color: #4b5563;
  font-size: 13px;
  line-height: 1.6;
}
.replace-alert {
  margin-bottom: 12px;
}
.preview-box {
  padding: 12px;
  border: 1px solid #e4e8ec;
  border-radius: 6px;
  background: #fafbfc;
}
.preview-summary {
  color: #303741;
  font-size: 13px;
  margin-bottom: 8px;
}
.preview-results {
  max-height: 220px;
  overflow: auto;
}
.preview-row {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 5px 0;
  font-size: 12px;
  color: #5c6470;
  border-bottom: 1px solid #eef1f4;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
