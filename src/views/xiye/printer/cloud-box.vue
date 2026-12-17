<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>云打印盒</span>
        <h1>云打印盒绑定</h1>
        <p>适合没有 Windows 电脑的门店，手机、iPad 或安卓平板可通过云打印盒完成本地打印。</p>
      </div>
      <div class="actions">
        <el-button @click="mockAction('测试连接')">测试连接</el-button>
        <el-button type="danger" plain @click="mockAction('解绑云打印盒')">解绑</el-button>
      </div>
    </section>
    <section class="detail-grid">
      <div class="printer-card bind-card">
        <span>绑定码</span>
        <strong>{{ cloudBox.bindCode }}</strong>
        <DeviceStatusBadge :status="cloudBox.status" />
      </div>
      <div class="printer-card">
        <div class="simple-list">
          <article class="simple-row"><strong>盒子 SN</strong><span>{{ cloudBox.sn }}</span></article>
          <article class="simple-row"><strong>所属商户</strong><span>{{ cloudBox.merchantName }}</span></article>
          <article class="simple-row"><strong>所属门店</strong><span>{{ cloudBox.storeName }}</span></article>
          <article class="simple-row"><strong>网络状态</strong><DeviceStatusBadge :status="cloudBox.networkStatus" /></article>
          <article class="simple-row"><strong>最近心跳</strong><span>{{ cloudBox.heartbeat }}</span></article>
        </div>
      </div>
    </section>
    <section class="printer-card">
      <div class="section-title"><div><h2>绑定步骤</h2><p>Mock 指引，不会连接真实硬件。</p></div></div>
      <div class="steps">
        <article v-for="(item, index) in steps" :key="item"><b>{{ index + 1 }}</b><span>{{ item }}</span></article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';
import { cloudBox } from './mock';

const steps = ['云打印盒接通电源并连接网络', '将标签机或小票机连接到云打印盒', '在云打印盒屏幕或管理页输入绑定码', '回到西野序后台测试打印'];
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

.steps {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;

  article {
    display: grid;
    gap: 10px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 18px;
  }

  b {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    color: #175cd3;
    background: #eff8ff;
    border-radius: 12px;
  }
}

@media (max-width: 900px) {
  .detail-grid,
  .steps {
    grid-template-columns: 1fr;
  }
}
</style>
