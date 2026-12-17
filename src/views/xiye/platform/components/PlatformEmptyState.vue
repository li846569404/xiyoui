<template>
  <div class="platform-empty">
    <div class="empty-icon">{{ icon }}</div>
    <strong>{{ title }}</strong>
    <p>{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    icon?: string;
  }>(),
  {
    title: '暂无数据',
    description: '当前筛选条件下没有匹配记录。',
    icon: '—'
  }
);
</script>

<style scoped lang="scss">
.platform-empty {
  display: grid;
  place-items: center;
  gap: 8px;
  min-height: 190px;
  padding: 28px;
  color: #667085;
  text-align: center;
  background: #f8fafc;
  border: 1px dashed #d0d5dd;
  border-radius: 24px;

  strong {
    color: #101828;
    font-size: 16px;
  }

  p {
    margin: 0;
  }
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  color: #175cd3;
  background: #eff8ff;
  border-radius: 16px;
}
</style>
