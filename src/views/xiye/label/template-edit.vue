<template>
  <div class="template-edit-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">{{ isAdd ? '新增模板' : '编辑模板' }}</span>
        <h1>{{ form.name }}</h1>
        <p>调整尺寸、显示内容、字体大小和条码高度，右侧实时预览。</p>
      </div>
      <el-button round icon="Back" @click="router.push('/xiye/label/templates')">返回模板</el-button>
    </section>

    <section class="edit-card">
      <div class="quick-size">
        <el-button v-for="item in sizes" :key="item.label" round @click="applySize(item.width, item.height)">{{ item.label }}</el-button>
      </div>
      <TemplateForm v-model="form" :template="form" :sku="printableSkus[0]" />
      <div class="footer-actions">
        <el-button round @click="router.push('/xiye/label/templates')">取消</el-button>
        <el-button class="primary-action" type="primary" round @click="save">保存模板</el-button>
      </div>
    </section>
  </div>
</template>

<script setup name="XiyeLabelTemplateEdit" lang="ts">
import { ElMessage } from 'element-plus';
import TemplateForm from './components/TemplateForm.vue';
import { labelTemplates, printableSkus } from './mock';
import type { LabelTemplate } from './types';

const route = useRoute();
const router = useRouter();
const isAdd = computed(() => !route.params.templateId);
const source = labelTemplates.find((item) => item.id === route.params.templateId) || labelTemplates[1];
const form = ref<LabelTemplate>({ ...source, id: source.id || 'tpl-new', name: isAdd.value ? '新建标签模板' : source.name });
const sizes = [
  { label: '30mm × 20mm', width: 30, height: 20 },
  { label: '40mm × 30mm', width: 40, height: 30 },
  { label: '50mm × 30mm', width: 50, height: 30 },
  { label: '60mm × 40mm', width: 60, height: 40 }
];

const applySize = (width: number, height: number) => {
  form.value = { ...form.value, width, height };
};

const save = () => {
  ElMessage.success('已模拟保存标签模板');
  router.push('/xiye/label/templates');
};
</script>

<style scoped lang="scss">
.template-edit-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.edit-card {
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

.edit-card {
  display: grid;
  gap: 16px;
  padding: 20px;
  border-radius: 28px;
}

.quick-size,
.footer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.footer-actions {
  justify-content: flex-end;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}
</style>
