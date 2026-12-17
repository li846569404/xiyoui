<template>
  <article class="quota-card">
    <div class="quota-head">
      <span>{{ title }}</span>
      <strong>{{ used }} / {{ totalText }}</strong>
    </div>
    <el-progress :percentage="percentage" :stroke-width="10" :show-text="false" />
    <small>{{ description }}</small>
  </article>
</template>

<script setup lang="ts">
import { percent } from '../utils';

const props = defineProps<{
  title: string;
  used: number;
  total: number;
  description: string;
}>();

const percentage = computed(() => percent(props.used, props.total));
const totalText = computed(() => props.total.toLocaleString('zh-CN'));
</script>

<style scoped lang="scss">
.quota-card {
  display: grid;
  gap: 12px;
  padding: 20px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 24px;
  box-shadow: 0 14px 36px rgb(16 24 40 / 6%);

  small {
    color: #667085;
  }
}

.quota-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #667085;

  strong {
    color: #101828;
  }
}
</style>
