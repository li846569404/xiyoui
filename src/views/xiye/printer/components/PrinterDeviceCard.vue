<template>
  <article class="printer-device-card" :class="statusClass(device.status)">
    <div class="card-head">
      <div>
        <strong>{{ device.name }}</strong>
        <span>{{ device.type }} · {{ device.connection }} · {{ device.storeName }}</span>
      </div>
      <DeviceStatusBadge :status="device.status" />
    </div>
    <div class="device-meta">
      <span>{{ device.protocol }}</span>
      <span>{{ device.paper }}</span>
      <span>{{ device.isDefault ? '默认设备' : '备用设备' }}</span>
    </div>
    <p>最近打印：{{ device.lastPrintAt }}</p>
    <div class="actions">
      <slot name="actions" />
    </div>
  </article>
</template>

<script setup lang="ts">
import type { PrinterDevice } from '../types';
import { statusClass } from '../utils';
import DeviceStatusBadge from './DeviceStatusBadge.vue';

defineProps<{
  device: PrinterDevice;
}>();
</script>

<style scoped lang="scss">
.printer-device-card {
  display: grid;
  gap: 14px;
  padding: 20px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 28px;
  box-shadow: 0 16px 38px rgb(15 23 42 / 7%);

  &.is-offline {
    background: linear-gradient(145deg, #fff 0%, #fff8f7 100%);
    border-color: #fecdca;
  }

  p {
    margin: 0;
    color: #667085;
  }
}

.card-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #667085;
  }
}

.device-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  span {
    padding: 10px;
    color: #344054;
    text-align: center;
    background: #f8fafc;
    border-radius: 14px;
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 640px) {
  .card-head,
  .device-meta {
    grid-template-columns: 1fr;
    flex-direction: column;
  }
}
</style>
