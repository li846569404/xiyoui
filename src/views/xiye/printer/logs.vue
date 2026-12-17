<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>打印日志</span>
        <h1>门店打印任务记录</h1>
        <p>查看标签和小票打印任务、状态、失败原因和重新打印入口。</p>
      </div>
    </section>
    <section class="printer-card">
      <div class="simple-list">
        <article v-for="item in printLogs" :key="item.id" class="simple-row">
          <div>
            <strong>{{ item.taskNo }} · {{ item.type }}</strong>
            <span>{{ item.deviceName }} · 数量 {{ item.quantity }} · {{ item.operator }} · {{ item.startedAt }}</span>
            <span v-if="item.failReason">失败原因：{{ item.failReason }}</span>
          </div>
          <div class="actions">
            <DeviceStatusBadge :status="item.status" />
            <el-button @click="mockAction('查看详情')">详情</el-button>
            <el-button type="primary" plain @click="mockAction('重新打印')">重新打印 Mock</el-button>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';
import { printLogs } from './mock';

const mockAction = (name: string) => ElMessage.success(`${name} Mock 已触发`);
</script>

<style scoped lang="scss">
@use './shared.scss';
</style>
