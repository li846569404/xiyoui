<template>
  <div class="preview-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">标签预览</span>
        <h1>批量标签预览</h1>
        <p>按当前模板展示多张标签效果，二维码和条码均为 Mock 占位。</p>
      </div>
      <el-button round icon="Back" @click="router.push('/xiye/label')">返回</el-button>
    </section>

    <section class="preview-grid">
      <LabelPreview v-for="sku in printableSkus.slice(0, 6)" :key="sku.id" :template="template" :sku="sku" />
    </section>
  </div>
</template>

<script setup name="XiyeLabelPreview" lang="ts">
import LabelPreview from './components/LabelPreview.vue';
import { labelTemplates, printableSkus } from './mock';

const router = useRouter();
const template = labelTemplates[1];
</script>

<style scoped lang="scss">
.preview-page {
  display: grid;
  gap: 18px;
}

.page-head-card {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);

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

.preview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 1080px) {
  .preview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .page-head-card {
    align-items: stretch;
    flex-direction: column;
  }

  .preview-grid {
    grid-template-columns: 1fr;
  }
}
</style>
