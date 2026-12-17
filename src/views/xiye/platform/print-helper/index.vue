<template>
  <div class="platform-page print-helper-page">
    <PlatformPageHeader eyebrow="Print Ops" title="打印设备总览" description="集中查看所有商户打印助手、云打印盒、标签打印机、小票打印机状态和异常门店。">
      <template #actions>
        <el-button @click="router.push('/xiye-platform/print-helper/offline')">离线提醒</el-button>
        <el-button type="primary" @click="router.push('/xiye-platform/print-helper/devices')">设备列表</el-button>
      </template>
    </PlatformPageHeader>

    <section class="metric-grid">
      <PlatformMetricCard label="在线打印助手" :value="onlineHelpers" desc="本地助手在线数量" tone="green" />
      <PlatformMetricCard label="离线打印助手" :value="offlineHelpers" desc="需客服跟进" tone="rose" />
      <PlatformMetricCard label="在线云打印盒" :value="onlineBoxes" desc="移动门店接入" tone="blue" />
      <PlatformMetricCard label="今日打印任务" :value="todayTasks" desc="标签与小票合计" tone="orange" />
      <PlatformMetricCard label="今日打印失败" :value="todayFailed" desc="失败任务数" tone="rose" />
    </section>

    <section class="panel-grid">
      <div class="content-card">
        <div class="card-title"><div><h2>异常门店列表</h2><p>离线或失败任务较多的门店。</p></div></div>
        <article v-for="item in abnormalStores" :key="item.id" class="ops-row">
          <div><strong>{{ item.merchantName }} · {{ item.storeName }}</strong><span>失败 {{ item.todayFailed }} 次 · 心跳 {{ item.heartbeat }}</span></div>
          <PlatformStatusTag status="异常" />
        </article>
      </div>
      <div class="content-card">
        <div class="card-title"><div><h2>版本分布 Mock</h2><p>打印助手版本覆盖情况。</p></div><el-button link type="primary" @click="router.push('/xiye-platform/print-helper/versions')">版本管理</el-button></div>
        <article v-for="item in helperVersions" :key="item.version" class="ops-row">
          <div><strong>{{ item.version }}</strong><span>{{ item.note }}</span></div>
          <span>{{ item.count }} 台</span>
        </article>
      </div>
    </section>

    <section class="device-grid">
      <article v-for="item in platformPrintRecords" :key="item.id" class="device-card" :class="{ offline: item.helperStatus === '离线' || item.labelPrinterStatus === '离线' }">
        <div class="device-head">
          <div><strong>{{ item.merchantName }} · {{ item.storeName }}</strong><span>{{ item.version }} · 最近心跳 {{ item.heartbeat }}</span></div>
          <PlatformStatusTag :status="item.helperStatus" />
        </div>
        <div class="device-status-grid">
          <div><span>云打印盒</span><PlatformStatusTag :status="item.cloudBoxStatus" /></div>
          <div><span>标签打印机</span><PlatformStatusTag :status="item.labelPrinterStatus" /></div>
          <div><span>小票打印机</span><PlatformStatusTag :status="item.receiptPrinterStatus" /></div>
        </div>
        <div class="actions">
          <el-button @click="router.push(`/xiye-platform/print-helper/detail/${item.id}`)">详情</el-button>
          <el-button @click="router.push('/xiye-platform/print-helper/logs')">日志</el-button>
          <el-button type="primary" plain @click="mockAction('远程提示更新')">远程提示更新 Mock</el-button>
          <el-button type="danger" plain @click="mockAction('解绑设备')">解绑 Mock</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyePlatformPrintHelper" lang="ts">
import { ElMessage } from 'element-plus';
import PlatformMetricCard from '../components/PlatformMetricCard.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { helperVersions, platformPrintRecords } from '@/views/xiye/printer/mock';

const router = useRouter();
const onlineHelpers = computed(() => platformPrintRecords.filter((item) => item.helperStatus === '在线').length);
const offlineHelpers = computed(() => platformPrintRecords.filter((item) => item.helperStatus === '离线').length);
const onlineBoxes = computed(() => platformPrintRecords.filter((item) => item.cloudBoxStatus === '在线').length);
const todayTasks = computed(() => platformPrintRecords.reduce((sum, item) => sum + item.todayTasks, 0));
const todayFailed = computed(() => platformPrintRecords.reduce((sum, item) => sum + item.todayFailed, 0));
const abnormalStores = computed(() => platformPrintRecords.filter((item) => item.helperStatus === '离线' || item.todayFailed > 0));
const mockAction = (name: string) => ElMessage.success(`${name} 已触发`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 18px;
}

.device-card {
  display: grid;
  gap: 16px;
  padding: 22px;
  background: #fff;
  border: 1px solid rgb(226 232 240 / 86%);
  border-radius: 30px;
  box-shadow: 0 18px 44px rgb(15 23 42 / 7%);

  &.offline {
    border-color: #fecdca;
  }
}

.device-head,
.ops-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #667085;
  }
}

.device-status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;

  div {
    display: grid;
    gap: 8px;
    padding: 14px;
    background: #f8fafc;
    border-radius: 18px;
  }
}

.ops-row {
  align-items: center;
  padding: 14px;
  background: #f8fafc;
  border-radius: 16px;

  & + & {
    margin-top: 12px;
  }
}

@media (max-width: 760px) {
  .device-status-grid,
  .device-head,
  .ops-row {
    grid-template-columns: 1fr;
    flex-direction: column;
  }
}
</style>
