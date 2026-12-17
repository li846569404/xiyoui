<template>
  <div class="templates-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">标签模板</span>
        <h1>标签模板列表</h1>
        <p>管理不同尺寸的标签模板，当前保存为前端 Mock。</p>
      </div>
      <el-button type="primary" round icon="Plus" @click="router.push('/xiye/label/template/add')">新增模板</el-button>
    </section>

    <section class="template-list">
      <article v-for="template in labelTemplates" :key="template.id" class="template-card">
        <div class="template-info">
          <strong>{{ template.name }}</strong>
          <span>{{ formatTemplateSize(template) }} · 字号 {{ template.fontSize }} · 条码高 {{ template.barcodeHeight }}</span>
        </div>
        <LabelPreview :template="template" :sku="printableSkus[0]" />
        <div class="actions">
          <el-button round @click="router.push(`/xiye/label/template/edit/${template.id}`)">编辑模板</el-button>
          <el-button round @click="router.push('/xiye/label/create')">使用模板</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyeLabelTemplates" lang="ts">
import LabelPreview from './components/LabelPreview.vue';
import { labelTemplates, printableSkus } from './mock';
import { formatTemplateSize } from './utils';

const router = useRouter();
</script>

<style scoped lang="scss">
.templates-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.template-card {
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

.template-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.template-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 26px;
}

.template-info {
  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

.actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 920px) {
  .template-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head-card,
  .actions {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
