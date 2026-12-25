<template>
  <div class="platform-empty">
    <strong>{{ title }}</strong>
    <p>{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title?: string; description?: string; icon?: string }>(), {
  title: '暂无数据',
  description: '当前筛选条件下没有匹配记录。',
  icon: '—'
});
</script>

<style scoped lang="scss">
.platform-empty {
  display: grid;
  place-items: center;
  gap: 6px;
  min-height: 140px;
  padding: 20px;
  color: #69707a;
  text-align: center;
  background: #fff;

  strong {
    color: #475467;
    font-size: 14px;
  }

  p {
    margin: 0;
    font-size: 13px;
  }
}
</style>
