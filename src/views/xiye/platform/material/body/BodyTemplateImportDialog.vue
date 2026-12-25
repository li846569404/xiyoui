<template>
  <el-dialog :model-value="modelValue" title="批量导入身材模板" width="780px" :close-on-click-modal="false" @update:model-value="emit('update:modelValue', $event)" @closed="reset">
    <div class="import-guide">
      <strong>CSV 清单 + 本地图片 ZIP</strong>
      <span>每个模板使用独立目录，按编号匹配 front.jpg、side.jpg、back.jpg，例如 F-008/front.jpg。</span>
      <el-button link type="primary" icon="Download" @click="downloadTemplate">下载字段模板与命名示例</el-button>
    </div>
    <div class="file-pickers">
      <label>CSV 清单<input type="file" accept=".csv,text/csv" @change="selectFile($event, 'manifest')" /><span>{{ manifest?.name || '选择 UTF-8 CSV 文件' }}</span></label>
      <label>图片资源包<input type="file" accept=".zip,application/zip" @change="selectFile($event, 'pack')" /><span>{{ pack?.name || '选择本地 ZIP，不超过 200MB' }}</span></label>
    </div>
    <div v-if="result" class="precheck-result">
      <div class="result-summary"><span>总行数 <strong>{{ result.totalRows }}</strong></span><span class="ok">有效 {{ result.validRows }}</span><span class="bad">错误 {{ result.errorRows }}</span><span>已导入 {{ result.importedRows }}</span></div>
      <el-button v-if="result.errorRows" size="small" icon="Download" @click="downloadErrors">下载失败明细</el-button>
      <el-table :data="result.items" max-height="330" size="small">
        <el-table-column prop="rowNo" label="行号" width="66" />
        <el-table-column prop="code" label="编号" width="120" />
        <el-table-column prop="name" label="名称" width="120" />
        <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag :type="row.status === 'ERROR' ? 'danger' : row.status === 'IMPORTED' ? 'success' : 'info'" size="small">{{ row.status === 'ERROR' ? '错误' : row.status === 'IMPORTED' ? '已导入' : '可导入' }}</el-tag></template></el-table-column>
        <el-table-column prop="message" label="检查结果" min-width="220" show-overflow-tooltip />
      </el-table>
    </div>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">关闭</el-button>
      <el-button type="primary" plain :loading="checking" :disabled="!manifest || !pack" @click="precheck">开始预检</el-button>
      <el-button v-if="result && result.validRows" type="primary" :loading="confirming" :disabled="!['CHECKED', 'FAILED', 'PARTIAL'].includes(result.status)" @click="confirm">确认导入 {{ result.validRows }} 行为草稿</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { confirmBodyTemplateImport, getBodyTemplateCsv, getBodyTemplateImportErrors, precheckBodyTemplateImport, type BodyTemplateImport } from '@/api/xiye/platform/material/bodyTemplates';

defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; imported: [] }>();
const manifest = ref<File>();
const pack = ref<File>();
const result = ref<BodyTemplateImport>();
const checking = ref(false);
const confirming = ref(false);
let requestId = '';

function selectFile(event: Event, type: 'manifest' | 'pack') {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (type === 'manifest') manifest.value = file;
  else pack.value = file;
  result.value = undefined;
  requestId = '';
}
async function precheck() {
  if (!manifest.value || !pack.value) return;
  checking.value = true;
  requestId ||= `body-import-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  try { const res = await precheckBodyTemplateImport(manifest.value, pack.value, requestId); result.value = res.data; ElMessage.success('预检完成，未上架或调用模型'); }
  catch (e: any) { ElMessage.error(e?.message || '预检失败'); }
  finally { checking.value = false; }
}
async function confirm() {
  if (!result.value) return;
  confirming.value = true;
  try { const res = await confirmBodyTemplateImport(result.value.batchId); result.value = res.data; ElMessage.success('导入处理完成'); emit('imported'); }
  catch (e: any) { ElMessage.error(e?.message || '导入失败'); }
  finally { confirming.value = false; }
}
async function downloadTemplate() { const res = await getBodyTemplateCsv(); download('body-template-import.csv', res.data); }
async function downloadErrors() { if (!result.value) return; const res = await getBodyTemplateImportErrors(result.value.batchId); download('body-template-errors.csv', res.data); }
function download(name: string, text: string) { const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); }
function reset() { manifest.value = undefined; pack.value = undefined; result.value = undefined; requestId = ''; }
</script>

<style scoped>
.import-guide { display: flex; flex-direction: column; align-items: flex-start; gap: 7px; padding: 12px; border-radius: 6px; background: #f6f7f9; color: #666; font-size: 13px; }.import-guide strong { color: #222; font-size: 15px; }
.file-pickers { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0; }.file-pickers label { display: flex; flex-direction: column; gap: 8px; padding: 14px; border: 1px dashed #ccc; border-radius: 6px; cursor: pointer; }.file-pickers input { max-width: 100%; font-size: 12px; }.file-pickers span { color: #888; font-size: 12px; overflow-wrap: anywhere; }
.result-summary { display: flex; gap: 20px; margin-bottom: 10px; }.ok { color: #27833a; }.bad { color: #d43d2d; }.precheck-result > .el-button { margin-bottom: 10px; }
</style>
