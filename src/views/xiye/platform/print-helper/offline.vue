<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Offline Alert" title="离线设备提醒" description="聚合打印助手离线、标签机离线和失败任务较多的门店。" />
    <section class="device-grid">
      <article v-for="item in offlineRecords" :key="item.id" class="alert-card">
        <div>
          <strong>{{ item.merchantName }} · {{ item.storeName }}</strong>
          <span>最近心跳：{{ item.heartbeat }} · 今日失败 {{ item.todayFailed }}</span>
        </div>
        <div class="status-line">
          <PlatformStatusTag :status="item.helperStatus" />
          <PlatformStatusTag :status="item.labelPrinterStatus" />
          <PlatformStatusTag :status="item.receiptPrinterStatus" />
        </div>
        <div class="actions">
          <el-button @click="mockAction('通知商户')">通知商户 Mock</el-button>
          <el-button type="primary" plain @click="mockAction('远程提示更新')">提示更新 Mock</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { platformPrintRecords } from '@/views/xiye/printer/mock';

const offlineRecords = platformPrintRecords.filter((item) => item.helperStatus === '离线' || item.labelPrinterStatus === '离线' || item.receiptPrinterStatus === '离线' || item.todayFailed > 0);
const mockAction = (name: string) => ElMessage.success(`${name} 已触发`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 18px;
}
.alert-card {
  display: grid;
  gap: 14px;
  padding: 20px;
  background: #fff8f7;
  border: 1px solid #fecdca;
  border-radius: 28px;
}
.alert-card span {
  display: block;
  margin-top: 6px;
  color: #667085;
}
.status-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
