<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>电脑打印助手</span>
        <h1>打印助手绑定</h1>
        <p>下载安装“西野序打印助手”，输入绑定码后即可接收云端打印任务。</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="mockAction('下载 Windows 打印助手')">下载 Windows 打印助手</el-button>
        <el-button @click="mockAction('重新生成绑定码')">重新生成绑定码</el-button>
      </div>
    </section>

    <section class="detail-grid">
      <div class="printer-card bind-card">
        <span>当前绑定码</span>
        <strong>{{ helperBinding.bindCode }}</strong>
        <DeviceStatusBadge :status="helperBinding.status" />
      </div>
      <div class="printer-card">
        <div class="simple-list">
          <article class="simple-row"><strong>绑定门店</strong><span>{{ helperBinding.storeName }}</span></article>
          <article class="simple-row"><strong>设备名称</strong><span>{{ helperBinding.deviceName }}</span></article>
          <article class="simple-row"><strong>最近心跳</strong><span>{{ helperBinding.heartbeat }}</span></article>
          <article class="simple-row"><strong>版本号</strong><span>{{ helperBinding.version }}</span></article>
        </div>
        <div class="actions footer-actions">
          <el-button type="danger" plain @click="mockAction('解绑打印助手')">解绑</el-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';
import { helperBinding } from './mock';

const mockAction = (name: string) => ElMessage.success(`${name} Mock 已触发`);
</script>

<style scoped lang="scss">
@use './shared.scss';

.detail-grid {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 20px;
}

.bind-card {
  align-content: center;
  min-height: 260px;

  span {
    color: #667085;
  }

  strong {
    color: #101828;
    font-size: 42px;
  }
}

.footer-actions {
  margin-top: 18px;
}

@media (max-width: 900px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
