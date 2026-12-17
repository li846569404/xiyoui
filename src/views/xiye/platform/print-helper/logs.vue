<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Print Logs" title="打印日志列表" description="查看所有商户标签和小票打印任务，支持查看详情和重新打印 Mock。" />
    <section class="table-card desktop-table">
      <el-table :data="printLogs" class="clean-table" row-key="id">
        <el-table-column label="任务号" min-width="190" prop="taskNo" />
        <el-table-column label="类型" width="90" prop="type" />
        <el-table-column label="设备" min-width="190" prop="deviceName" />
        <el-table-column label="数量" width="80" prop="quantity" />
        <el-table-column label="状态" width="120"><template #default="{ row }"><PlatformStatusTag :status="row.status" /></template></el-table-column>
        <el-table-column label="发起人" width="100" prop="operator" />
        <el-table-column label="发起时间" width="170" prop="startedAt" />
        <el-table-column label="完成时间" width="170" prop="finishedAt" />
        <el-table-column label="失败原因" min-width="150" prop="failReason" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default>
            <el-button link type="primary" @click="mockAction('查看详情')">详情</el-button>
            <el-button link type="primary" @click="mockAction('重新打印')">重新打印</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { printLogs } from '@/views/xiye/printer/mock';
const mockAction = (name: string) => ElMessage.success(`${name} Mock 已触发`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
</style>
