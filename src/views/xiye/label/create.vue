<template>
  <div class="create-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">创建打印任务</span>
        <h1>选择 SKU 并预览标签</h1>
        <p>当前任务仅保存在前端 Mock 状态中，刷新后恢复默认数据。</p>
      </div>
      <el-button round icon="Back" @click="router.push('/xiye/label')">返回</el-button>
    </section>

    <section class="create-grid">
      <div class="config-panel">
        <h2>打印来源与商品</h2>
        <PrintableSkuPicker v-model="selectedSkus" @update:source="source = $event" :skus="printableSkus" />
        <h2>标签模板</h2>
        <TemplateSelector v-model="templateId" :templates="labelTemplates" />
        <div class="summary-row">
          <span>打印来源：{{ source }}</span>
          <strong>共 {{ totalQty }} 张</strong>
        </div>
        <el-button class="primary-action" type="primary" size="large" round icon="Printer" :disabled="selectedSkus.length === 0" @click="createTask">创建打印任务</el-button>
      </div>

      <aside class="preview-panel">
        <h2>实时预览</h2>
        <LabelPreview :template="currentTemplate" :sku="selectedSkus[0] || printableSkus[0]" />
      </aside>
    </section>
  </div>
</template>

<script setup name="XiyeLabelCreate" lang="ts">
import { ElMessage } from 'element-plus';
import LabelPreview from './components/LabelPreview.vue';
import PrintableSkuPicker from './components/PrintableSkuPicker.vue';
import TemplateSelector from './components/TemplateSelector.vue';
import { labelTemplates, printableSkus } from './mock';
import type { PrintSource, PrintableSku } from './types';
import { calcTotalQty, createTaskNo } from './utils';

const router = useRouter();
const source = ref<PrintSource>('商品');
const selectedSkus = ref<PrintableSku[]>(printableSkus.slice(0, 2));
const templateId = ref(labelTemplates[1].id);
const currentTemplate = computed(() => labelTemplates.find((item) => item.id === templateId.value) || labelTemplates[0]);
const totalQty = computed(() => calcTotalQty(selectedSkus.value));

const createTask = () => {
  const taskId = 'mock-created';
  ElMessage.success(`已创建 Mock 打印任务 ${createTaskNo()}`);
  router.push(`/xiye/label/task/${taskId}`);
};
</script>

<style scoped lang="scss">
.create-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.config-panel,
.preview-panel {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.page-head-card {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 30px;

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    color: #0f172a;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.create-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 16px;
}

.config-panel,
.preview-panel {
  display: grid;
  gap: 16px;
  align-content: start;
  padding: 20px;
  border-radius: 28px;

  h2 {
    margin: 0;
    color: #0f172a;
  }
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border-radius: 18px;
  background: #f8fafc;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

@media (max-width: 1080px) {
  .create-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head-card {
    align-items: stretch;
    flex-direction: column;
    border-radius: 24px;
  }
}
</style>
