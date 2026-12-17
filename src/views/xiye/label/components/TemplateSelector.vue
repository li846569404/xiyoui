<template>
  <div class="template-grid">
    <article v-for="template in templates" :key="template.id" :class="{ active: modelValue === template.id }" @click="$emit('update:modelValue', template.id)">
      <strong>{{ template.name }}</strong>
      <span>{{ formatTemplateSize(template) }}</span>
    </article>
  </div>
</template>

<script setup name="TemplateSelector" lang="ts">
import type { LabelTemplate } from '../types';
import { formatTemplateSize } from '../utils';

defineProps<{
  templates: LabelTemplate[];
  modelValue: string;
}>();

defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<style scoped lang="scss">
.template-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

article {
  cursor: pointer;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: #fff;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

article.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

@media (max-width: 680px) {
  .template-grid {
    grid-template-columns: 1fr;
  }
}
</style>
