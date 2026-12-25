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
  grid-template-columns: 1fr auto;
  gap: 3px 8px;
  align-items: center;
  min-height: 72px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;

  strong {
    grid-row: 1 / 3;
    grid-column: 2;
    color: #24292f;
    font-size: 22px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  p,
  span {
    color: #69707a;
    font-size: 12px;
  }

  p {
    margin: 0;
  }
}

.metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  small {
    color: #475467;
    font-size: 12px;
  }
}

.green strong { color: #087443; }
.orange strong { color: #b54708; }
.purple strong { color: #6941c6; }
.rose strong { color: #c4320a; }
.blue strong { color: #175cd3; }

@media (max-width: 640px) {
  .metric-card {
    min-height: 64px;
  }
}
</style>
