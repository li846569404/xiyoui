<template>
  <span class="diff-badge" :class="differenceClass(type)">{{ type }} {{ diffText }}</span>
</template>

<script setup lang="ts">
import type { DifferenceType } from '../types';
import { differenceClass } from '../utils';

const props = defineProps<{
  type: DifferenceType;
  qty: number;
}>();

const diffText = computed(() => {
  if (props.type === '未盘' || props.type === '无差异') return '';
  return props.qty > 0 ? `+${props.qty}` : `${props.qty}`;
});
</script>

<style scoped lang="scss">
.diff-badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 999px;

  &.surplus {
    color: #027a48;
    background: #ecfdf3;
  }

  &.loss {
    color: #b42318;
    background: #fff1f0;
  }

  &.normal {
    color: #344054;
    background: #f2f4f7;
  }

  &.pending {
    color: #b54708;
    background: #fffaeb;
  }
}
</style>
