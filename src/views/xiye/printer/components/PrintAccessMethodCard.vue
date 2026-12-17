<template>
  <article class="access-card">
    <div class="access-mark">{{ method.title.slice(0, 1) }}</div>
    <div>
      <strong>{{ method.title }}</strong>
      <span>{{ method.status }}</span>
    </div>
    <p>{{ method.scenario }}</p>
    <p>{{ method.description }}</p>
  </article>
</template>

<script setup lang="ts">
import type { AccessMethod } from '../types';

defineProps<{
  method: AccessMethod;
}>();
</script>

<style scoped lang="scss">
.access-card {
  display: grid;
  gap: 12px;
  padding: 20px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 28px;
  box-shadow: 0 16px 38px rgb(15 23 42 / 7%);
}

.access-mark {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  color: #175cd3;
  font-weight: 800;
  background: #eff8ff;
  border-radius: 16px;
}

strong,
span {
  display: block;
}

span {
  margin-top: 5px;
  color: #175cd3;
}

p {
  margin: 0;
  color: #667085;
  line-height: 1.7;
}
</style>
