<template>
  <el-select
    :model-value="modelValue"
    :placeholder="placeholder || '选择标签'"
    multiple
    filterable
    collapse-tags
    collapse-tags-tooltip
    clearable
    :disabled="disabled"
    style="width: 100%"
    @update:model-value="(value) => emit('update:modelValue', value)"
  >
    <el-option-group v-for="dimension in dimensions" :key="dimension.dimensionId" :label="dimension.name">
      <el-option
        v-for="term in activeTerms(dimension)"
        :key="term.code"
        :label="term.label"
        :value="term.code"
      >
        <span>{{ term.label }}</span>
        <span v-if="term.parentCode" class="tag-parent">· {{ parentLabel(dimension, term.parentCode) }}</span>
      </el-option>
    </el-option-group>
  </el-select>
</template>

<script setup lang="ts">
import type { MaterialDimension, MaterialTerm } from '@/api/xiye/platform/material/types';

const props = withDefaults(
  defineProps<{
    modelValue: string[];
    dimensions: MaterialDimension[];
    placeholder?: string;
    disabled?: boolean;
    includeDisabled?: boolean;
  }>(),
  { includeDisabled: false }
);

const emit = defineEmits<{ (e: 'update:modelValue', value: string[]): void }>();

function activeTerms(dimension: MaterialDimension): MaterialTerm[] {
  return (dimension.terms || []).filter((term) => props.includeDisabled || term.status === '0');
}

function parentLabel(dimension: MaterialDimension, code?: string | null): string {
  if (!code) return '';
  return dimension.terms.find((term) => term.code === code)?.label || code;
}
</script>

<style scoped>
.tag-parent {
  margin-left: 4px;
  color: #9aa0a6;
  font-size: 12px;
}
</style>
