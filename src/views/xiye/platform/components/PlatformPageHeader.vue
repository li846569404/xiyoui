<template>
  <section class="platform-header">
    <div class="header-copy">
      <span class="eyebrow">{{ eyebrow }}</span>
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
      <div v-if="$slots.meta" class="header-meta">
        <slot name="meta" />
      </div>
    </div>
    <div v-if="$slots.actions" class="header-actions">
      <slot name="actions" />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string;
  title: string;
  description: string;
}>();
</script>

<style scoped lang="scss">
.platform-header {
  display: flex;
  justify-content: space-between;
  gap: 22px;
  padding: 30px;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgb(255 255 255 / 96%), rgb(245 249 255 / 92%)),
    radial-gradient(circle at 92% 16%, rgb(27 117 255 / 16%), transparent 36%);
  border: 1px solid rgb(226 232 240 / 88%);
  border-radius: 32px;
  box-shadow: 0 22px 56px rgb(15 23 42 / 8%);
}

.header-copy {
  min-width: 0;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  color: #175cd3;
  font-size: 13px;
  font-weight: 700;
  background: #eff8ff;
  border: 1px solid #d1e9ff;
  border-radius: 999px;
}

h1 {
  margin: 14px 0 8px;
  color: #101828;
  font-size: 30px;
  line-height: 1.2;
}

p {
  max-width: 720px;
  margin: 0;
  color: #667085;
  line-height: 1.7;
}

.header-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-content: flex-start;
  justify-content: flex-end;
}

@media (max-width: 760px) {
  .platform-header {
    flex-direction: column;
    padding: 22px;
    border-radius: 26px;
  }

  h1 {
    font-size: 24px;
  }

  .header-actions {
    justify-content: stretch;

    :deep(.el-button) {
      flex: 1;
      margin-left: 0;
    }
  }
}
</style>
