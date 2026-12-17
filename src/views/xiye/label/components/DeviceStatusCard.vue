<template>
  <article class="device-card">
    <div class="device-head">
      <div>
        <strong>{{ device.name }}</strong>
        <span>{{ device.type }} · 绑定门店：{{ device.storeName }}</span>
      </div>
      <el-tag :type="device.status === '在线' ? 'success' : 'danger'" effect="light">{{ device.status }}</el-tag>
    </div>
    <div class="heartbeat">最近心跳：{{ device.lastHeartbeat }}</div>
  </article>
</template>

<script setup name="DeviceStatusCard" lang="ts">
import type { PrintDevice } from '../types';

defineProps<{
  device: PrintDevice;
}>();
</script>

<style scoped lang="scss">
.device-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.device-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

.heartbeat {
  padding: 12px;
  border-radius: 16px;
  background: #f8fafc;
  color: #64748b;
}
</style>
