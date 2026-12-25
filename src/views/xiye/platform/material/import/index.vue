<template>
  <div class="material-page">
    <PlatformPageHeader title="导入记录" description="受控导入官方开源素材包：预检压缩包、清单与文件校验、增量更新、人工标签保护和失败重试。">
      <template #actions>
        <el-button icon="FolderOpened" @click="registerDialog = true">登记受控路径</el-button>
        <el-button type="primary" icon="Upload" :loading="uploading" @click="chooseZip">
          上传素材包
        </el-button>
        <el-button icon="Refresh" :loading="loading" @click="loadList">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <input ref="fileInput" type="file" accept=".zip,application/zip" class="hidden-file" @change="onFileSelected" />
    <div v-if="uploading" class="upload-progress">
      <span>正在上传素材包… {{ uploadPercent }}%</span>
      <el-progress :percentage="uploadPercent" :stroke-width="8" />
    </div>

    <el-table v-loading="loading" :data="rows" class="compact-table import-table" row-key="importId">
      <el-table-column label="素材包" min-width="280">
        <template #default="{ row }">
          <div class="pack-cell">
            <strong>{{ row.packName || row.fileName }}</strong>
            <small>{{ row.manifestVersion || '未预检' }} · {{ formatBytes(row.fileSize) }}</small>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="清单" width="150">
        <template #default="{ row }">
          <span v-if="row.totalRecords">{{ row.totalRecords }} 条 · {{ row.totalFiles }} 文件</span>
          <span v-else class="muted">待预检</span>
        </template>
      </el-table-column>
      <el-table-column label="姿势 / 服装 / 妆造" width="150">
        <template #default="{ row }">{{ row.poseRecords || 0 }} / {{ row.outfitRecords || 0 }} / {{ row.stylingRecords || 0 }}</template>
      </el-table-column>
      <el-table-column label="进度" width="190">
        <template #default="{ row }">
          <el-progress
            v-if="row.totalRecords"
            :percentage="progressPercent(row)"
            :stroke-width="6"
            :status="row.failedRecords > 0 ? 'exception' : row.status === 'COMPLETED' ? 'success' : undefined"
          />
          <span v-else class="muted">—</span>
        </template>
      </el-table-column>
      <el-table-column label="结果" width="180">
        <template #default="{ row }">
          <span>成功 {{ row.successRecords || 0 }}</span>
          <span class="muted"> · 跳过 {{ row.skippedRecords || 0 }} · 失败 {{ row.failedRecords || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" size="small">{{ label(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="154">
        <template #default="{ row }">{{ row.createTime || '—' }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row.importId)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="!loading && !rows.length" class="empty-state">
      <strong>还没有导入记录</strong>
      <span>上传官方开源 ZIP，或登记服务器受控目录中已下载的素材包。</span>
    </div>

    <el-drawer v-model="detailVisible" size="960px" destroy-on-close>
      <template #header>
        <div class="import-detail-head">
          <div>
            <span class="eyebrow">{{ activeImport?.manifestVersion || '导入批次' }}</span>
            <strong>{{ activeImport?.packName || activeImport?.fileName }}</strong>
          </div>
          <el-tag :type="statusType(activeImport?.status)" size="small">{{ label(activeImport?.status) }}</el-tag>
        </div>
      </template>
      <div v-loading="detailLoading" class="import-detail">
        <el-alert
          v-if="activeImport?.errorMessage"
          type="warning"
          :closable="false"
          show-icon
          :title="activeImport.errorMessage"
          class="mb-12"
        />
        <div v-if="preview" class="import-summary">
          <div class="summary-item"><span>压缩包 SHA-256</span><strong class="mono">{{ activeImport?.fileSha256 }}</strong></div>
          <div class="summary-item"><span>包版本</span><strong>{{ preview.packVersion || '未知' }}</strong></div>
          <div class="summary-item"><span>唯一主记录</span><strong>{{ preview.totalRecords }}</strong></div>
          <div class="summary-item"><span>清单文件</span><strong>{{ preview.totalFiles }}</strong></div>
          <div class="summary-item"><span>姿势 / 服装</span><strong>{{ preview.poseRecords }} / {{ preview.outfitRecords }}</strong></div>
          <div class="summary-item"><span>新增 / 已存在</span><strong>{{ preview.newRecords }} / {{ preview.existingRecords }}</strong></div>
          <div class="summary-item"><span>缺文件 / 未引用</span><strong>{{ preview.missingFiles }} / {{ preview.unreferencedFiles }}</strong></div>
          <div class="summary-item"><span>文件校验</span><strong :class="preview.shaMatched ? 'ok' : 'warn'">{{ preview.shaMatched ? 'SHA 一致' : 'SHA 不一致' }}</strong></div>
        </div>
        <div v-if="preview?.warnings?.length" class="warning-box">
          <div class="box-title">预检提示</div>
          <ul><li v-for="item in preview.warnings" :key="item">{{ item }}</li></ul>
        </div>
        <div v-if="preview?.unmappedTerms?.length" class="warning-box">
          <div class="box-title">未映射来源词（导入后保持待映射，不猜测）</div>
          <div class="warning-tags">
            <el-tag v-for="item in preview.unmappedTerms" :key="item" type="warning" size="small" effect="plain">{{ item }}</el-tag>
          </div>
        </div>
        <el-alert
          v-if="isStylingImport(activeImport)"
          type="info"
          :closable="false"
          show-icon
          title="妆造批次由「妆造库 → 批量导入 / 仅补缺图」执行，预检不建素材；此页仅查看记录与明细分项。"
          class="mb-12"
        />
        <div v-if="!isStylingImport(activeImport)" class="import-actions">
          <el-button v-if="!preview" type="primary" :loading="previewing" @click="doPreview">预检压缩包</el-button>
          <el-button v-if="preview" type="primary" icon="Play" :loading="running" :disabled="activeImport?.status === 'RUNNING'" @click="run(false)">
            开始导入
          </el-button>
          <el-button v-if="activeImport?.failedRecords" icon="Refresh" :loading="running" :disabled="activeImport?.status === 'RUNNING'" @click="run(true)">
            仅重试失败项
          </el-button>
          <el-button v-if="activeImport?.failedRecords" icon="Download" @click="downloadFailedCsv">下载失败明细</el-button>
          <span v-if="activeImport?.status === 'RUNNING'" class="muted">导入在后台分批执行，离开页面也会继续；服务重启后自动恢复未完成批次。</span>
        </div>

        <div v-if="activeImport" class="progress-box">
          <div class="progress-title">
            <span>执行进度</span>
            <span>{{ activeImport.processedRecords || 0 }} / {{ activeImport.totalRecords || 0 }}</span>
          </div>
          <el-progress :percentage="progressPercent(activeImport)" :stroke-width="8" />
          <div class="progress-meta">
            成功 {{ activeImport.successRecords || 0 }} · 跳过 {{ activeImport.skippedRecords || 0 }} · 失败 {{ activeImport.failedRecords || 0 }}
          </div>
        </div>

        <el-tabs v-model="itemsTab" class="detail-tabs">
          <el-tab-pane label="全部明细" name="all">
            <ItemTable :items="detail?.items || []" :loading="detailLoading" />
          </el-tab-pane>
          <el-tab-pane label="失败明细" name="failed">
            <ItemTable :items="(detail?.items || []).filter((item) => item.status === 'FAILED')" :loading="detailLoading" />
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-drawer>

    <el-dialog v-model="registerDialog" title="登记服务器受控路径" width="600px" destroy-on-close>
      <el-form label-position="top">
        <el-form-item label="受控 ZIP 路径" required>
          <el-input v-model="registerForm.filePath" placeholder="/Users/li/IdeaProjects/ootd/private-assets/figurecue/xxx.zip" />
          <div class="form-tip">只读取受控导入根目录内的文件；原始包不进入 Git。</div>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="registerForm.packName" placeholder="例如 FigureCue Open Asset Pack v2026.12.09" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="registerDialog = false">取消</el-button>
        <el-button type="primary" :loading="registering" @click="submitRegister">登记</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../../components/PlatformPageHeader.vue';
import ItemTable from './ImportItemTable.vue';
import {
  getImportDetail,
  listImports,
  previewImport,
  registerImport,
  runImport,
  uploadImportZip
} from '@/api/xiye/platform/material';
import type {
  MaterialImport,
  MaterialImportDetail,
  MaterialImportItem,
  MaterialImportPreview
} from '@/api/xiye/platform/material/types';
import { label, statusType } from '../utils';

const loading = ref(false);
const uploadPercent = ref(0);
const uploading = ref(false);
const rows = ref<MaterialImport[]>([]);
const activeImport = ref<MaterialImport>();
const detail = ref<MaterialImportDetail>();
const preview = ref<MaterialImportPreview>();
const detailVisible = ref(false);
const detailLoading = ref(false);
const previewing = ref(false);
const running = ref(false);
const itemsTab = ref('all');
const fileInput = ref<HTMLInputElement>();
const registerDialog = ref(false);
const registering = ref(false);
const registerForm = reactive({ filePath: '', packName: '' });
let pollTimer: ReturnType<typeof setTimeout> | undefined;

const isStylingImport = (row?: any) => String(row?.importMode || '').startsWith('STYLING');

const progressPercent = (row?: any) => {
  if (!row?.totalRecords) return 0;
  return Math.min(100, Math.round(((row.processedRecords || 0) / row.totalRecords) * 100));
};

onMounted(loadList);
onBeforeUnmount(() => {
  if (pollTimer) clearTimeout(pollTimer);
});

async function loadList() {
  loading.value = true;
  try {
    const res = await listImports(1, 50);
    rows.value = res.data?.rows || [];
    schedulePoll();
  } catch (error: any) {
    ElMessage.error(error?.message || '导入记录加载失败');
  } finally {
    loading.value = false;
  }
}

function chooseZip() {
  fileInput.value?.click();
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  if (!/\.zip$/i.test(file.name)) {
    ElMessage.warning('请选择 ZIP 素材包');
    return;
  }
  uploading.value = true;
  uploadPercent.value = 0;
  try {
    const result = await uploadImportZip(file, (percent) => (uploadPercent.value = percent));
    ElMessage.success('素材包已上传，开始预检');
    activeImport.value = result.data;
    detailVisible.value = true;
    await loadDetail(result.data!.importId);
    await doPreview();
    await loadList();
  } catch (error: any) {
    ElMessage.error(error?.message || '上传失败');
  } finally {
    uploading.value = false;
  }
}

async function submitRegister() {
  if (!registerForm.filePath.trim()) {
    ElMessage.warning('请填写受控路径');
    return;
  }
  registering.value = true;
  try {
    const res = await registerImport({
      filePath: registerForm.filePath.trim(),
      packName: registerForm.packName.trim(),
      sourceType: 'OPEN_PACK'
    });
    registerDialog.value = false;
    registerForm.filePath = '';
    registerForm.packName = '';
    activeImport.value = res.data;
    await loadList();
    await openDetail(res.data.importId);
  } catch (error: any) {
    ElMessage.error(error?.message || '登记失败');
  } finally {
    registering.value = false;
  }
}

async function openDetail(importId: string) {
  detailVisible.value = true;
  activeImport.value = rows.value.find((row) => row.importId === importId);
  await loadDetail(importId);
}

async function loadDetail(importId: string) {
  detailLoading.value = true;
  try {
    const res = await getImportDetail(importId);
    detail.value = res.data;
    activeImport.value = res.data.batch;
    preview.value = res.data.preview;
    schedulePoll();
  } catch (error: any) {
    ElMessage.error(error?.message || '导入详情加载失败');
  } finally {
    detailLoading.value = false;
  }
}

async function doPreview() {
  if (!activeImport.value) return;
  previewing.value = true;
  try {
    const res = await previewImport(activeImport.value.importId);
    preview.value = res.data;
    ElMessage.success('预检完成');
    await loadDetail(activeImport.value.importId);
    await loadList();
  } catch (error: any) {
    ElMessage.error(error?.message || '预检失败');
  } finally {
    previewing.value = false;
  }
}

async function run(retryFailedOnly: boolean) {
  if (!activeImport.value) return;
  running.value = true;
  try {
    const res = await runImport(activeImport.value.importId, retryFailedOnly);
    detail.value = res.data;
    activeImport.value = res.data.batch;
    schedulePoll();
    ElMessage.success('导入已开始');
    await loadList();
  } catch (error: any) {
    ElMessage.error(error?.message || '导入启动失败');
  } finally {
    running.value = false;
  }
}

function schedulePoll() {
  if (pollTimer) clearTimeout(pollTimer);
  const active = rows.value.some((row) => row.status === 'RUNNING') || activeImport.value?.status === 'RUNNING';
  if (!active) return;
  pollTimer = setTimeout(async () => {
    await loadList();
    if (detailVisible.value && activeImport.value?.status === 'RUNNING') {
      await loadDetail(activeImport.value.importId);
    }
    schedulePoll();
  }, 2500);
}

function downloadFailedCsv() {
  const items = (detail.value?.items || []).filter((item) => item.status === 'FAILED');
  if (!items.length) {
    ElMessage.info('没有失败明细');
    return;
  }
  const csv = ['库,外部编号,状态,动作,信息,错误详情']
    .concat(
      items.map((item) =>
        [item.libraryKind, item.externalId, item.status, item.action || '', item.message || '', item.errorDetail || '']
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      )
    )
    .join('\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `OOTD-导入失败明细-${activeImport.value?.importId || Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function formatBytes(value?: number) {
  if (!value) return '';
  if (value > 1024 * 1024 * 1024) return `${(value / 1024 / 1024 / 1024).toFixed(2)} GB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<style scoped lang="scss">
@use './import.scss';
.material-page {
  min-width: 0;
}
.hidden-file {
  display: none;
}
.upload-progress {
  margin-bottom: 12px;
  padding: 10px 12px;
  border: 1px solid #dce5ee;
  border-radius: 5px;
  background: #fff;
  color: #4d5a67;
  font-size: 13px;
}
.upload-progress span {
  display: block;
  margin-bottom: 6px;
}
.import-table {
  margin-top: 12px;
}
.pack-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.pack-cell strong {
  color: #303842;
  font-size: 13px;
  font-weight: 500;
}
.pack-cell small {
  color: #8f97a1;
  font-size: 11px;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 58px 20px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
  color: #7b8590;
  font-size: 13px;
}
.empty-state strong {
  color: #3d4651;
  font-size: 15px;
}
.import-detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 24px;
}
.import-detail-head > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.import-detail-head strong {
  color: #2e3741;
  font-size: 16px;
}
.eyebrow {
  color: #9098a2;
  font-size: 12px;
}
.mb-12 {
  margin-bottom: 12px;
}
.warning-box {
  margin: 10px 0;
  padding: 10px 12px;
  border: 1px solid #f0dfc0;
  border-radius: 5px;
  background: #fff9ed;
  color: #7c5d2c;
  font-size: 12px;
}
.box-title {
  margin-bottom: 5px;
  font-weight: 600;
}
.warning-box ul {
  margin: 0;
  padding-left: 16px;
  line-height: 1.7;
}
.warning-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.import-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
}
.progress-box {
  margin-top: 14px;
  padding: 10px 12px;
  border: 1px solid #e6eaee;
  border-radius: 5px;
  background: #fafbfc;
}
.progress-title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  color: #4c5662;
  font-size: 13px;
}
.progress-meta {
  margin-top: 7px;
  color: #84909b;
  font-size: 12px;
}
.detail-tabs {
  margin-top: 12px;
}
.form-tip {
  color: #929aa3;
  font-size: 12px;
}
</style>
