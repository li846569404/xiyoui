<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>{{ device.type }}详情</span>
        <h1>{{ device.name }}</h1>
        <p>{{ device.storeName }} · {{ device.connection }} · {{ device.protocol }} · {{ device.paper }}</p>
      </div>
      <div class="actions">
        <el-button @click="router.push(`/xiye/printer/test?deviceId=${device.id}`)">测试打印</el-button>
        <el-button type="primary" @click="mockAction('编辑设备')">编辑 Mock</el-button>
      </div>
    </section>
    <section class="metric-grid">
      <article class="metric-card"><span>在线状态</span><strong>{{ device.status }}</strong><DeviceStatusBadge :status="device.status" /></article>
      <article class="metric-card"><span>默认设备</span><strong>{{ device.isDefault ? '是' : '否' }}</strong></article>
      <article class="metric-card"><span>最近打印</span><strong>{{ device.lastPrintAt }}</strong></article>
    </section>
    <section class="printer-card">
      <div class="section-title"><div><h2>设备参数</h2><p>当前仅展示 Mock 配置。</p></div></div>
      <div class="simple-list">
        <article class="simple-row"><strong>连接方式</strong><span>{{ device.connection }}</span></article>
        <article class="simple-row"><strong>IP / 端口</strong><span>{{ device.ip || '-' }} / {{ device.port || '-' }}</span></article>
        <article class="simple-row"><strong>备注</strong><span>{{ device.remark || '无' }}</span></article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';
import { printerDevices } from './mock';

const route = useRoute();
const router = useRouter();
const device = computed(() => printerDevices.find((item) => item.id === route.params.deviceId) || printerDevices[0]).value;
const mockAction = (name: string) => ElMessage.success(`${name} 已触发`);
</script>

<style scoped lang="scss">
@use './shared.scss';
</style>
