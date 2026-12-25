<template>
  <el-dialog
    :model-value="modelValue"
    title="妆造草稿试穿能力批量修正"
    width="1020px"
    destroy-on-close
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="cap-wrap">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="先预检、再勾选确认。只修改通过许可且版本匹配的草稿，不自动放开全库，不改变肖像/色卡不入模规则。"
      />

      <div class="cap-toolbar">
        <el-radio-group v-model="mode">
          <el-radio-button label="TEXT_ONLY">可按文字/色值试穿</el-radio-button>
          <el-radio-button label="PRODUCT_REF">可用商品参考图</el-radio-button>
          <el-radio-button label="DISPLAY_ONLY">仅展示</el-radio-button>
        </el-radio-group>
        <el-button type="primary" plain :loading="previewing" @click="runPreview">预检全部妆造草稿</el-button>
      </div>

      <div v-if="preview" class="cap-summary">
        <span>共 {{ preview.total }} 条</span>
        <span class="ok">可启用 {{ preview.readyCount }}</span>
        <span>跳过 {{ preview.skipCount }}</span>
        <span class="err">非法 {{ preview.invalidCount }}</span>
        <span>仅展示能力 {{ preview.displayOnlyCount }}</span>
        <span>可文字试穿 {{ preview.textTryOnCount }}</span>
        <span>可用商品图 {{ preview.productRefCount }}</span>
        <span class="warn">缺商品图 {{ preview.missingProductRefCount }}</span>
      </div>

      <div v-if="preview" class="cap-actions">
        <el-button size="small" @click="selectAllReady">选择全部可启用</el-button>
        <span class="muted">已选 {{ selected.length }} 条；应用时按编号和当前版本重新校验。</span>
      </div>

      <el-table
        v-if="preview"
        ref="tableRef"
        :data="preview.rows"
        row-key="rowKey"
        size="small"
        max-height="420"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="46" :selectable="row => row.status === 'READY'" />
        <el-table-column label="编号" width="140" prop="externalId" />
        <el-table-column label="版本" width="70">
          <template #default="{ row }">v{{ row.version || '—' }}</template>
        </el-table-column>
        <el-table-column label="名称" width="140" prop="title" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">{{ row.stylingType }}<span v-if="row.subType"> / {{ row.subType }}</span></template>
        </el-table-column>
        <el-table-column label="当前" width="110">
          <template #default="{ row }">{{ modeLabel(row.currentMode) }}</template>
        </el-table-column>
        <el-table-column label="许可能力" width="120">
          <template #default="{ row }">{{ modeLabel(row.capability) }}</template>
        </el-table-column>
        <el-table-column label="预检/执行结果" min-width="240">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'READY'" type="success" size="small">可启用</el-tag>
            <el-tag v-else-if="row.status === 'APPLIED'" type="success" size="small">已应用</el-tag>
            <el-tag v-else-if="row.status === 'FAILED'" type="danger" size="small">失败</el-tag>
            <el-tag v-else-if="row.status === 'INVALID'" type="danger" size="small">非法</el-tag>
            <el-tag v-else type="warning" size="small">跳过</el-tag>
            <div class="msg">{{ row.message }}</div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="result" class="cap-result">
        已应用 {{ result.appliedCount }} 条，跳过 {{ result.skippedCount }} 条，失败 {{ result.failedCount }} 条。
      </div>
    </div>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">关闭</el-button>
      <el-button
        type="primary"
        class="ootd-primary-btn"
        :disabled="selected.length === 0"
        :loading="applying"
        @click="runApply"
      >
        批量修正已选（{{ selected.length }} 条）
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  applyStylingCapability,
  previewStylingCapability
} from '@/api/xiye/platform/material';

defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'applied'): void;
}>();

const mode = ref<'TEXT_ONLY' | 'PRODUCT_REF' | 'DISPLAY_ONLY'>('TEXT_ONLY');
const previewing = ref(false);
const applying = ref(false);
const preview = ref<any>(null);
const result = ref<any>(null);
const selected = ref<any[]>([]);
const tableRef = ref<any>(null);

function modeLabel(value?: string) {
  if (value === 'TEXT_ONLY') return '文字/色值';
  if (value === 'PRODUCT_REF') return '商品参考图';
  if (value === 'DISPLAY_ONLY') return '仅展示';
  return value || '—';
}

async function runPreview() {
  previewing.value = true;
  result.value = null;
  selected.value = [];
  try {
    const res = await previewStylingCapability({ mode: mode.value, allDrafts: true });
    preview.value = res.data;
    preview.value.rows = (res.data.rows || []).map((row: any) => ({
      ...row,
      rowKey: row.materialId || row.externalId
    }));
    ElMessage.success(`预检完成：可启用 ${res.data.readyCount} 条`);
  } catch (err: any) {
    ElMessage.error(err?.message || '预检失败');
  } finally {
    previewing.value = false;
  }
}

function onSelectionChange(rows: any[]) {
  selected.value = rows;
}

function selectAllReady() {
  if (!tableRef.value) return;
  tableRef.value.clearSelection();
  for (const row of preview.value?.rows || []) {
    if (row.status === 'READY') tableRef.value.toggleRowSelection(row, true);
  }
}

async function runApply() {
  if (selected.value.length === 0) return;
  try {
    await ElMessageBox.confirm(
      `将按所选编号和版本修正 ${selected.value.length} 条妆造草稿的试穿能力（${modeLabel(mode.value)}）。只处理许可允许的草稿，不修改图片内容。确认继续？`,
      '批量修正试穿能力',
      { type: 'warning', confirmButtonText: '确认修正' }
    );
    applying.value = true;
    const res = await applyStylingCapability({
      mode: mode.value,
      items: selected.value.map((row) => ({ externalId: row.externalId, version: row.version }))
    });
    result.value = res.data;
    preview.value.rows = (res.data.rows || []).map((row: any) => ({
      ...row,
      rowKey: row.materialId || row.externalId
    }));
    ElMessage.success(`已应用 ${res.data.appliedCount} 条，失败 ${res.data.failedCount} 条`);
    emit('applied');
  } catch (err: any) {
    if (err !== 'cancel' && err !== 'close') ElMessage.error(err?.message || '修正失败');
  } finally {
    applying.value = false;
  }
}
</script>

<style scoped lang="scss">
.cap-wrap { display: flex; flex-direction: column; gap: 12px; }
.cap-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.cap-summary { display: flex; gap: 14px; flex-wrap: wrap; padding: 10px 12px; border-radius: 8px; background: #f4f4f5; font-size: 13px; }
.cap-summary .ok { color: #16a34a; }
.cap-summary .err { color: #dc2626; }
.cap-summary .warn { color: #b45309; }
.cap-actions { display: flex; align-items: center; gap: 12px; }
.cap-result { padding: 10px 12px; border-radius: 8px; background: #f0fdf4; color: #166534; font-size: 13px; }
.muted { color: #929aa3; font-size: 12px; }
.msg { color: #71717a; font-size: 12px; line-height: 1.5; margin-top: 3px; white-space: normal; }
.ootd-primary-btn { --el-button-bg-color: #de4934; --el-button-border-color: #de4934; }
</style>
