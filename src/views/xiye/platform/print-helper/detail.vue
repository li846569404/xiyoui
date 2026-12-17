<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Device Detail" :title="`${record.merchantName} · ${record.storeName}`" description="查看商户门店打印助手、云打印盒、标签机和小票机状态。">
      <template #actions>
        <el-button @click="mockAction('测试打印')">测试打印 Mock</el-button>
        <el-button type="danger" plain @click="mockAction('解绑设备')">解绑设备 Mock</el-button>
      </template>
    </PlatformPageHeader>
    <section class="metric-grid">
      <PlatformMetricCard label="打印助手" :value="record.helperStatus" :tone="record.helperStatus === '在线' ? 'green' : 'rose'" />
      <PlatformMetricCard label="云打印盒" :value="record.cloudBoxStatus" :tone="record.cloudBoxStatus === '在线' ? 'blue' : 'rose'" />
      <PlatformMetricCard label="今日任务" :value="record.todayTasks" tone="orange" />
      <PlatformMetricCard label="失败任务" :value="record.todayFailed" :tone="record.todayFailed ? 'rose' : 'green'" />
    </section>
    <section class="content-card">
      <div class="card-title"><div><h2>设备状态</h2><p>{{ record.version }} · 最近心跳 {{ record.heartbeat }}</p></div></div>
      <div class="status-grid">
        <article><span>标签打印机</span><PlatformStatusTag :status="record.labelPrinterStatus" /></article>
        <article><span>小票打印机</span><PlatformStatusTag :status="record.receiptPrinterStatus" /></article>
        <article><span>打印助手</span><PlatformStatusTag :status="record.helperStatus" /></article>
        <article><span>云打印盒</span><PlatformStatusTag :status="record.cloudBoxStatus" /></article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlatformMetricCard from '../components/PlatformMetricCard.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { platformPrintRecords } from '@/views/xiye/printer/mock';

const route = useRoute();
const record = computed(() => platformPrintRecords.find((item) => item.id === route.params.deviceId) || platformPrintRecords[0]).value;
const mockAction = (name: string) => ElMessage.success(`${name} 已触发`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}
.status-grid article {
  display: grid;
  gap: 10px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 18px;
}
.status-grid span {
  color: #667085;
}
</style>
