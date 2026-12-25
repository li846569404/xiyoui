<template>
  <header class="xiye-page-header">
    <div class="xiye-page-heading">
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
      <div v-if="$slots.meta" class="xiye-page-meta"><slot name="meta" /></div>
    </div>
    <div v-if="$slots.actions" class="xiye-page-actions"><slot name="actions" /></div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
}>();
</script>
