<template>
  <section class="platform-header">
    <div class="header-copy">
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
      <div v-if="$slots.meta" class="header-meta"><slot name="meta" /></div>
    </div>
    <div v-if="$slots.actions" class="header-actions"><slot name="actions" /></div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow?: string;
  title: string;
  description?: string;
}>();
</script>

<style scoped lang="scss">
.platform-header {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 52px;
  padding: 0 2px;
}

.header-copy {
  min-width: 0;
}

h1 {
  margin: 0;
  color: #1f2329;
  font-size: 20px;
  font-weight: 650;
  line-height: 28px;
}

p {
  max-width: 760px;
  margin: 3px 0 0;
  color: #69707a;
  font-size: 13px;
  line-height: 20px;
}

.header-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.header-actions {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

@media (max-width: 640px) {
  .platform-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>
