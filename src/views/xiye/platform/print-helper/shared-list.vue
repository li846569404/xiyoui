<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Print Ops" :title="title" :description="subtitle">
      <template #actions>
        <el-button type="primary" @click="mockAction('测试打印')">测试打印 Mock</el-button>
      </template>
    </PlatformPageHeader>
    <section class="table-card desktop-table">
      <el-table :data="platformPrintRecords" class="clean-table" row-key="id">
        <el-table-column label="商户 / 门店" min-width="240">
          <template #default="{ row }"><div class="entity-cell"><strong>{{ row.merchantName }}</strong><span>{{ row.storeName }}</span></div></template>
        </el-table-column>
        <el-table-column label="打印助手" width="120"><template #default="{ row }"><PlatformStatusTag :status="row.helperStatus" /></template></el-table-column>
        <el-table-column label="云打印盒" width="120"><template #default="{ row }"><PlatformStatusTag :status="row.cloudBoxStatus" /></template></el-table-column>
        <el-table-column label="标签机" width="120"><template #default="{ row }"><PlatformStatusTag :status="row.labelPrinterStatus" /></template></el-table-column>
        <el-table-column label="小票机" width="120"><template #default="{ row }"><PlatformStatusTag :status="row.receiptPrinterStatus" /></template></el-table-column>
        <el-table-column label="版本" width="110" prop="version" />
        <el-table-column label="最近心跳" min-width="150" prop="heartbeat" />
        <el-table-column label="今日任务" width="100" prop="todayTasks" />
        <el-table-column label="失败" width="80" prop="todayFailed" />
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <PlatformActionMenu primary-text="详情" :items="actions" @primary="router.push(`/xiye-platform/print-helper/detail/${row.id}`)" @command="mockAction" />
          </template>
        </el-table-column>
      </el-table>
    </section>
    <section class="mobile-card-list">
      <article v-for="item in platformPrintRecords" :key="item.id" class="support-card">
        <div><strong>{{ item.merchantName }} · {{ item.storeName }}</strong><span>{{ item.version }} · {{ item.heartbeat }}</span></div>
        <div class="status-line"><PlatformStatusTag :status="item.helperStatus" /><PlatformStatusTag :status="item.cloudBoxStatus" /><PlatformStatusTag :status="item.labelPrinterStatus" /></div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlatformActionMenu from '../components/PlatformActionMenu.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { platformPrintRecords } from '@/views/xiye/printer/mock';

defineProps<{ title: string; subtitle: string; mode: 'helper' | 'device' | 'cloud' }>();
const router = useRouter();
const actions = [
  { label: '远程提示更新 Mock', command: '远程提示更新' },
  { label: '解绑设备 Mock', command: '解绑设备' },
  { label: '查看日志', command: '查看日志' }
];
const mockAction = (name: string) => ElMessage.success(`${name} Mock 已触发`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.support-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 24px;
}
.support-card span {
  display: block;
  margin-top: 5px;
  color: #667085;
}
.status-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
