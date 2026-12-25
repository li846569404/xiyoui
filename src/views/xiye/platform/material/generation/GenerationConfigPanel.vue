<template>
  <div v-loading="loading" class="config-panel">
    <el-alert
      v-if="config.blockers?.length"
      type="warning"
      :closable="false"
      show-icon
      title="当前配置尚不能执行正式批次"
      class="config-alert"
    >
      <ul class="blocker-list">
        <li v-for="item in config.blockers" :key="item">{{ item }}</li>
      </ul>
    </el-alert>
    <el-alert
      v-else-if="config.enabled"
      type="success"
      :closable="false"
      show-icon
      title="配置已就绪。保存配置或打开页面不会触发生图；只有明确启动批次才会调用模型。"
      class="config-alert"
    />

    <el-form label-position="top" class="config-form">
      <section class="config-section">
        <div class="section-head">
          <strong>模型连接</strong>
          <span class="muted">平台独立配置，不复用个人角色卡或商户商品的额度。</span>
        </div>
        <div class="form-grid">
          <el-form-item label="启用 AI 素材生成">
            <el-switch v-model="form.enabled" active-text="启用" inactive-text="停用" />
          </el-form-item>
          <el-form-item label="供应商协议">
            <el-select v-model="form.provider" style="width: 100%">
              <el-option label="OpenAI 兼容协议（真实调用）" value="openai" />
              <el-option label="demo 测试替身（仅开发验收，图片带标记）" value="demo" />
            </el-select>
          </el-form-item>
          <el-form-item label="Base URL">
            <el-input v-model="form.baseUrl" placeholder="https://api.example.com" :disabled="form.provider === 'demo'" />
          </el-form-item>
          <el-form-item label="API Key（留空保留原值）">
            <el-input
              v-model="form.apiKey"
              type="password"
              show-password
              :placeholder="config.apiKeyConfigured ? `已配置 ${config.apiKeyMasked}` : '未配置'"
              :disabled="form.provider === 'demo'"
            />
          </el-form-item>
          <el-form-item label="文本模型">
            <el-input v-model="form.textModel" placeholder="可选" />
          </el-form-item>
          <el-form-item label="图像模型">
            <el-input v-model="form.imageModel" placeholder="支持文生图与参考图编辑的模型" />
          </el-form-item>
          <el-form-item label="视觉识别模型">
            <el-input v-model="form.visionModel" placeholder="支持视觉输入的模型" />
          </el-form-item>
          <el-form-item label="画幅 / 尺寸">
            <el-input v-model="form.imageSize" placeholder="1024x1536" />
          </el-form-item>
        </div>
        <el-checkbox v-model="form.clearApiKey" v-if="config.apiKeyConfigured">清除已保存密钥</el-checkbox>
      </section>

      <section class="config-section">
        <div class="section-head">
          <strong>单价与费用控制</strong>
          <span class="muted">单价未知不能执行；预计费用包含主图、参考图编辑和视觉识别。</span>
        </div>
        <div class="form-grid four">
          <el-form-item label="主图单价">
            <el-input-number v-model="form.imagePrice" :min="0" :precision="4" :step="0.1" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="编辑单价（多视图）">
            <el-input-number v-model="form.editPrice" :min="0" :precision="4" :step="0.1" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="识别单价">
            <el-input-number v-model="form.visionPrice" :min="0" :precision="4" :step="0.01" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="币种 / 计价单位">
            <div class="inline-fields">
              <el-input v-model="form.currency" placeholder="CNY" />
              <el-input v-model="form.priceUnit" placeholder="CALL" />
            </div>
          </el-form-item>
          <el-form-item label="批次预算上限">
            <el-input-number v-model="form.batchBudget" :min="0" :precision="2" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="每日预算上限">
            <el-input-number v-model="form.dailyBudget" :min="0" :precision="2" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="批次条数上限">
            <el-input-number v-model="form.batchLimit" :min="1" :max="200" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="每日调用上限">
            <el-input-number v-model="form.dailyCallLimit" :min="1" controls-position="right" style="width: 100%" />
          </el-form-item>
        </div>
        <div class="form-grid four">
          <el-form-item label="并发上限">
            <el-input-number v-model="form.maxConcurrency" :min="1" :max="8" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="超时秒数">
            <el-input-number v-model="form.timeoutSeconds" :min="10" :max="600" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="自动重试次数">
            <el-input-number v-model="form.maxRetries" :min="0" :max="3" controls-position="right" style="width: 100%" />
          </el-form-item>
          <el-form-item label="自动补图">
            <el-tag type="info" effect="plain">默认关闭</el-tag>
            <span class="muted inline-note">自动补图未经审批不开启</span>
          </el-form-item>
        </div>
      </section>

      <section class="config-section">
        <div class="section-head">
          <strong>提示词模板</strong>
          <span class="muted">支持双花括号变量占位符；保存后新任务读取服务端最新版本，旧批次保留快照。</span>
        </div>
        <el-collapse v-model="openPromptPanels">
          <el-collapse-item title="姿势白模生成模板" name="pose">
            <el-input v-model="form.posePrompt" type="textarea" :autosize="{ minRows: 6, maxRows: 14 }" maxlength="50000" show-word-limit />
          </el-collapse-item>
          <el-collapse-item title="服装整套生成模板" name="outfit">
            <el-input v-model="form.outfitPrompt" type="textarea" :autosize="{ minRows: 6, maxRows: 14 }" maxlength="50000" show-word-limit />
          </el-collapse-item>
          <el-collapse-item title="独立视觉识别提示词" name="vision">
            <el-input v-model="form.visionPrompt" type="textarea" :autosize="{ minRows: 6, maxRows: 14 }" maxlength="50000" show-word-limit />
          </el-collapse-item>
        </el-collapse>
      </section>
    </el-form>

    <div class="config-footer">
      <span class="muted">密钥由服务端保存，页面只回显脱敏值；日志不写密钥、完整图片或签名地址。</span>
      <div>
        <el-button @click="load">重新载入</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存配置</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getGenerationConfig, saveGenerationConfig } from '@/api/xiye/platform/material';
import type { MaterialAiConfig } from '@/api/xiye/platform/material/types';

const emit = defineEmits<{ (e: 'saved'): void }>();
const loading = ref(false);
const saving = ref(false);
const openPromptPanels = ref<string[]>(['pose']);
const config = ref<MaterialAiConfig>({} as MaterialAiConfig);
const form = reactive<any>({});

onMounted(load);

async function load() {
  loading.value = true;
  try {
    const res = await getGenerationConfig();
    config.value = res.data;
    Object.assign(form, {
      enabled: res.data.enabled,
      provider: res.data.provider || '',
      baseUrl: res.data.baseUrl || '',
      apiKey: '',
      clearApiKey: false,
      textModel: res.data.textModel || '',
      imageModel: res.data.imageModel || '',
      visionModel: res.data.visionModel || '',
      imageSize: res.data.imageSize || '1024x1536',
      posePrompt: res.data.posePrompt || '',
      outfitPrompt: res.data.outfitPrompt || '',
      visionPrompt: res.data.visionPrompt || '',
      imagePrice: numberOrNull(res.data.imagePrice),
      editPrice: numberOrNull(res.data.editPrice),
      visionPrice: numberOrNull(res.data.visionPrice),
      currency: res.data.currency || 'CNY',
      priceUnit: res.data.priceUnit || 'CALL',
      batchBudget: numberOrNull(res.data.batchBudget),
      dailyBudget: numberOrNull(res.data.dailyBudget),
      batchLimit: res.data.batchLimit || 20,
      dailyCallLimit: res.data.dailyCallLimit || 100,
      maxConcurrency: res.data.maxConcurrency || 2,
      timeoutSeconds: res.data.timeoutSeconds || 120,
      maxRetries: res.data.maxRetries ?? 1
    });
  } catch (error: any) {
    ElMessage.error(error?.message || 'AI 配置加载失败');
  } finally {
    loading.value = false;
  }
}

function numberOrNull(value: any) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

async function save() {
  saving.value = true;
  try {
    const payload: Record<string, any> = {
      enabled: form.enabled ? '1' : '0',
      provider: form.provider,
      baseUrl: form.baseUrl,
      textModel: form.textModel,
      imageModel: form.imageModel,
      visionModel: form.visionModel,
      imageSize: form.imageSize,
      posePrompt: form.posePrompt,
      outfitPrompt: form.outfitPrompt,
      visionPrompt: form.visionPrompt,
      imagePrice: form.imagePrice,
      editPrice: form.editPrice,
      visionPrice: form.visionPrice,
      currency: form.currency,
      priceUnit: form.priceUnit,
      batchBudget: form.batchBudget,
      dailyBudget: form.dailyBudget,
      batchLimit: form.batchLimit,
      dailyCallLimit: form.dailyCallLimit,
      maxConcurrency: form.maxConcurrency,
      timeoutSeconds: form.timeoutSeconds,
      maxRetries: form.maxRetries,
      autoReplenish: '0',
      clearApiKey: form.clearApiKey
    };
    if (form.apiKey) payload.apiKey = form.apiKey;
    const res = await saveGenerationConfig(payload);
    config.value = res.data;
    form.apiKey = '';
    form.clearApiKey = false;
    ElMessage.success('AI 素材配置已保存');
    emit('saved');
  } catch (error: any) {
    ElMessage.error(error?.message || '保存失败');
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped lang="scss">
.config-panel {
  min-height: 320px;
}
.config-alert {
  margin-bottom: 14px;
}
.blocker-list {
  margin: 6px 0 0;
  padding-left: 18px;
  line-height: 1.7;
}
.config-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.config-section {
  padding: 16px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
}
.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 9px;
  border-bottom: 1px solid #eef1f4;
}
.section-head strong {
  color: #35404b;
  font-size: 15px;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}
.form-grid.four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.inline-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.inline-note {
  margin-left: 8px;
}
.config-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid #e6eaee;
  border-radius: 6px;
  background: #fff;
}
@media (max-width: 980px) {
  .form-grid.four {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .form-grid,
  .form-grid.four {
    grid-template-columns: 1fr;
  }
}
</style>
