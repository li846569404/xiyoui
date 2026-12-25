<template>
  <div class="portrait-report-config">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-tag :type="form.enabled ? 'success' : 'info'" effect="light">{{ form.enabled ? '已启用' : '未启用' }}</el-tag>
        <el-tag v-if="form.provider === 'demo'" type="warning" effect="light">测试替身</el-tag>
        <el-tag v-if="hasUnsavedDraft" type="warning" effect="plain">有未保存草稿</el-tag>
        <span class="toolbar-note">保存后新任务立即生效；试生成可直接验证当前编辑器草稿，不改写正式配置。</span>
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
            <p>公共连接在页面顶部统一维护；此处配置视觉分析与三连图生图模型。</p>
          </div>
        </div>
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="是否启用人物报告三连图">
              <el-switch v-model="form.enabled" active-text="启用" inactive-text="关闭" />
            </el-form-item>
            <el-form-item label="供应商">
              <el-select v-model="form.provider" class="full-input">
                <el-option label="OpenAI-Compatible（视觉分析 + 独立出图）" value="openai-compatible" />
                <el-option label="测试替身（仅联调，非真实 AI 模型）" value="demo" />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-grid">
            <el-form-item label="统一视觉分析模型">
              <el-input v-model="form.analysisModel" placeholder="例如 gpt-4o / gemini-2.5-pro / qwen-vl-max" clearable />
            </el-form-item>
            <el-form-item label="三连图生图模型">
              <el-input v-model="form.imageModel" placeholder="例如 gpt-image-1 / 你的高清人像编辑模型" clearable />
            </el-form-item>
          </div>
        </el-form>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>生成策略与额度</h2>
            <p>统一一次分析后分别生成 3 张独立 3:4 高清成品图，部分失败支持单页重试且不重复扣费。</p>
          </div>
        </div>
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="输出比例">
              <el-select v-model="form.aspectRatio" class="full-input">
                <el-option label="3:4 竖版（小红书推荐）" value="3:4" />
                <el-option label="2:3 竖版" value="2:3" />
                <el-option label="4:5 竖版" value="4:5" />
              </el-select>
            </el-form-item>
            <el-form-item label="模型请求尺寸">
              <el-input v-model="form.imageSize" placeholder="1024x1536" />
            </el-form-item>
            <el-form-item label="单步超时（秒）">
              <el-input-number v-model="form.timeoutSeconds" :min="5" :max="1800" :step="30" controls-position="right" />
            </el-form-item>
            <el-form-item label="单页自动重试次数">
              <el-input-number v-model="form.maxRetryCount" :min="0" :max="5" controls-position="right" />
            </el-form-item>
            <el-form-item label="每用户额度上限">
              <el-input-number v-model="form.quotaLimit" :min="1" :max="1000" controls-position="right" />
            </el-form-item>
            <el-form-item label="单套报告消耗额度">
              <el-input-number v-model="form.quotaCost" :min="1" :max="10" controls-position="right" />
            </el-form-item>
          </div>
          <div class="quota-line">
            <span>全平台已用人物报告额度：<strong>{{ config?.quotaUsedTotal ?? 0 }}</strong></span>
            <span>平台试生成次数：<strong>{{ config?.testCount ?? 0 }}</strong></span>
            <el-button link type="danger" :loading="resetting" @click="handleResetQuota">清零所有用户已用额度</el-button>
          </div>
        </el-form>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>人物报告完整提示词模板（个人色彩诊断三连图）</h2>
          <p>
            默认模板完整读取自随服务部署的 UTF-8 原文资源（{{ defaultPromptLength }} 字符），使用 MEDIUMTEXT 存储，最多
            {{ maxPromptLength }} 字符，禁止静默截断。保存后新任务立即生效，不影响历史报告、运行中任务、OCR 和穿搭生图配置。
          </p>
        </div>
        <div class="prompt-actions">
          <el-tag effect="light">{{ promptLength }} / {{ maxPromptLength }}</el-tag>
          <el-tag type="info" effect="plain">版本 {{ config?.promptVersion || '-' }}</el-tag>
          <el-button link type="primary" @click="fillDefaultPrompt">填入默认草稿</el-button>
          <el-button link type="warning" :loading="restoring" @click="handleRestoreDefault">恢复默认并保存</el-button>
        </div>
      </div>
      <el-input
        v-model="form.prompt"
        type="textarea"
        :rows="18"
        :maxlength="maxPromptLength"
        show-word-limit
        placeholder="请输入完整的人物报告提示词模板（不能为空）"
      />
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>授权样图试生成（支持草稿验证）</h2>
          <p>仅使用服务端内置授权样图进行验证，绝不读取任何真实用户的私人人像；真实模型调用可能产生供应商费用。</p>
        </div>
      </div>
      <div class="test-row">
        <el-select v-model="testPreset" class="test-preset" placeholder="选择内置授权样图">
          <el-option v-for="preset in testPresets" :key="preset.key" :label="preset.label" :value="preset.key" />
        </el-select>
        <el-select v-model="testPageScope" class="test-scope" placeholder="生成范围">
          <el-option label="完整三连图（3张并行）" :value="0" />
          <el-option label="仅试第 1 张（总诊断）" :value="1" />
          <el-option label="仅试第 2 张（穿搭应用）" :value="2" />
          <el-option label="仅试第 3 张（妆发细节）" :value="3" />
        </el-select>
        <el-input
          v-model="testPreferredSeason"
          class="test-season"
          placeholder="可选指定季型（留空则按照片自动判断）"
          clearable
        />
        <el-checkbox v-model="useDraftForTest">用当前编辑器草稿试生成</el-checkbox>
        <el-button type="primary" :loading="testing" icon="MagicStick" @click="handleTest">试生成三连图</el-button>
      </div>
      <div v-if="selectedPreset" class="preset-preview">
        <strong>{{ selectedPreset.label }}</strong>
        <span>{{ selectedPreset.description }}</span>
      </div>

      <div v-if="testResult" class="test-result">
        <div class="test-result-head">
          <div>
            <strong>{{ testResult.success ? '试生成成功' : '试生成失败' }}</strong>
            <div class="test-message">{{ testResult.message }}</div>
          </div>
          <div class="result-tags">
            <el-tag v-if="testResult.draftUsed" type="warning" effect="plain">未保存草稿验证</el-tag>
            <el-tag v-if="testResult.demo" type="warning" effect="light">测试替身（非真实模型）</el-tag>
            <el-tag v-if="testResult.provider" effect="light">{{ providerLabel(testResult.provider) }}</el-tag>
            <el-tag :type="testResult.success ? 'success' : 'danger'" effect="light">
              {{ testResult.success ? '成功' : '失败' }}
            </el-tag>
          </div>
        </div>

        <div class="result-grid">
          <div>
            <span>统一诊断季型</span>
            <strong>{{ testResult.seasonName ? `${testResult.seasonName}（${testResult.subtypeName || testResult.seasonEn || '-'}）` : '-' }}</strong>
          </div>
          <div>
            <span>四维特征</span>
            <strong>{{ [testResult.undertone, testResult.valueLevel, testResult.chromaLevel, testResult.contrastLevel].filter(Boolean).join(' / ') || '-' }}</strong>
          </div>
          <div>
            <span>模板版本</span>
            <strong>{{ testResult.promptVersion || '-' }}</strong>
          </div>
          <div>
            <span>总耗时 / 分析耗时</span>
            <strong>{{ testResult.latencyMs ?? 0 }} ms / {{ testResult.analysisLatencyMs ?? 0 }} ms</strong>
          </div>
        </div>

        <div v-if="testResult.styleKeywords?.length" class="keywords-row">
          <el-tag v-for="kw in testResult.styleKeywords" :key="kw" size="small" effect="plain">{{ kw }}</el-tag>
        </div>

        <div v-if="testResult.pages?.length" class="pages-gallery">
          <div v-for="page in testResult.pages" :key="page.pageNo" class="page-card">
            <div class="page-card-head">
              <span class="page-no">第 {{ page.pageNo }} 张</span>
              <el-tag :type="page.status === 'succeeded' ? 'success' : 'danger'" size="small" effect="light">
                {{ page.status === 'succeeded' ? `${page.width || 0}×${page.height || 0}` : '失败' }}
              </el-tag>
            </div>
            <div class="page-heading" :title="page.promptHeading || page.pageTitle">
              {{ page.promptHeading || page.pageTitle }}
            </div>
            <el-image
              v-if="page.imageUrl"
              class="page-image"
              :src="page.imageUrl"
              :preview-src-list="previewUrls"
              :initial-index="previewIndex(page.imageUrl)"
              fit="contain"
              preview-teleported
            />
            <div v-else class="page-error">{{ page.errorMessage || '暂无图片' }}</div>
            <div class="page-foot">耗时 {{ page.latencyMs ?? 0 }} ms</div>
          </div>
        </div>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>脱敏任务记录</h2>
          <p>仅展示任务元数据；不返回用户、人像原图、完整提示词、API Key 或签名链接。</p>
        </div>
        <el-button :loading="tasksLoading" icon="Refresh" @click="loadTasks">刷新</el-button>
      </div>
      <el-table v-loading="tasksLoading" class="clean-table" :data="tasks" empty-text="暂无任务记录">
        <el-table-column label="时间" width="164">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="来源" width="96">
          <template #default="{ row }">{{ row.source === 'platform_test' ? '平台试生成' : '个人报告' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="94">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="light" size="small">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="季型结论" width="110" show-overflow-tooltip>
          <template #default="{ row }">{{ row.seasonName || '-' }}</template>
        </el-table-column>
        <el-table-column label="页数" width="84">
          <template #default="{ row }">{{ row.succeededPages ?? 0 }} / 3</template>
        </el-table-column>
        <el-table-column label="模板版本" width="124">
          <template #default="{ row }">
            <span>{{ row.promptVersion || '-' }}</span>
            <el-tag v-if="row.draftPrompt" type="warning" size="small" effect="plain" style="margin-left: 4px">草稿</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="供应商 / 模型" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">{{ providerLabel(row.provider) }} / {{ row.imageModel || row.analysisModel || '-' }}</template>
        </el-table-column>
        <el-table-column label="总耗时" width="88">
          <template #default="{ row }">{{ row.totalLatencyMs != null ? row.totalLatencyMs + ' ms' : '-' }}</template>
        </el-table-column>
        <el-table-column label="说明" min-width="170" show-overflow-tooltip>
          <template #default="{ row }">{{ row.errorMessage || (row.demo ? '测试替身' : '-') }}</template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getPortraitReportConfig,
  getPortraitReportTasks,
  restorePortraitReportDefaultPrompt,
  savePortraitReportConfig,
  testPortraitReportConfig
} from '@/api/xiye/platform/ai-config';
import type {
  PortraitReportConfigForm,
  PortraitReportConfigVO,
  PortraitReportTaskVO,
  PortraitReportTestForm,
  PortraitReportTestVO
} from '@/api/xiye/platform/ai-config/types';

const loading = ref(false);
const saving = ref(false);
const restoring = ref(false);
const testing = ref(false);
const tasksLoading = ref(false);
const resetting = ref(false);
const config = ref<PortraitReportConfigVO>();
const tasks = ref<PortraitReportTaskVO[]>([]);
const testPreset = ref('cool_studio');
const testPageScope = ref<number>(0);
const testPreferredSeason = ref('');
const useDraftForTest = ref(true);
const testResult = ref<PortraitReportTestVO>();

const form = reactive<PortraitReportConfigForm>({
  enabled: false,
  provider: 'openai-compatible',
  baseUrl: '',
  apiKey: '',
  analysisModel: '',
  imageModel: '',
  aspectRatio: '3:4',
  imageSize: '1024x1536',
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
const defaultPromptLength = computed(() => config.value?.defaultPrompt?.length || 6008);
const maxPromptLength = computed(() => config.value?.maxPromptLength || 50000);
const hasUnsavedDraft = computed(() => {
  if (!config.value) return false;
  return (
    form.prompt !== (config.value.prompt || config.value.defaultPrompt || '') ||
    form.provider !== config.value.provider ||
    form.enabled !== config.value.enabled ||
    form.analysisModel !== (config.value.analysisModel || '') ||
    form.imageModel !== (config.value.imageModel || '')
  );
});
const previewUrls = computed(() =>
  (testResult.value?.pages || []).map((p) => p.imageUrl).filter((url): url is string => Boolean(url))
);
const previewIndex = (url?: string) => (url ? Math.max(0, previewUrls.value.indexOf(url)) : 0);

const applyConfig = (vo: PortraitReportConfigVO) => {
  config.value = vo;
  Object.assign(form, {
    enabled: vo.enabled ?? false,
    provider: vo.provider || 'openai-compatible',
    baseUrl: vo.baseUrl || '',
    apiKey: vo.apiKey || '',
    analysisModel: vo.analysisModel || '',
    imageModel: vo.imageModel || '',
    aspectRatio: vo.aspectRatio || '3:4',
    imageSize: vo.imageSize || '1024x1536',
    prompt: vo.prompt || vo.defaultPrompt || '',
    timeoutSeconds: vo.timeoutSeconds ?? 120,
    maxRetryCount: vo.maxRetryCount ?? 1,
    quotaLimit: vo.quotaLimit ?? 20,
    quotaCost: vo.quotaCost ?? 1,
    resetQuota: false
  });
  if (!testPreset.value || !vo.testPresets?.some((item) => item.key === testPreset.value)) {
    testPreset.value = vo.testPresets?.[0]?.key || 'cool_studio';
  }
};

const loadConfig = async () => {
  loading.value = true;
  try {
    const res = await getPortraitReportConfig();
    applyConfig(res.data);
  } finally {
    loading.value = false;
  }
};

const loadTasks = async () => {
  tasksLoading.value = true;
  try {
    const res = await getPortraitReportTasks({ pageNum: 1, pageSize: 10 });
    tasks.value = res.data.rows || [];
  } finally {
    tasksLoading.value = false;
  }
};

const handleReload = async () => {
  await Promise.all([loadConfig(), loadTasks()]);
};

const handleSave = async () => {
  if (!form.prompt || !form.prompt.trim()) {
    ElMessage.error('人物报告提示词模板不能为空');
    return;
  }
  if (form.prompt.length > maxPromptLength.value) {
    ElMessage.error(`人物报告提示词不能超过 ${maxPromptLength.value} 个字符`);
    return;
  }
  saving.value = true;
  try {
    const res = await savePortraitReportConfig({ ...form, resetQuota: false });
    applyConfig(res.data);
    ElMessage.success('人物报告配置已保存，新任务将立即使用最新提示词');
  } finally {
    saving.value = false;
  }
};

const fillDefaultPrompt = () => {
  if (!config.value?.defaultPrompt) return;
  form.prompt = config.value.defaultPrompt;
  ElMessage.info('已将完整默认提示词填入编辑器，点击「保存配置」生效或直接试生成');
};

const handleRestoreDefault = async () => {
  try {
    await ElMessageBox.confirm(
      '将使用随服务部署的完整默认提示词原文覆盖当前已保存的人物报告提示词。历史报告与运行中任务不受影响。继续？',
      '恢复默认提示词',
      { type: 'warning' }
    );
  } catch {
    return;
  }
  restoring.value = true;
  try {
    const res = await restorePortraitReportDefaultPrompt();
    applyConfig(res.data);
    ElMessage.success('已恢复并保存完整默认提示词');
  } finally {
    restoring.value = false;
  }
};

const handleResetQuota = async () => {
  try {
    await ElMessageBox.confirm('将把所有用户的已用人物报告额度清零，不会改变历史报告。继续？', '清零额度', {
      type: 'warning'
    });
  } catch {
    return;
  }
  resetting.value = true;
  try {
    const res = await savePortraitReportConfig({ ...form, resetQuota: true });
    applyConfig(res.data);
    ElMessage.success('人物报告已用额度已清零');
  } finally {
    resetting.value = false;
  }
};

const handleTest = async () => {
  try {
    await ElMessageBox.confirm(
      useDraftForTest.value
        ? '将使用内置授权样图和当前编辑器草稿试生成三连图，不会修改已保存的正式配置。若选择真实模型可能产生费用。继续？'
        : '将使用内置授权样图和已保存配置试生成三连图，真实模型可能产生费用。继续？',
      '人物报告试生成',
      { type: 'warning' }
    );
  } catch {
    return;
  }
  testing.value = true;
  try {
    const payload: PortraitReportTestForm = {
      preset: testPreset.value,
      preferredSeason: testPreferredSeason.value.trim() || undefined,
      pageNo: testPageScope.value > 0 ? testPageScope.value : undefined
    };
    if (useDraftForTest.value) {
      payload.prompt = form.prompt;
      payload.provider = form.provider;
      payload.baseUrl = form.baseUrl;
      payload.apiKey = form.apiKey;
      payload.analysisModel = form.analysisModel;
      payload.imageModel = form.imageModel;
      payload.imageSize = form.imageSize;
      payload.timeoutSeconds = form.timeoutSeconds;
    }
    const res = await testPortraitReportConfig(payload);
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

const statusLabel = (status?: string) => {
  const map: Record<string, string> = {
    queued: '排队中',
    analyzing: '分析中',
    generating: '出图中',
    succeeded: '已完成',
    partial_failed: '部分失败',
    failed: '失败'
  };
  return (status && map[status]) || status || '-';
};

const statusTagType = (status?: string): 'success' | 'warning' | 'info' | 'danger' => {
  if (status === 'succeeded') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'partial_failed') return 'warning';
  return 'info';
};

const formatTime = (value?: string) => {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 19);
};

onMounted(handleReload);
</script>

<style scoped lang="scss">
@use '../../shared-page.scss';

.portrait-report-config {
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
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.test-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.test-preset {
  width: 280px;
}

.test-scope {
  width: 200px;
}

.test-season {
  width: 220px;
}

.preset-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  margin-bottom: 12px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 8px;
  font-size: 13px;

  strong {
    color: #1f2329;
  }

  span {
    color: #667085;
  }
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

.keywords-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.pages-gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 14px;
}

.page-card {
  padding: 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.page-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.page-no {
  font-size: 13px;
  font-weight: 700;
  color: #b7371b;
}

.page-heading {
  margin-bottom: 10px;
  color: #1f2329;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.page-image {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 8px;
  background: #f5f5f5;
}

.page-error {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 3 / 4;
  padding: 12px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 13px;
  text-align: center;
}

.page-foot {
  margin-top: 8px;
  color: #667085;
  font-size: 12px;
}

@media (max-width: 960px) {
  .panel-grid,
  .form-grid,
  .pages-gallery {
    grid-template-columns: 1fr;
  }

  .result-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .test-preset,
  .test-scope,
  .test-season {
    width: 100%;
  }
}
</style>
