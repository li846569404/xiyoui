<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>打印机列表</span>
        <h1>门店打印设备</h1>
        <p>管理标签打印机和小票打印机，支持默认设备、测试打印和编辑删除 Mock。</p>
      </div>
      <el-button type="primary" @click="router.push('/xiye/printer/add')">新增打印设备</el-button>
    </section>
    <section class="printer-filter">
      <el-input v-model="query.keyword" clearable placeholder="设备名称" />
      <el-select v-model="query.type" clearable placeholder="设备类型">
        <el-option label="标签打印机" value="标签打印机" />
        <el-option label="小票打印机" value="小票打印机" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="在线状态">
        <el-option label="在线" value="在线" />
        <el-option label="离线" value="离线" />
      </el-select>
    </section>
    <section class="device-grid">
      <PrinterDeviceCard v-for="item in filteredDevices" :key="item.id" :device="item">
        <template #actions>
          <el-button @click="mockAction('设为默认')">设为默认</el-button>
          <el-button @click="router.push(`/xiye/printer/test?deviceId=${item.id}`)">测试打印</el-button>
          <el-button @click="router.push(`/xiye/printer/detail/${item.id}`)">详情</el-button>
          <el-button type="danger" plain @click="mockAction('删除设备')">删除</el-button>
        </template>
      </PrinterDeviceCard>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PrinterDeviceCard from './components/PrinterDeviceCard.vue';
import { printerDevices } from './mock';
import type { PrinterDeviceType, PrinterStatus } from './types';

const router = useRouter();
const query = reactive({ keyword: '', type: '' as PrinterDeviceType | '', status: '' as PrinterStatus | '' });
const filteredDevices = computed(() => printerDevices.filter((item) => (!query.keyword || item.name.includes(query.keyword)) && (!query.type || item.type === query.type) && (!query.status || item.status === query.status)));
const mockAction = (name: string) => ElMessage.success(`${name} Mock 已触发`);
</script>

<style scoped lang="scss">
@use './shared.scss';
</style>
