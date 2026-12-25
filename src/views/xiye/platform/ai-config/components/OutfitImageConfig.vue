<template>
  <div class="outfit-image-config">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-tag :type="form.enabled ? 'success' : 'info'" effect="light">{{ form.enabled ? '已启用' : '未启用' }}</el-tag>
        <el-tag v-if="form.provider === 'demo'" type="warning" effect="light">测试替身</el-tag>
        <span class="toolbar-note">试生成使用已保存配置；请先保存再试生成。</span>
      </div>
      <div class="toolbar-right">
        <el-button :loading="loading" icon="Refresh" @click="handleReload">重新加载</el-button>
        <el-button :loading="saving" type="primary" icon="Check" @click="handleSave">保存配置</el-button>
      </div>
    </div>

    <section v-loading="loading" class="panel-grid">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>模型与模式</h2>
            <p>公共连接在页面顶部统一维护；此处仅配置穿搭生图模型和运行模式。</p>
          </div>
        </div>
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="是否启用 AI 穿搭生图">
              <el-switch v-model="form.enabled" active-text="启用" inactive-text="关闭" />
            </el-form-item>
            <el-form-item label="供应商">
              <el-select v-model="form.provider" class="full-input">
                <el-option label="OpenAI-Compatible（多图参考）" value="openai-compatible" />
                <el-option label="测试替身（仅联调，非正式封面）" value="demo" />
              </el-select>
            </el-form-item>
          </div>
          <el-form-item label="模型名称">
            <el-input v-model="form.model" placeholder="例如支持多图参考的 gpt-image-1 或其他图像模型" clearable />
          </el-form-item>
        </el-form>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>生成策略</h2>
            <p>默认输出 3:4 竖版，服务端会按图片比例补边/统一，不裁剪模特主体。最终仅返回真实成功图。</p>
          </div>
        </div>
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="图片比例">
              <el-select v-model="form.aspectRatio" class="full-input">
                <el-option label="3:4 竖版（推荐）" value="3:4" />
                <el-option label="2:3 竖版" value="2:3" />
                <el-option label="1:1 方图" value="1:1" />
                <el-option label="4:3 横图" value="4:3" />
                <el-option label="16:9 横图" value="16:9" />
              </el-select>
            </el-form-item>
            <el-form-item label="模型请求尺寸">
              <el-input v-model="form.imageSize" placeholder="1024x1536" />
            </el-form-item>
            <el-form-item label="最大参考图数量">
              <el-input-number v-model="form.maxReferenceImages" :min="1" :max="12" controls-position="right" />
            </el-form-item>
            <el-form-item label="超时时间（秒）">
              <el-input-number v-model="form.timeoutSeconds" :min="1" :max="300" controls-position="right" />
            </el-form-item>
            <el-form-item label="最大自动重试次数">
              <el-input-number v-model="form.maxRetryCount" :min="0" :max="5" controls-position="right" />
            </el-form-item>
          </div>
          <div class="quota-line">
            <span>个人生图额度限制：<strong>暂不限制（后续接入会员制度）</strong></span>
            <span>平台试生成次数：<strong>{{ config?.testCount ?? 0 }}</strong></span>
          </div>
        </el-form>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>默认生图提示词</h2>
          <p>
            支持变量 <code v-pre>{{items}}</code>、<code v-pre>{{season}}</code>、<code v-pre>{{occasion}}</code>、<code v-pre>{{style}}</code>、<code v-pre>{{wearingNotes}}</code>；
            wearingNotes 只取穿法信息，为空时省略。模板使用 TEXT 存储，最多 {{ MAX_PROMPT }} 字符。
          </p>
        </div>
        <div class="prompt-actions">
          <el-tag effect="light">{{ promptLength }} / {{ MAX_PROMPT }}</el-tag>
          <el-button link type="primary" @click="restoreDefaultPrompt">恢复默认</el-button>
        </div>
      </div>
      <el-input v-model="form.prompt" type="textarea" :rows="10" :maxlength="MAX_PROMPT" show-word-limit />
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>真实试生成</h2>
          <p>使用服务端内置的非个人测试素材试生成一张，不读取任何用户衣橱；会真实调用已配置模型并可能产生费用。</p>
        </div>
      </div>
      <div class="test-row">
        <el-select v-model="testPreset" class="test-preset" placeholder="选择测试素材">
          <el-option v-for="preset in testPresets" :key="preset.key" :label="preset.label" :value="preset.key" />
        </el-select>
        <el-button type="primary" :loading="testing" icon="MagicStick" @click="handleTest">真实试生成</el-button>
      </div>
      <div v-if="selectedPreset" class="preset-preview">
        <div class="preset-meta">
          <span>季节：{{ selectedPreset.season || '四季' }}</span>
          <span>场合：{{ selectedPreset.occasion || '日常' }}</span>
          <span>风格：{{ selectedPreset.style || '日常' }}</span>
        </div>
        <div class="preset-note">穿法：{{ selectedPreset.wearingNotes || '未填写' }}</div>
        <div class="preset-items">
          <div v-for="(item, idx) in selectedPreset.items" :key="item.name + idx" class="preset-item">
            <span class="preset-index">图{{ idx + 1 }}</span>
            <span>{{ item.name }}</span>
            <span class="preset-attr">{{ [item.category, item.color, item.season, item.style, item.sizeName].filter(Boolean).join(' / ') }}</span>
          </div>
        </div>
      </div>

      <div v-if="testResult" class="test-result">
        <div class="test-result-head">
          <div>
            <strong>{{ testResult.success ? '试生成成功' : '试生成失败' }}</strong>
            <div class="test-message">{{ testResult.message }}</div>
          </div>
          <div class="result-tags">
            <el-tag v-if="testResult.demo" type="warning" effect="light">测试替身（非真实模型）</el-tag>
            <el-tag v-if="testResult.provider" effect="light">{{ providerLabel(testResult.provider) }}</el-tag>
            <el-tag :type="testResult.success ? 'success' : 'danger'" effect="light">
              {{ testResult.success ? '成功' : '失败' }}
            </el-tag>
          </div>
        </div>
        <div class="result-grid">
          <div><span>模型</span><strong>{{ testResult.model || '-' }}</strong></div>
          <div><span>耗时</span><strong>{{ testResult.latencyMs ?? 0 }} ms</strong></div>
          <div><span>模板版本</span><strong>{{ testResult.promptVersion || '-' }}</strong></div>
          <div><span>参考图 / 单品</span><strong>{{ testResult.inputImageCount ?? 0 }} / {{ testResult.inputItemCount ?? 0 }}</strong></div>
        </div>
        <div v-if="testResult.usage" class="usage-line"><span>用量</span>{{ testResult.usage }}</div>
        <el-image
          v-if="testResult.imageUrl"
          class="result-image"
          :src="testResult.imageUrl"
          :preview-src-list="[testResult.imageUrl]"
          fit="contain"
          preview-teleported
        />
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>脱敏任务记录</h2>
          <p>仅展示任务元数据；不返回用户、搭配、原始单品图、提示词、API Key 或签名链接。</p>
        </div>
        <el-button :loading="tasksLoading" icon="Refresh" @click="loadTasks">刷新</el-button>
      </div>
      <el-table v-loading="tasksLoading" class="clean-table" :data="tasks" empty-text="暂无任务记录">
        <el-table-column label="时间" width="168">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="来源" width="100">
          <template #default="{ row }">{{ sourceLabel(row.source) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag :type="taskTagType(row.status)" effect="light" size="small">{{ taskStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="供应商 / 模型" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">{{ providerLabel(row.provider) }} / {{ row.model || '-' }}</template>
        </el-table-column>
        <el-table-column label="模板版本" width="112">
          <template #default="{ row }">{{ row.promptVersion || '-' }}</template>
        </el-table-column>
        <el-table-column label="耗时" width="88">
          <template #default="{ row }">{{ row.latencyMs != null ? row.latencyMs + ' ms' : '-' }}</template>
        </el-table-column>
        <el-table-column label="尝试" width="72">
          <template #default="{ row }">{{ row.retryCount ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="用量 / 失败原因" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">{{ row.errorMessage || row.usage || '-' }}</template>
        </el-table-column>
        <el-table-column label="标记" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.demo" type="warning" effect="light" size="small">测试替身</el-tag>
            <span v-else-if="row.preset">预设测试</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getOutfitImageConfig,
  getOutfitImageTasks,
  saveOutfitImageConfig,
  testOutfitImageConfig
} from '@/api/xiye/platform/ai-config';
import type {
  OutfitImageConfigForm,
  OutfitImageConfigVO,
  OutfitImageTaskVO,
  OutfitImageTestVO
} from '@/api/xiye/platform/ai-config/types';

const MAX_PROMPT = 4000;
const loading = ref(false);
const saving = ref(false);
const testing = ref(false);
const tasksLoading = ref(false);
const config = ref<OutfitImageConfigVO>();
const tasks = ref<OutfitImageTaskVO[]>([]);
const testPreset = ref('');
const testResult = ref<OutfitImageTestVO>();

const form = reactive<OutfitImageConfigForm>({
  enabled: false,
  provider: 'openai-compatible',
  baseUrl: '',
  apiKey: '',
  model: '',
  aspectRatio: '3:4',
  imageSize: '1024x1536',
  maxReferenceImages: 8,
  prompt: '',
  timeoutSeconds: 120,
  maxRetryCount: 1,
  quotaLimit: 20,
  quotaCost: 1,
  resetQuota: false
});

const testPresets = computed(() => config.value?.testPresets || []);
const selectedPreset = computed(() => testPresets.value.find((item) => item.key === testPreset.value));
const promptLength = computed(() => form.prompt?.length || 0);
const applyConfig = (vo: OutfitImageConfigVO) => {
  config.value = vo;
  Object.assign(form, {
    enabled: vo.enabled ?? false,
    provider: vo.provider || 'openai-compatible',
    baseUrl: vo.baseUrl || '',
    apiKey: vo.apiKey || '',
    model: vo.model || '',
    aspectRatio: vo.aspectRatio || '3:4',
    imageSize: vo.imageSize || '1024x1536',
    maxReferenceImages: vo.maxReferenceImages ?? 8,
    prompt: vo.prompt || vo.defaultPrompt || '',
    timeoutSeconds: vo.timeoutSeconds ?? 120,
    maxRetryCount: vo.maxRetryCount ?? 1,
    quotaLimit: vo.quotaLimit ?? 20,
    quotaCost: vo.quotaCost ?? 1,
    resetQuota: false
  });
  if (!testPreset.value || !vo.testPresets?.some((item) => item.key === testPreset.value)) {
    testPreset.value = vo.testPresets?.[0]?.key || '';
  }
};

const loadConfig = async () => {
  loading.value = true;
  try {
    const res = await getOutfitImageConfig();
    applyConfig(res.data);
  } finally {
    loading.value = false;
  }
};

const loadTasks = async () => {
  tasksLoading.value = true;
  try {
    const res = await getOutfitImageTasks({ pageNum: 1, pageSize: 10 });
    tasks.value = res.data.rows || [];
  } finally {
    tasksLoading.value = false;
  }
};

const handleReload = async () => {
  await Promise.all([loadConfig(), loadTasks()]);
};

const handleSave = async () => {
  saving.value = true;
  try {
    const res = await saveOutfitImageConfig({ ...form, resetQuota: false });
    applyConfig(res.data);
    ElMessage.success('穿搭生图配置已保存');
  } finally {
    saving.value = false;
  }
};

const restoreDefaultPrompt = () => {
  if (!config.value?.defaultPrompt) return;
  form.prompt = config.value.defaultPrompt;
};

const handleTest = async () => {
  try {
    await ElMessageBox.confirm(
      '试生成会真实调用已配置的图像模型，可能产生供应商费用。内置测试素材不是任何用户的个人衣橱图片。继续？',
      '真实试生成',
      { type: 'warning' }
    );
  } catch {
    return;
  }
  testing.value = true;
  try {
    const res = await testOutfitImageConfig({ preset: testPreset.value });
    testResult.value = res.data;
    if (res.data.success) {
      ElMessage.success(res.data.message || '试生成成功');
    } else {
      ElMessage.error(res.data.message || '试生成失败');
    }
    await Promise.all([loadConfig(), loadTasks()]);
  } finally {
    testing.value = false;
  }
};

const providerLabel = (provider?: string) => {
  if (provider === 'demo') return '测试替身';
  if (provider === 'openai-compatible') return 'OpenAI-Compatible';
  return provider || '-';
};

const sourceLabel = (source?: string) => {
  if (source === 'platform_test') return '平台试生成';
  if (source === 'personal') return '个人搭配';
  return source || '-';
};

const taskStatusLabel = (status?: string) => {
  const map: Record<string, string> = {
    queued: '排队中',
    running: '生成中',
    succeeded: '成功',
    failed: '失败',
    superseded: '已作废',
    cancelled: '已取消'
  };
  return (status && map[status]) || status || '-';
};

const taskTagType = (status?: string): 'success' | 'warning' | 'info' | 'danger' => {
  if (status === 'succeeded') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'superseded' || status === 'cancelled') return 'info';
  return 'warning';
};

const formatTime = (value?: string) => {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 19);
};

onMounted(handleReload);
</script>

<style scoped lang="scss">
@use '../../shared-page.scss';

.outfit-image-config {
  display: grid;
  gap: 12px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.toolbar-note {
  color: #69707a;
  font-size: 13px;
}

.panel-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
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

.quota-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  padding-top: 4px;
  color: #667085;
  font-size: 13px;

  strong {
    color: #101828;
  }
}

.prompt-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

code {
  padding: 1px 5px;
  border-radius: 4px;
  background: #eef1f5;
  color: #344054;
  font-size: 12px;
}

.test-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.test-preset {
  flex: 1;
  max-width: 520px;
}

.preset-preview {
  padding: 14px;
  margin-bottom: 14px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 8px;
}

.preset-meta,
.preset-note {
  color: #667085;
  font-size: 13px;
}

.preset-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.preset-note {
  margin-top: 6px;
}

.preset-items {
  display: grid;
  gap: 6px;
  margin-top: 10px;
}

.preset-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: #24292f;
  font-size: 13px;
}

.preset-index {
  min-width: 36px;
  color: #b7371b;
  font-weight: 700;
}

.preset-attr {
  color: #69707a;
}

.test-result {
  margin-top: 14px;
  padding: 14px;
  border: 1px solid #d5e7d8;
  border-radius: 8px;
  background: #f6fbf7;
}

.test-result-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.test-message {
  margin-top: 4px;
  color: #667085;
  font-size: 13px;
}

.result-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;

  div {
    padding: 12px;
    background: #fff;
    border: 1px solid #edf2f7;
    border-radius: 8px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #667085;
    font-size: 12px;
  }

  strong {
    margin-top: 4px;
    color: #101828;
    font-size: 13px;
    word-break: break-all;
  }
}

.usage-line {
  margin-top: 12px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #edf2f7;
  border-radius: 8px;
  color: #4b5563;
  font-size: 13px;
  word-break: break-all;

  span {
    display: block;
    margin-bottom: 4px;
    color: #667085;
    font-size: 12px;
  }
}

.result-image {
  display: block;
  width: 300px;
  max-width: 100%;
  aspect-ratio: 3 / 4;
  margin-top: 14px;
  border-radius: 8px;
  background: #fff;
}

@media (max-width: 900px) {
  .panel-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .result-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .test-row {
    align-items: stretch;
    flex-direction: column;
  }

  .test-preset {
    max-width: none;
  }
}
</style>
