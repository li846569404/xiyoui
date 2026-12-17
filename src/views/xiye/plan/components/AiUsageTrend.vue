<template>
  <div class="trend-card">
    <div class="trend-head">
      <h3>额度使用趋势</h3>
      <span>近 12 次 Mock 识别</span>
    </div>
    <div class="bars">
      <span v-for="(value, index) in values" :key="index" :style="{ height: `${value}%` }"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  values: number[];
}>();
</script>

<style scoped lang="scss">
.trend-card {
  padding: 22px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 26px;
  box-shadow: 0 16px 42px rgb(16 24 40 / 7%);
}

.trend-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;

  h3 {
    margin: 0;
    color: #101828;
  }

  span {
    color: #667085;
  }
}

.bars {
  height: 180px;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 10px;
  align-items: end;
  padding: 14px;
  background: #f8fafc;
  border-radius: 20px;

  span {
    min-height: 18px;
    background: linear-gradient(180deg, #8ec5ff, #1570ef);
    border-radius: 999px 999px 6px 6px;
  }
}
</style>
