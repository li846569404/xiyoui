<template>
  <section class="trend-card">
    <div class="trend-head"><h3>{{ title }}</h3><span>{{ subtitle }}</span></div>
    <div class="bars"><i v-for="(item, index) in values" :key="index" :style="{ height: `${item}%` }"></i></div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle: string; values: number[] }>();
</script>

<style scoped lang="scss">
.trend-card {
  padding: 12px 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}
.trend-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  h3 { margin: 0; color: #24292f; font-size: 16px; }
  span { color: #69707a; font-size: 13px; }
}
.bars {
  height: 160px;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 8px;
  align-items: end;
  padding: 10px 0 0;
  border-bottom: 1px solid #e8eaed;
  i { min-height: 4px; background: #db492e; border-radius: 2px 2px 0 0; }
}
</style>
