<template>
  <div class="template-form">
    <section class="form-panel">
      <el-form label-position="top">
        <el-form-item label="模板名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <div class="form-grid">
          <el-form-item label="标签宽度 mm">
            <el-input-number v-model="form.width" :min="20" :max="100" controls-position="right" />
          </el-form-item>
          <el-form-item label="标签高度 mm">
            <el-input-number v-model="form.height" :min="15" :max="80" controls-position="right" />
          </el-form-item>
          <el-form-item label="字体大小">
            <el-input-number v-model="form.fontSize" :min="8" :max="18" controls-position="right" />
          </el-form-item>
          <el-form-item label="条码高度">
            <el-input-number v-model="form.barcodeHeight" :min="12" :max="46" controls-position="right" />
          </el-form-item>
        </div>
        <div class="switch-grid">
          <el-switch v-model="form.showStoreName" active-text="店铺名" />
          <el-switch v-model="form.showGoodsName" active-text="商品名" />
          <el-switch v-model="form.showStyleNo" active-text="款号" />
          <el-switch v-model="form.showColorSize" active-text="颜色尺码" />
          <el-switch v-model="form.showRetailPrice" active-text="零售价" />
          <el-switch v-model="form.showTagPrice" active-text="吊牌价" />
          <el-switch v-model="form.showBarcode" active-text="条形码" />
        </div>
      </el-form>
    </section>

    <section class="preview-panel">
      <LabelPreview :template="form" :sku="sku" />
    </section>
  </div>
</template>

<script setup name="TemplateForm" lang="ts">
import LabelPreview from './LabelPreview.vue';
import type { LabelTemplate, PrintableSku } from '../types';

const props = defineProps<{
  template: LabelTemplate;
  sku: PrintableSku;
}>();

const form = defineModel<LabelTemplate>({ required: true });

watch(
  () => props.template,
  (value) => {
    form.value = { ...value };
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.template-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 16px;
}

.form-panel,
.preview-panel {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 24px;
  background: #fff;
}

.form-grid,
.switch-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.switch-grid {
  padding: 14px;
  border-radius: 18px;
  background: #f8fafc;
}

:deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 920px) {
  .template-form {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .form-grid,
  .switch-grid {
    grid-template-columns: 1fr;
  }
}
</style>
