<template>
  <el-drawer v-model="visible" title="修改商品" size="420px" append-to-body>
    <el-form v-if="form" label-position="top">
      <el-form-item label="商品名称">
        <el-input v-model="form.name" />
      </el-form-item>
      <div class="form-grid">
        <el-form-item label="款号">
          <el-input v-model="form.styleNo" />
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="form.quantity" :min="1" controls-position="right" />
        </el-form-item>
        <el-form-item label="颜色">
          <el-input v-model="form.color" />
        </el-form-item>
        <el-form-item label="尺码">
          <el-input v-model="form.size" />
        </el-form-item>
        <el-form-item label="成本价">
          <el-input-number v-model="form.costPrice" :min="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="零售价">
          <el-input-number v-model="form.retailPrice" :min="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="吊牌价">
          <el-input-number v-model="form.tagPrice" :min="0" controls-position="right" />
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <el-button round @click="visible = false">取消</el-button>
      <el-button type="primary" round @click="save">保存修改</el-button>
    </template>
  </el-drawer>
</template>

<script setup name="ProductEditDrawer" lang="ts">
import type { AiInboundProduct } from '../types';

const props = defineProps<{
  product?: AiInboundProduct;
}>();

const visible = defineModel<boolean>({ required: true });

const emit = defineEmits<{
  save: [product: AiInboundProduct];
}>();

const form = ref<AiInboundProduct>();

watch(
  () => props.product,
  (product) => {
    form.value = product ? { ...product } : undefined;
  },
  { immediate: true }
);

const save = () => {
  if (!form.value) {
    return;
  }
  emit('save', { ...form.value, manualEdited: true });
  visible.value = false;
};
</script>

<style scoped lang="scss">
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 14px;
}

:deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 680px) {
  :deep(.el-drawer) {
    width: 100% !important;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
