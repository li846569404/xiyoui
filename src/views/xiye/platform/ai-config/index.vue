<template>
  <div class="platform-page ai-config-page">
    <PlatformPageHeader
      title="AI 接口与提示词"
      description="统一维护 AI 接口连接；OCR、穿搭生图、人物报告与五官风格按业务选择模型、提示词和生成策略。"
    />

    <section class="shared-connection" aria-label="公共 AI 接口连接">
      <div class="shared-connection-head">
        <div>
          <h2>公共接口连接</h2>
          <p>所有 AI 业务共用同一组 Base URL 和 API Key。密钥脱敏显示，留空保留已有密钥。</p>
        </div>
        <el-tag :type="connection.apiKey ? 'success' : 'info'" effect="light">
          {{ connection.apiKey ? '密钥已配置' : '密钥未配置' }}
        </el-tag>
      </div>
      <el-form label-position="top" class="shared-connection-form" v-loading="connectionLoading">
        <el-form-item label="API Base URL">
          <el-input v-model.trim="connection.baseUrl" placeholder="https://your-newapi-domain/v1" clearable />
        </el-form-item>
        <el-form-item label="API Key">
          <el-input
            v-model="connection.apiKey"
            type="password"
            show-password
            autocomplete="new-password"
            placeholder="留空则保留后端已有 API Key"
            clearable
          />
        </el-form-item>
        <div class="shared-connection-actions">
          <el-button :loading="connectionLoading" icon="Refresh" @click="loadConnection">重新加载</el-button>
          <el-button type="primary" :loading="connectionSaving" icon="Check" @click="handleSaveConnection">保存公共连接</el-button>
        </div>
      </el-form>
    </section>

    <el-tabs v-model="activeTab" class="ai-tabs">
      <el-tab-pane label="OCR 识别" name="ocr">
        <div class="tab-toolbar">
          <div>
            <strong>OCR 识别</strong>
            <span>使用公共连接，保留视觉识别模型、额度和连通测试。</span>
          </div>
          <div class="toolbar-actions">
            <el-button :loading="testing" icon="Connection" @click="handleTest">测试连接</el-button>
            <el-button type="primary" :loading="saving" icon="Check" @click="handleSave">保存配置</el-button>
          </div>
        </div>

        <section v-loading="loading" class="panel-grid">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>识别模型与模式</h2>
            <p>使用页面顶部的公共接口连接，此处仅配置 OCR 模型与识别开关。</p>
          </div>
          <el-tag :type="form.enabled ? 'success' : 'info'" effect="light">{{ form.enabled ? '已启用' : '未启用' }}</el-tag>
        </div>

        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="是否启用 AI 识别">
              <el-switch v-model="form.enabled" active-text="启用" inactive-text="关闭" />
            </el-form-item>
            <el-form-item label="接口类型">
              <el-select v-model="form.provider" class="full-input">
                <el-option label="NewAPI" value="newapi" />
                <el-option label="OpenAI-Compatible" value="openai-compatible" />
              </el-select>
            </el-form-item>
          </div>

          <el-form-item label="模型名称">
            <el-input v-model="form.model" placeholder="例如 gpt-4o-mini / qwen-vl-plus / 你的视觉模型名" clearable />
          </el-form-item>
        </el-form>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>识别策略</h2>
            <p>控制超时、图片上限、重试和额度消耗。</p>
          </div>
        </div>

        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="超时时间（秒）">
              <el-input-number v-model="form.timeoutSeconds" :min="1" :max="300" controls-position="right" />
            </el-form-item>
            <el-form-item label="最大图片数量">
              <el-input-number v-model="form.maxImageCount" :min="1" :max="20" controls-position="right" />
            </el-form-item>
            <el-form-item label="最大重试次数">
              <el-input-number v-model="form.maxRetryCount" :min="0" :max="5" controls-position="right" />
            </el-form-item>
            <el-form-item label="单次识别消耗额度">
              <el-input-number v-model="form.quotaCostPerRecognize" :min="0" :max="999" controls-position="right" />
            </el-form-item>
          </div>
          <article class="switch-card">
            <div>
              <strong>记录原始响应</strong>
              <span>用于联调阶段排查模型输出；生产环境建议谨慎开启。</span>
            </div>
            <el-switch v-model="form.recordRawResponse" />
          </article>
        </el-form>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>默认 Prompt</h2>
          <p>用于服装进货单、聊天截图、Excel 截图、吊牌照片和纸质清单识别。当前基于 sys_config 存储，最多 500 字符。</p>
        </div>
        <el-tag effect="light">{{ promptLength }} / 500</el-tag>
      </div>
      <el-input v-model="form.prompt" type="textarea" :rows="8" maxlength="500" show-word-limit />
    </section>

    <section v-if="testResult" class="content-card test-result-card">
      <div class="card-title">
        <div>
          <h2>连接测试结果</h2>
          <p>{{ testResult.message }}</p>
        </div>
        <el-tag :type="testResult.success ? 'success' : 'danger'" effect="light">{{ testResult.success ? '测试成功' : '测试失败' }}</el-tag>
      </div>
      <div class="result-grid">
        <div><span>模型</span><strong>{{ testResult.model || '-' }}</strong></div>
        <div><span>耗时</span><strong>{{ testResult.latencyMs ?? 0 }} ms</strong></div>
      </div>
        </section>
      </el-tab-pane>
      <el-tab-pane label="穿搭生图" name="outfit" lazy>
        <OutfitImageConfig />
      </el-tab-pane>
      <el-tab-pane label="人物报告" name="portrait" lazy>
        <PortraitReportConfig />
      </el-tab-pane>
      <el-tab-pane label="五官风格 / 模特" name="style" lazy>
        <StyleModelConfig />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup name="XiyePlatformAiConfig" lang="ts">
import { ElMessage } from 'element-plus';
import { getAiConfig, getAiConnection, saveAiConfig, saveAiConnection, testAiConfig } from '@/api/xiye/platform/ai-config';
import type { AiConfigForm, AiConfigTestVO, AiConnectionForm } from '@/api/xiye/platform/ai-config/types';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import OutfitImageConfig from './components/OutfitImageConfig.vue';
import PortraitReportConfig from './components/PortraitReportConfig.vue';
import StyleModelConfig from './components/StyleModelConfig.vue';

const defaultPrompt =
  '识别服装进货单、聊天截图、Excel截图、吊牌或纸质清单。只返回JSON：{"items":[{"goodsName":null,"styleNo":null,"colorName":null,"sizeName":null,"qty":1,"costPrice":0,"salePrice":0,"tagPrice":0,"confidence":0.8,"warningMessage":""}],"warnings":[]}。无法识别填null，数量默认1，价格默认0，confidence范围0到1。';

const activeTab = ref('ocr');
const loading = ref(false);
const saving = ref(false);
const testing = ref(false);
const testResult = ref<AiConfigTestVO>();
const connectionLoading = ref(false);
const connectionSaving = ref(false);
const connection = reactive<AiConnectionForm>({ baseUrl: '', apiKey: '' });

const form = reactive<AiConfigForm>({
  enabled: false,
  provider: 'newapi',
  baseUrl: '',
  apiKey: '',
  model: '',
  timeoutSeconds: 60,
  maxImageCount: 8,
  maxRetryCount: 1,
  quotaCostPerRecognize: 1,
  prompt: defaultPrompt,
  recordRawResponse: false
});

const promptLength = computed(() => form.prompt?.length || 0);
const loadConnection = async () => {
  connectionLoading.value = true;
  try {
    const res = await getAiConnection();
    Object.assign(connection, {
      baseUrl: res.data.baseUrl || '',
      apiKey: res.data.apiKey || ''
    });
  } finally {
    connectionLoading.value = false;
  }
};

const handleSaveConnection = async () => {
  connectionSaving.value = true;
  try {
    const res = await saveAiConnection({ ...connection });
    Object.assign(connection, {
      baseUrl: res.data.baseUrl || '',
      apiKey: res.data.apiKey || ''
    });
    await loadConfig();
    ElMessage.success('公共接口连接已保存，各 AI 业务将使用新连接');
  } finally {
    connectionSaving.value = false;
  }
};

const loadConfig = async () => {
  loading.value = true;
  try {
    const res = await getAiConfig();
    Object.assign(form, {
      enabled: res.data.enabled ?? false,
      provider: res.data.provider || 'newapi',
      baseUrl: res.data.baseUrl || '',
      apiKey: res.data.apiKey || '',
      model: res.data.model || '',
      timeoutSeconds: res.data.timeoutSeconds || 60,
      maxImageCount: res.data.maxImageCount || 8,
      maxRetryCount: res.data.maxRetryCount ?? 1,
      quotaCostPerRecognize: res.data.quotaCostPerRecognize ?? 1,
      prompt: res.data.prompt || defaultPrompt,
      recordRawResponse: res.data.recordRawResponse ?? false
    });
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  saving.value = true;
  try {
    const res = await saveAiConfig({ ...form });
    Object.assign(form, { ...res.data });
    ElMessage.success('AI 接口配置已保存');
  } finally {
    saving.value = false;
  }
};

const handleTest = async () => {
  testing.value = true;
  try {
    const res = await testAiConfig({ ...form });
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

onMounted(() => {
  void Promise.all([loadConfig(), loadConnection()]);
});
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.shared-connection {
  padding: 16px 18px;
  margin-bottom: 16px;
  background: #fff;
  border: 1px solid #e9eaed;
  border-radius: 8px;
}

.shared-connection-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;

  h2,
  p {
    margin: 0;
  }

  h2 {
    color: #18181b;
    font-size: 16px;
    font-weight: 600;
  }

  p {
    margin-top: 4px;
    color: #71717a;
    font-size: 13px;
  }
}

.shared-connection-form {
  display: grid;
  grid-template-columns: minmax(260px, 1.4fr) minmax(240px, 1fr) auto;
  align-items: end;
  gap: 14px;

  :deep(.el-form-item) {
    margin-bottom: 0;
  }
}

.shared-connection-actions {
  display: flex;
  gap: 8px;
  padding-bottom: 1px;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

.ai-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 12px;
  }
}

.tab-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;

  strong,
  span {
    display: block;
  }

  strong {
    color: #1f2329;
  }

  span {
    margin-top: 4px;
    color: #69707a;
    font-size: 13px;
  }
}

.toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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
  margin-top: 8px;
  color: #667085;
  font-size: 13px;
}

.switch-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 8px;

  strong,
  span {
    display: block;
  }

  strong {
    color: #101828;
  }

  span {
    margin-top: 4px;
    color: #667085;
    font-size: 13px;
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

@media (max-width: 1100px) {
  .shared-connection-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .shared-connection-actions {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .form-grid,
  .result-grid,
  .shared-connection-form {
    grid-template-columns: 1fr;
  }

  .shared-connection-actions {
    flex-wrap: wrap;
  }

  .switch-card {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
