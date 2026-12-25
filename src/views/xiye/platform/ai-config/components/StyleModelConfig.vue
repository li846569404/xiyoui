<template>
  <div class="style-model-config">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-tag :type="form.enabled ? 'success' : 'info'" effect="light">{{ form.enabled ? '已启用' : '未启用' }}</el-tag>
        <el-tag v-if="form.provider === 'demo'" type="warning" effect="light">测试替身</el-tag>
        <el-tag v-if="config?.fallbackFromProperties" type="info" effect="plain">当前沿用后端配置文件</el-tag>
        <span class="toolbar-note">管理客户端「生成五官风格报告（含个人模特）」的模型连接与提示词；保存后新任务立即生效。</span>
      </div>
      <div class="toolbar-right">
        <el-button :loading="loading" icon="Refresh" @click="loadConfig">重新加载</el-button>
        <el-button :loading="testing" icon="Connection" @click="handleTest">测试连接</el-button>
        <el-button :loading="saving" type="primary" icon="Check" @click="handleSave">保存配置</el-button>
      </div>
    </div>

    <section v-loading="loading" class="panel-grid">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>模型与模式</h2>
            <p>公共连接在页面顶部统一维护；此处配置五官视觉分析和个人模特生图模型。</p>
          </div>
        </div>
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="是否启用五官风格 / 个人模特">
              <el-switch v-model="form.enabled" active-text="启用" inactive-text="关闭" />
            </el-form-item>
            <el-form-item label="供应商">
              <el-select v-model="form.provider" class="full-input">
                <el-option label="OpenAI-Compatible（视觉分析 + 个人模特）" value="openai-compatible" />
                <el-option label="测试替身（仅联调，非真实 AI 模型）" value="demo" />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-grid">
            <el-form-item label="五官视觉分析模型">
              <el-input v-model="form.analysisModel" placeholder="例如 deepseek-v4-flash / gpt-4o" clearable />
            </el-form-item>
            <el-form-item label="个人模特生图模型">
              <el-input v-model="form.imageModel" placeholder="例如 gpt-image-2-1k / gpt-image-1" clearable />
            </el-form-item>
          </div>
        </el-form>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>生成策略与超时</h2>
            <p>控制五官分析、个人模特生成的尺寸、单步超时和自动重试次数。</p>
          </div>
        </div>
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="个人模特请求尺寸">
              <el-input v-model="form.imageSize" placeholder="1024x1536" />
            </el-form-item>
            <el-form-item label="单步超时（秒）">
              <el-input-number v-model="form.timeoutSeconds" :min="5" :max="1800" :step="30" controls-position="right" />
            </el-form-item>
            <el-form-item label="最大尝试次数（含重试）">
              <el-input-number v-model="form.maxAttempts" :min="1" :max="5" controls-position="right" />
            </el-form-item>
          </div>
          <div class="hint-box">
            <strong>配置优先级说明</strong>
            <p>
              当本页「启用」开关打开时，五官风格报告与个人模特优先使用此处的后台配置，无需修改服务器环境变量或重启服务；
              若关闭，则自动回退兼容历史 <code>xiyo.style.*</code> 启动参数。
            </p>
          </div>
        </el-form>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>提示词模板</h2>
          <p>支持自定义五官分析系统提示词和个人模特优化生图提示词（可用 <code>{preference}</code>、<code>{styleSummary}</code> 占位符）。</p>
        </div>
        <div class="prompt-actions">
          <el-button link type="warning" :loading="restoring" @click="handleRestoreDefault">恢复默认并保存</el-button>
        </div>
      </div>
      <el-form label-position="top">
        <el-form-item label="五官风格分析提示词">
          <el-input v-model="form.analysisPrompt" type="textarea" :rows="6" maxlength="8000" show-word-limit />
        </el-form-item>
        <el-form-item label="个人模特生图提示词模板">
          <el-input v-model="form.modelPrompt" type="textarea" :rows="3" maxlength="8000" show-word-limit />
        </el-form-item>
      </el-form>
    </section>

    <section v-if="testResult" class="content-card test-result-card">
      <div class="card-title">
        <div>
          <h2>连接测试结果</h2>
          <p>{{ testResult.message }}</p>
        </div>
        <el-tag :type="testResult.success ? 'success' : 'danger'" effect="light">
          {{ testResult.success ? '测试成功' : '测试失败' }}
        </el-tag>
      </div>
      <div class="result-grid">
        <div><span>模型</span><strong>{{ testResult.model || '-' }}</strong></div>
        <div><span>耗时</span><strong>{{ testResult.latencyMs ?? 0 }} ms</strong></div>
      </div>
    </section>

    <section v-loading="imageLoading" class="content-card report-image-config">
      <div class="card-title">
        <div>
          <h2>五官美学报告图</h2>
          <p>
            使用页面顶部公共连接，模型和提示词独立维护。用户授权并生成五官风格报告后，用同一张本人原照额外生成一张含脸、私有存储的横向 4:3
            《AI 五官美学升级报告》；可用本区草稿真实试生成，不影响已保存配置。
          </p>
        </div>
        <div class="prompt-actions">
          <el-tag :type="imageForm.enabled ? 'success' : 'info'" effect="light">{{ imageForm.enabled ? '已启用' : '未启用' }}</el-tag>
          <el-tag v-if="imageForm.provider === 'demo'" type="warning" effect="light">测试替身</el-tag>
          <el-button :loading="imageLoading" icon="Refresh" @click="loadImageConfig">重新加载</el-button>
          <el-button :loading="imageRestoring" icon="RefreshLeft" @click="handleRestoreImageDefault">恢复默认提示词</el-button>
          <el-button :loading="imageSaving" type="primary" icon="Check" @click="handleSaveImageConfig">保存报告图配置</el-button>
        </div>
      </div>

      <el-form label-position="top">
        <div class="form-grid">
          <el-form-item label="是否启用五官美学报告图">
            <el-switch v-model="imageForm.enabled" active-text="启用" inactive-text="关闭" />
          </el-form-item>
          <el-form-item label="供应商">
            <el-select v-model="imageForm.provider" class="full-input">
              <el-option label="OpenAI-Compatible（参考图编辑生图）" value="openai-compatible" />
              <el-option label="测试替身（仅联调，非真实 AI 模型）" value="demo" />
            </el-select>
          </el-form-item>
        </div>
        <div class="form-grid">
          <el-form-item label="生图模型名称">
            <el-input v-model="imageForm.imageModel" placeholder="例如 gpt-image-1 / gemini-2.5-flash-image" clearable />
          </el-form-item>
          <el-form-item label="图片分辨率（横向 4:3）">
            <el-input v-model="imageForm.imageSize" placeholder="2400x1800" />
            <div class="field-tip">必须为横向 4:3，支持 800×600 到 8192×6144，例如 2400x1800、2048x1536。</div>
          </el-form-item>
        </div>
        <div class="form-grid">
          <el-form-item label="图片比例">
            <el-select v-model="imageForm.aspectRatio" class="full-input" disabled>
              <el-option label="横向 4:3（固定）" value="4:3" />
            </el-select>
          </el-form-item>
          <el-form-item label="请求超时（秒）">
            <el-input-number v-model="imageForm.timeoutSeconds" :min="5" :max="1800" :step="30" controls-position="right" />
          </el-form-item>
          <el-form-item label="失败重试次数（含首次）">
            <el-input-number v-model="imageForm.maxAttempts" :min="1" :max="5" controls-position="right" />
          </el-form-item>
          <el-form-item label="每次生成消耗个人额度">
            <el-input-number v-model="imageForm.quotaCost" :min="0" :max="10" controls-position="right" />
          </el-form-item>
        </div>
        <el-form-item>
          <template #label>
            <span>完整生图提示词</span>
            <el-tag size="small" effect="light" class="prompt-count">{{ imagePromptLength }} / {{ imageConfig?.maxPromptLength || 50000 }}</el-tag>
            <el-tag size="small" type="info" effect="plain">版本 {{ imageConfig?.promptVersion || '-' }}</el-tag>
            <el-tag v-if="imagePromptDirty" size="small" type="warning" effect="plain">未保存草稿</el-tag>
          </template>
          <el-input
            v-model="imageForm.prompt"
            type="textarea"
            :rows="12"
            :autosize="{ minRows: 12, maxRows: 26 }"
            placeholder="完整默认提示词会由后端 UTF-8 资源文件加载，可在此修改后保存"
          />
        </el-form-item>
      </el-form>

      <div class="report-image-test">
        <div class="test-head">
          <div>
            <strong>真实试生成</strong>
            <span>上传一张已授权的测试照片，用当前草稿真实生成一张完整 4:3 报告图；不会读取真实用户照片。</span>
          </div>
          <div class="prompt-actions">
            <el-upload
              :show-file-list="false"
              accept="image/jpeg,image/png,image/webp"
              :before-upload="beforeImageTestUpload"
              :http-request="handleImageTestUpload"
            >
              <el-button :loading="imageTestUploading" icon="Upload">上传测试照片</el-button>
            </el-upload>
            <el-button
              type="primary"
              :loading="imageTesting"
              :disabled="!imageTestOssId || imageTestUploading"
              icon="MagicStick"
              @click="handleImageTestGenerate"
            >
              真实试生成
            </el-button>
          </div>
        </div>
        <div v-if="imageTestPreview || imageTestName" class="test-photo-row">
          <el-image v-if="imageTestPreview" :src="imageTestPreview" fit="contain" class="test-photo" />
          <div class="test-photo-meta">
            <span>{{ imageTestName }}</span>
            <span>已上传授权测试照片，私有存储；仅用于本次平台试生成</span>
          </div>
        </div>
        <div v-if="imageTestResult" class="test-result">
          <div class="test-result-head">
            <strong>{{ imageTestResult.success ? '试生成成功' : '试生成失败' }}</strong>
            <el-tag v-if="imageTestResult.demo" type="warning" effect="light">测试替身（非真实模型）</el-tag>
            <el-tag v-if="imageTestResult.draftUsed" type="warning" effect="plain">未保存草稿验证</el-tag>
            <el-tag :type="imageTestResult.success ? 'success' : 'danger'" effect="light">
              {{ imageTestResult.success ? '成功' : '失败' }}
            </el-tag>
          </div>
          <div class="test-message">{{ imageTestResult.errorMessage || imageTestResult.message }}</div>
          <div class="test-meta">
            <span>模型：{{ imageTestResult.imageModel || '-' }}</span>
            <span>尺寸：{{ imageTestResult.imageSize || '-' }}</span>
            <span>耗时：{{ imageTestResult.latencyMs ?? 0 }} ms</span>
            <span v-if="imageTestResult.width">结果：{{ imageTestResult.width }}×{{ imageTestResult.height }}</span>
            <span>提示词版本：{{ imageTestResult.promptVersion || '-' }}</span>
          </div>
          <div v-if="imageTestResult.imageUrl" class="test-result-preview">
            <el-image
              :src="imageTestResult.imageUrl"
              :preview-src-list="[imageTestResult.imageUrl]"
              fit="contain"
              preview-teleported
            />
          </div>
          <div v-if="imageTestResult.errorMessage" class="test-error">{{ imageTestResult.errorMessage }}</div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import type { UploadRawFile, UploadRequestOptions } from 'element-plus';
import {
  getStyleModelConfig,
  getStyleReportImageConfig,
  restoreStyleModelDefaultPrompt,
  restoreStyleReportImageDefaultPrompt,
  saveStyleModelConfig,
  saveStyleReportImageConfig,
  testStyleModelConfig,
  testStyleReportImageConfig,
  uploadStyleReportImageTestPhoto
} from '@/api/xiye/platform/ai-config';
import type {
  AiConfigTestVO,
  StyleModelConfigForm,
  StyleModelConfigVO,
  StyleReportImageConfigForm,
  StyleReportImageConfigVO,
  StyleReportImageTestVO
} from '@/api/xiye/platform/ai-config/types';

const loading = ref(false);
const saving = ref(false);
const testing = ref(false);
const restoring = ref(false);
const config = ref<StyleModelConfigVO>();
const testResult = ref<AiConfigTestVO>();

const imageLoading = ref(false);
const imageSaving = ref(false);
const imageTesting = ref(false);
const imageRestoring = ref(false);
const imageTestUploading = ref(false);
const imageConfig = ref<StyleReportImageConfigVO>();
const imageTestResult = ref<StyleReportImageTestVO>();
const imageTestOssId = ref('');
const imageTestPreview = ref('');
const imageTestName = ref('');
const imageForm = reactive<StyleReportImageConfigForm>({
  enabled: false,
  provider: 'openai-compatible',
  baseUrl: '',
  apiKey: '',
  imageModel: '',
  aspectRatio: '4:3',
  imageSize: '2400x1800',
  prompt: '',
  timeoutSeconds: 180,
  maxAttempts: 2,
  quotaCost: 1
});

const form = reactive<StyleModelConfigForm>({
  enabled: false,
  provider: 'openai-compatible',
  baseUrl: '',
  apiKey: '',
  analysisModel: '',
  imageModel: '',
  imageSize: '1024x1536',
  analysisPrompt: '',
  modelPrompt: '',
  timeoutSeconds: 120,
  maxAttempts: 2
});

const imagePromptLength = computed(() => imageForm.prompt?.length || 0);
const imagePromptDirty = computed(() =>
  Boolean(imageConfig.value?.prompt) && imageForm.prompt !== imageConfig.value?.prompt
);

const applyConfig = (data: StyleModelConfigVO) => {
  config.value = data;
  Object.assign(form, {
    enabled: data.enabled ?? false,
    provider: data.provider || 'openai-compatible',
    baseUrl: data.baseUrl || '',
    apiKey: data.apiKey || '',
    analysisModel: data.analysisModel || '',
    imageModel: data.imageModel || '',
    imageSize: data.imageSize || '1024x1536',
    analysisPrompt: data.analysisPrompt || data.defaultAnalysisPrompt || '',
    modelPrompt: data.modelPrompt || data.defaultModelPrompt || '',
    timeoutSeconds: data.timeoutSeconds || 120,
    maxAttempts: data.maxAttempts || 2
  });
};

const loadConfig = async () => {
  loading.value = true;
  try {
    const res = await getStyleModelConfig();
    applyConfig(res.data);
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  saving.value = true;
  try {
    const res = await saveStyleModelConfig({ ...form });
    applyConfig(res.data);
    ElMessage.success('五官风格 / 个人模特配置已保存，新任务立即生效');
  } finally {
    saving.value = false;
  }
};

const handleTest = async () => {
  testing.value = true;
  try {
    const res = await testStyleModelConfig({ ...form });
    testResult.value = res.data;
    if (res.data.success) {
      ElMessage.success(res.data.message || '连接测试成功');
    } else {
      ElMessage.error(res.data.message || '连接测试失败');
    }
  } finally {
    testing.value = false;
  }
};

const handleRestoreDefault = async () => {
  await ElMessageBox.confirm('将恢复五官分析与个人模特的默认提示词并立即保存，是否继续？', '恢复默认提示词', {
    type: 'warning',
    confirmButtonText: '确认恢复',
    cancelButtonText: '取消'
  });
  restoring.value = true;
  try {
    const res = await restoreStyleModelDefaultPrompt();
    applyConfig(res.data);
    ElMessage.success('已恢复默认提示词并保存');
  } finally {
    restoring.value = false;
  }
};

const applyImageConfig = (data: StyleReportImageConfigVO) => {
  imageConfig.value = data;
  Object.assign(imageForm, {
    enabled: data.enabled ?? false,
    provider: data.provider || 'openai-compatible',
    baseUrl: data.baseUrl || '',
    apiKey: data.apiKey || '',
    imageModel: data.imageModel || '',
    aspectRatio: data.aspectRatio || '4:3',
    imageSize: data.imageSize || '2400x1800',
    prompt: data.prompt || data.defaultPrompt || '',
    timeoutSeconds: data.timeoutSeconds || 180,
    maxAttempts: data.maxAttempts || 2,
    quotaCost: data.quotaCost ?? 1
  });
};

const loadImageConfig = async () => {
  imageLoading.value = true;
  try {
    const res = await getStyleReportImageConfig();
    applyImageConfig(res.data);
  } finally {
    imageLoading.value = false;
  }
};

const handleSaveImageConfig = async () => {
  if (!imageForm.prompt?.trim()) {
    ElMessage.warning('五官美学报告图提示词不能为空');
    return;
  }
  if (imageForm.prompt.length > (imageConfig.value?.maxPromptLength || 50000)) {
    ElMessage.warning('提示词长度超过平台上限，请精简后再保存');
    return;
  }
  imageSaving.value = true;
  try {
    const res = await saveStyleReportImageConfig({ ...imageForm });
    applyImageConfig(res.data);
    ElMessage.success('五官美学报告图配置已保存，新任务立即使用最新提示词');
  } finally {
    imageSaving.value = false;
  }
};

const handleRestoreImageDefault = async () => {
  await ElMessageBox.confirm('将恢复五官美学报告图的完整默认提示词并立即保存，是否继续？', '恢复默认提示词', {
    type: 'warning',
    confirmButtonText: '确认恢复',
    cancelButtonText: '取消'
  });
  imageRestoring.value = true;
  try {
    const res = await restoreStyleReportImageDefaultPrompt();
    applyImageConfig(res.data);
    ElMessage.success('已恢复完整默认提示词并保存');
  } finally {
    imageRestoring.value = false;
  }
};

const beforeImageTestUpload = (file: UploadRawFile) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传 JPG、PNG 或 WebP 图片');
    return false;
  }
  if (file.size / 1024 / 1024 > 10) {
    ElMessage.warning('测试照片不能超过 10MB');
    return false;
  }
  return true;
};

const handleImageTestUpload = async (options: UploadRequestOptions) => {
  const file = options.file as UploadRawFile;
  const formData = new FormData();
  formData.append('file', file);
  imageTestUploading.value = true;
  try {
    const res = await uploadStyleReportImageTestPhoto(formData);
    imageTestOssId.value = res.data.ossId;
    imageTestName.value = `${file.name}（${(file.size / 1024 / 1024).toFixed(2)} MB）`;
    if (imageTestPreview.value.startsWith('blob:')) {
      URL.revokeObjectURL(imageTestPreview.value);
    }
    imageTestPreview.value = URL.createObjectURL(file);
    imageTestResult.value = undefined;
    ElMessage.success('测试照片已上传，可点击「真实试生成」');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '测试照片上传失败');
    throw error;
  } finally {
    imageTestUploading.value = false;
  }
};

const handleImageTestGenerate = async () => {
  if (!imageTestOssId.value) {
    ElMessage.warning('请先上传一张已授权的测试照片');
    return;
  }
  imageTesting.value = true;
  try {
    const res = await testStyleReportImageConfig({
      ossId: imageTestOssId.value,
      prompt: imageForm.prompt,
      provider: imageForm.provider,
      baseUrl: imageForm.baseUrl,
      apiKey: imageForm.apiKey,
      imageModel: imageForm.imageModel,
      imageSize: imageForm.imageSize,
      timeoutSeconds: imageForm.timeoutSeconds
    });
    imageTestResult.value = res.data;
    if (res.data.success) {
      ElMessage.success(res.data.message || '报告图试生成成功');
    } else {
      ElMessage.error(res.data.errorMessage || res.data.message || '报告图试生成失败');
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '报告图试生成失败');
  } finally {
    imageTesting.value = false;
  }
};

onMounted(() => {
  void Promise.all([loadConfig(), loadImageConfig()]);
});

onUnmounted(() => {
  if (imageTestPreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imageTestPreview.value);
  }
});
</script>

<style scoped lang="scss">
@use '../../shared-page.scss';

.style-model-config {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.toolbar-left,
.toolbar-right,
.prompt-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.toolbar-note {
  color: #69707a;
  font-size: 13px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.full-input {
  width: 100%;
}

.field-tip {
  margin-top: 6px;
  color: #667085;
  font-size: 12px;
}

.hint-box {
  margin-top: 8px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 8px;

  strong {
    display: block;
    color: #101828;
    font-size: 13px;
  }

  p {
    margin: 6px 0 0;
    color: #667085;
    font-size: 13px;
    line-height: 1.65;
  }

  code {
    padding: 1px 5px;
    border-radius: 4px;
    background: #eef2f6;
    color: #344054;
    font-size: 12px;
  }
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;

  div {
    padding: 16px;
    background: #f8fafc;
    border: 1px solid #edf2f7;
    border-radius: 8px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #667085;
    font-size: 13px;
  }

  strong {
    margin-top: 6px;
    color: #101828;
  }
}

.prompt-count {
  margin-left: 8px;
}

.report-image-config {
  border-top: 3px solid #d95b2f;
}

.report-image-test {
  margin-top: 6px;
  padding-top: 14px;
  border-top: 1px solid #e5e7eb;
}

.test-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  strong {
    color: #101828;
    font-size: 14px;
  }

  span {
    margin-top: 4px;
    color: #667085;
    font-size: 12px;
    line-height: 1.6;
  }
}

.test-photo-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 12px;
  padding: 10px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 8px;
}

.test-photo {
  width: 96px;
  height: 96px;
  border-radius: 6px;
  background: #fff;
}

.test-photo-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #475467;
  font-size: 12px;
}

.test-result {
  margin-top: 14px;
  padding: 12px 14px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 8px;
}

.test-result-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.test-message {
  margin-top: 8px;
  color: #344054;
  font-size: 13px;
  line-height: 1.6;
}

.test-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 8px;
  color: #667085;
  font-size: 12px;
}

.test-result-preview {
  margin-top: 12px;
  max-width: 720px;
  border: 1px solid #e4e7ec;
  border-radius: 6px;
  background: #fff;

  .el-image {
    width: 100%;
    max-height: 420px;
  }
}

.test-error {
  margin-top: 8px;
  color: #b42318;
  font-size: 12px;
  line-height: 1.6;
}

@media (max-width: 760px) {
  .form-grid,
  .result-grid {
    grid-template-columns: 1fr;
  }
}
</style>
