<template>
  <el-dialog
    :model-value="modelValue"
    :title="mode === 'supplement' ? '妆造素材仅补缺图' : '妆造素材批量导入'"
    width="920px"
    destroy-on-close
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="import-wrap">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="先预检、再确认。预检不创建素材、不上传 OSS、不调用模型；确认后默认保存为草稿。"
      >
        <template #default>
          <div class="hint-line">
            支持单独 CSV 创建文字草稿，也支持 ZIP（根级 index.csv + images/）或 CSV 与图片 ZIP 同时选择。
            图片按素材编号或 imageFile 关联；编号已存在时禁止重复创建，后续请用「仅补缺图」。
          </div>
        </template>
      </el-alert>

      <div class="mode-row">
        <el-radio-group v-model="mode" @change="resetAll">
          <el-radio-button label="import">批量导入 / 创建草稿</el-radio-button>
          <el-radio-button label="supplement">仅补缺图（不新建记录）</el-radio-button>
        </el-radio-group>
        <el-input v-if="mode === 'import'" v-model.trim="batchName" placeholder="导入批次名称（可选）" style="width: 240px" />
      </div>

      <div class="file-grid">
        <div class="file-item">
          <div class="file-label">CSV 清单<small v-if="mode === 'supplement'">（可选，留空则按图片文件名/编号匹配）</small></div>
          <div class="file-pick">
            <span class="file-name">{{ manifest?.name || '未选择' }}</span>
            <el-button size="small" @click="manifestRef?.click()">选择 CSV</el-button>
            <input ref="manifestRef" type="file" accept=".csv,text/csv" style="display: none" @change="onManifestSelected" />
          </div>
        </div>
        <div class="file-item">
          <div class="file-label">图片 ZIP<small>（images/ 目录，可选但补图必选）</small></div>
          <div class="file-pick">
            <span class="file-name">{{ pack?.name || '未选择' }}</span>
            <el-button size="small" @click="packRef?.click()">选择 ZIP</el-button>
            <input ref="packRef" type="file" accept=".zip,application/zip" style="display: none" @change="onPackSelected" />
          </div>
        </div>
      </div>

      <div class="import-tools">
        <el-button size="small" @click="downloadCsvTemplate">下载 CSV 字段模板</el-button>
        <span class="muted">单批最多 5000 条；超过 500 条由服务端分批处理并汇总。</span>
      </div>

      <div class="preview-actions">
        <el-button type="primary" plain :loading="prechecking" :disabled="!canPrecheck" @click="runPrecheck">预检</el-button>
        <template v-if="current">
          <span class="preview-summary">
            共 {{ current.total }} 条 · 可导入/可补图 <strong class="ok">{{ current.createCount }}</strong> ·
            冲突 {{ current.conflictCount }} · 跳过 {{ current.skipCount }} · 非法 {{ current.invalidCount }}
          </span>
        </template>
        <el-button v-if="current" size="small" @click="exportErrors">导出异常行</el-button>
      </div>

      <div v-if="current" class="preview-stats">
        <span>缺图 {{ current.missingImageCount }}</span>
        <span>色卡 {{ current.colorCardCount }}</span>
        <span>仅展示 {{ current.displayOnlyCount || 0 }}</span>
        <span>可按文字试穿 {{ current.textTryOnCount || 0 }}</span>
        <span>可用商品图 {{ current.productRefCount || 0 }}</span>
        <span>已启用 {{ current.tryOnEnabledCount || 0 }}</span>
        <span>缺商品图 {{ current.missingProductRefCount || 0 }}</span>
        <span v-if="current.unreferencedImageCount">未引用图片 {{ current.unreferencedImageCount }}</span>
        <span>批次号 {{ current.importId }}</span>
        <span>状态 {{ current.status }}</span>
      </div>

      <el-table v-if="rows.length" :data="rows" size="small" max-height="300" class="mt-2">
        <el-table-column label="行" width="54" prop="rowIndex" />
        <el-table-column label="编号" width="130" prop="externalId" />
        <el-table-column label="名称" width="130" prop="title" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">{{ row.stylingType }}<span v-if="row.subType"> / {{ row.subType }}</span></template>
        </el-table-column>
        <el-table-column label="图片" min-width="150">
          <template #default="{ row }">
            <span v-if="row.colorCard" class="card-tag">HEX 色卡</span>
            <span v-else-if="row.imageFile" class="mono">{{ row.imageFile }}</span>
            <span v-else class="muted">缺图</span>
          </template>
        </el-table-column>
        <el-table-column label="试穿能力" width="150">
          <template #default="{ row }">
            <el-tag v-if="row.tryOnMode === 'TEXT_ONLY'" type="success" size="small">可按文字试穿</el-tag>
            <el-tag v-else-if="row.tryOnMode === 'PRODUCT_REF'" type="primary" size="small">可用商品图</el-tag>
            <el-tag v-else-if="row.tryOnMode === 'DISPLAY_ONLY'" type="info" size="small">仅展示</el-tag>
            <span v-else class="muted">—</span>
            <div v-if="row.tryOnEnabled" class="cn-hint">当前已启用</div>
            <div v-if="row.productRefMissing" class="cn-warn">缺商品图</div>
          </template>
        </el-table-column>
        <el-table-column label="预检/执行结果" min-width="230">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'READY'" type="success" size="small">通过</el-tag>
            <el-tag v-else-if="row.status === 'IMPORTED'" type="success" size="small">已入库</el-tag>
            <el-tag v-else-if="row.status === 'SUPPLEMENTED'" type="success" size="small">已补图</el-tag>
            <el-tag v-else-if="['CONFLICT', 'SKIP', 'SKIPPED'].includes(row.status)" type="warning" size="small">{{ row.status }}</el-tag>
            <el-tag v-else type="danger" size="small">{{ row.status }}</el-tag>
            <div class="msg">{{ row.message || (row.errors || []).join('；') }}</div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="result" class="result-box">
        <strong>批次 {{ result.status }}</strong>
        <span>新增 {{ result.createdCount }} · 补图 {{ result.supplementedCount }} · 跳过 {{ result.skippedCount }} · 失败 {{ result.failedCount }}</span>
        <el-button v-if="result.failedCount > 0" size="small" :loading="retrying" @click="runRetry">重试失败项</el-button>
      </div>
    </div>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">关闭</el-button>
      <el-button
        type="primary"
        class="ootd-primary-btn"
        :disabled="!current || !current.canImport"
        :loading="applying"
        @click="runConfirm"
      >
        确认{{ mode === 'supplement' ? '补图' : '入库' }}（{{ current?.createCount || 0 }} 条）
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  confirmStylingImport,
  getStylingImportTemplate,
  precheckStylingImport,
  precheckStylingSupplement,
  retryStylingImport
} from '@/api/xiye/platform/material';

defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'imported'): void;
}>();

type Mode = 'import' | 'supplement';
const mode = ref<Mode>('import');
const batchName = ref('');
const manifest = ref<File | null>(null);
const pack = ref<File | null>(null);
const manifestRef = ref<HTMLInputElement | null>(null);
const packRef = ref<HTMLInputElement | null>(null);
const prechecking = ref(false);
const applying = ref(false);
const retrying = ref(false);
const current = ref<any>(null);
const result = ref<any>(null);

const rows = computed(() => result.value?.rows || current.value?.rows || []);
const canPrecheck = computed(() => {
  if (mode.value === 'supplement') return !!pack.value;
  return !!manifest.value || !!pack.value;
});

function resetAll() {
  current.value = null;
  result.value = null;
}

async function downloadCsvTemplate() {
  const res = await getStylingImportTemplate();
  const header = res.data?.csvHeader
    || 'externalId,title,titleEn,stylingType,subType,sourceType,lipColorHex,hairColorHex,defaultIntensity,description,styleTags,imageFile';
  const sample = 'OT-MU-DEMO,示例妆容,DEMO MAKEUP,makeup,full_makeup,AI_ORIGINAL,#984C50,,standard,说明文字,s_style_commute,OT-MU-DEMO.png';
  const blob = new Blob([`${header}\n${sample}\n`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ootd-styling-import-template.csv';
  a.click();
  URL.revokeObjectURL(url);
}


function onManifestSelected(e: Event) {
  manifest.value = (e.target as HTMLInputElement).files?.[0] || null;
  resetAll();
}

function onPackSelected(e: Event) {
  pack.value = (e.target as HTMLInputElement).files?.[0] || null;
  resetAll();
}

async function runPrecheck() {
  if (!canPrecheck.value) return;
  prechecking.value = true;
  result.value = null;
  try {
    const res = mode.value === 'supplement'
      ? await precheckStylingSupplement(pack.value as File, manifest.value)
      : await precheckStylingImport(manifest.value, pack.value, batchName.value);
    current.value = res.data;
    if (!current.value.canImport) {
      ElMessage.warning('预检没有可导入/可补图的记录，请查看异常原因');
    } else {
      ElMessage.success('预检完成，确认前未创建素材、未上传图片');
    }
  } catch (err: any) {
    ElMessage.error(err?.message || '预检失败');
  } finally {
    prechecking.value = false;
  }
}

async function runConfirm() {
  if (!current.value) return;
  try {
    await ElMessageBox.confirm(
      `将按预检结果${mode.value === 'supplement' ? '仅补充缺失图片，不新建素材' : '创建草稿（缺图记录保留）'}。正确认 ${current.value.createCount} 条？`,
      mode.value === 'supplement' ? '确认补图' : '确认入库',
      { type: 'warning', confirmButtonText: '确认' }
    );
    applying.value = true;
    const res = await confirmStylingImport(current.value.importId, pack.value);
    result.value = res.data;
    ElMessage.success(`${mode.value === 'supplement' ? '补图' : '导入'}完成：新增 ${res.data.createdCount}，补图 ${res.data.supplementedCount}，失败 ${res.data.failedCount}`);
    emit('imported');
  } catch (err: any) {
    if (err !== 'cancel' && err !== 'close') ElMessage.error(err?.message || '确认失败');
  } finally {
    applying.value = false;
  }
}

async function runRetry() {
  if (!current.value) return;
  retrying.value = true;
  try {
    const res = await retryStylingImport(current.value.importId);
    result.value = res.data;
    ElMessage.success('已重试失败项');
  } catch (err: any) {
    ElMessage.error(err?.message || '重试失败');
  } finally {
    retrying.value = false;
  }
}

function exportErrors() {
  const list = (current.value?.rows || []).filter((r: any) => r.status !== 'READY');
  const header = 'rowIndex,externalId,title,status,message\n';
  const body = list.map((r: any) => [r.rowIndex, r.externalId, r.title, r.status, r.message || (r.errors || []).join('；')]
    .map((v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ootd-styling-import-errors-${current.value.importId}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<style scoped lang="scss">
.import-wrap { display: flex; flex-direction: column; gap: 12px; }
.hint-line { font-size: 12px; line-height: 1.6; color: #52525b; margin-top: 4px; }
.mode-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.file-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.file-item { border: 1px solid #e4e4e7; border-radius: 8px; padding: 10px 12px; background: #fafafa; }
.file-label { font-size: 13px; font-weight: 600; color: #18181b; margin-bottom: 8px; }
.file-label small { font-weight: 400; color: #71717a; margin-left: 4px; }
.file-pick { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.file-name { font-size: 12px; color: #52525b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.import-tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.preview-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.preview-summary { font-size: 13px; color: #52525b; }
.preview-summary .ok { color: #16a34a; }
.preview-stats { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12px; color: #71717a; }
.card-tag { display: inline-block; padding: 1px 6px; border-radius: 4px; background: #fef3c7; color: #92400e; font-size: 12px; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
.msg { color: #71717a; font-size: 12px; line-height: 1.4; margin-top: 3px; white-space: normal; }
.result-box { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 10px 12px; border-radius: 8px; background: #f4f4f5; font-size: 13px; }
.muted { color: #929aa3; font-size: 12px; }
.cn-hint { color: #16a34a; font-size: 11px; margin-top: 2px; }
.cn-warn { color: #b45309; font-size: 11px; margin-top: 2px; }
.ootd-primary-btn { --el-button-bg-color: #de4934; --el-button-border-color: #de4934; }
@media (max-width: 720px) { .file-grid { grid-template-columns: 1fr; } }
</style>
