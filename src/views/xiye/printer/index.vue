<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>西野序 · 衣令</span>
        <h1>打印设备接入中心</h1>
        <p>绑定打印助手、云打印盒和门店打印机，支持标签与小票测试打印。本阶段仅展示前端 Mock 状态。</p>
      </div>
      <div class="actions">
        <el-button @click="router.push('/xiye/printer/helper')">下载打印助手</el-button>
        <el-button @click="router.push('/xiye/printer/cloud-box')">绑定云打印盒</el-button>
        <el-button type="primary" @click="router.push('/xiye/printer/add')">添加打印机</el-button>
      </div>
    </section>

    <section class="metric-grid">
      <article v-for="item in statusCards" :key="item.label" class="metric-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
        <DeviceStatusBadge :status="item.status" />
      </article>
    </section>

    <section class="access-grid">
      <PrintAccessMethodCard v-for="item in accessMethods" :key="item.id" :method="item" />
    </section>

    <section class="printer-card">
      <div class="section-title">
        <div>
          <h2>快捷操作</h2>
          <p>常用设备接入、测试与日志入口。</p>
        </div>
      </div>
      <div class="quick-grid">
        <article v-for="item in quickActions" :key="item.title" class="quick-card" @click="router.push(item.path)">
          <strong>{{ item.title }}</strong>
          <span>{{ item.desc }}</span>
        </article>
      </div>
    </section>

    <section class="printer-card">
      <div class="section-title">
        <div>
          <h2>最近打印任务</h2>
          <p>最近心跳：{{ helperBinding.heartbeat }} · 默认标签：{{ defaultLabel?.name }} · 默认小票：{{ defaultReceipt?.name }}</p>
        </div>
        <el-button link type="primary" @click="router.push('/xiye/printer/logs')">查看日志</el-button>
      </div>
      <div class="simple-list">
        <article v-for="item in printLogs.slice(0, 3)" :key="item.id" class="simple-row">
          <div>
            <strong>{{ item.taskNo }} · {{ item.type }}</strong>
            <span>{{ item.deviceName }} · {{ item.quantity }} 张/份 · {{ item.startedAt }}</span>
          </div>
          <DeviceStatusBadge :status="item.status" />
        </article>
      </div>
    </section>
  </div>
</template>

<script setup name="XiyePrinter" lang="ts">
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';
import PrintAccessMethodCard from './components/PrintAccessMethodCard.vue';
import { accessMethods, cloudBox, helperBinding, printerDevices, printLogs } from './mock';

const router = useRouter();
const defaultLabel = printerDevices.find((item) => item.type === '标签打印机' && item.isDefault);
const defaultReceipt = printerDevices.find((item) => item.type === '小票打印机' && item.isDefault);
const statusCards = [
  { label: '本地打印助手', value: helperBinding.deviceName, status: helperBinding.status },
  { label: '云打印盒', value: cloudBox.sn, status: cloudBox.status },
  { label: '标签打印机', value: defaultLabel?.name || '未配置', status: defaultLabel?.status || '未配置' },
  { label: '小票打印机', value: defaultReceipt?.name || '未配置', status: defaultReceipt?.status || '未配置' }
];
const quickActions = [
  { title: '下载打印助手', desc: 'Windows 门店电脑安装使用', path: '/xiye/printer/helper' },
  { title: '绑定云打印盒', desc: '适合手机/iPad 无电脑场景', path: '/xiye/printer/cloud-box' },
  { title: '添加打印机', desc: '配置标签机或小票机', path: '/xiye/printer/add' },
  { title: '测试打印标签', desc: '模拟标签打印结果', path: '/xiye/printer/test?type=label' },
  { title: '测试打印小票', desc: '模拟小票打印结果', path: '/xiye/printer/test?type=receipt' },
  { title: '异常帮助', desc: '查看离线/缺纸/端口占用说明', path: '/xiye/printer/help' }
];
</script>

<style scoped lang="scss">
@use './shared.scss';

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
}

.quick-card {
  display: grid;
  gap: 8px;
  padding: 16px;
  cursor: pointer;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 20px;

  strong {
    color: #101828;
  }

  span {
    color: #667085;
  }
}
</style>
