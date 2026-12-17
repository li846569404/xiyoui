<template>
  <article class="metric-card" :class="tone">
    <div class="metric-top">
      <span>{{ label }}</span>
      <small v-if="badge">{{ badge }}</small>
    </div>
    <strong>{{ value }}</strong>
    <p v-if="desc">{{ desc }}</p>
  </article>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  label: string;
  value: string | number;
  desc?: string;
  badge?: string;
  tone?: 'blue' | 'green' | 'orange' | 'purple' | 'rose';
}>(), {
  tone: 'blue'
});
</script>

<style scoped lang="scss">
.metric-card {
  display: grid;
  gap: 10px;
  min-height: 138px;
  padding: 20px;
  overflow: hidden;
  background:
    linear-gradient(145deg, #fff 0%, #f7fbff 100%);
  border: 1px solid rgb(226 232 240 / 86%);
  border-radius: 26px;
  box-shadow: 0 16px 38px rgb(15 23 42 / 7%);

  span {
    color: #667085;
    font-weight: 600;
  }

  strong {
    color: #101828;
    font-size: 28px;
    line-height: 1.1;
  }

  p {
    margin: 0;
    color: #667085;
    font-size: 13px;
  }
}

.metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  small {
    padding: 4px 8px;
    color: #175cd3;
    font-size: 12px;
    background: #eff8ff;
    border-radius: 999px;
  }
}

.green {
  background: linear-gradient(145deg, #fff 0%, #f4fdf8 100%);

  .metric-top small {
    color: #027a48;
    background: #ecfdf3;
  }
}

.orange {
  background: linear-gradient(145deg, #fff 0%, #fff8ed 100%);

  .metric-top small {
    color: #b54708;
    background: #fff6e8;
  }
}

.purple {
  background: linear-gradient(145deg, #fff 0%, #f8f5ff 100%);

  .metric-top small {
    color: #6941c6;
    background: #f4ebff;
  }
}

.rose {
  background: linear-gradient(145deg, #fff 0%, #fff5f6 100%);

  .metric-top small {
    color: #c01048;
    background: #fff1f3;
  }
}

@media (max-width: 640px) {
  .metric-card {
    min-height: auto;
  }
}
</style>
