<template>
  <div class="device-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">打印设备状态</span>
        <h1>打印助手与设备</h1>
        <p>当前为 Mock 状态，不连接本地端口、USB、蓝牙或云打印盒。</p>
      </div>
      <div class="actions">
        <el-button round icon="Download" @click="mockAction('已模拟下载打印助手')">下载打印助手</el-button>
        <el-button type="primary" round icon="Connection" @click="mockAction('已模拟绑定设备')">绑定设备</el-button>
      </div>
    </section>

    <section class="device-grid">
      <DeviceStatusCard v-for="device in printDevices" :key="device.id" :device="device" />
    </section>

    <section class="test-card">
      <h2>测试打印</h2>
      <div class="actions">
        <el-button round icon="Printer" @click="mockAction('已模拟测试打印标签')">测试打印标签</el-button>
        <el-button round icon="Tickets" @click="mockAction('已模拟测试打印小票')">测试打印小票</el-button>
      </div>
    </section>
  </div>
</template>

<script setup name="XiyeLabelDevice" lang="ts">
import { ElMessage } from 'element-plus';
import DeviceStatusCard from './components/DeviceStatusCard.vue';
import { printDevices } from './mock';

const mockAction = (message: string) => ElMessage.success(message);
</script>

<style scoped lang="scss">
.device-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.test-card {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.page-head-card {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 30px;

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    color: #0f172a;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.device-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.test-card {
  display: grid;
  gap: 14px;
  padding: 20px;
  border-radius: 28px;

  h2 {
    margin: 0;
    color: #0f172a;
  }
}

@media (max-width: 1080px) {
  .device-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head-card,
  .actions {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
