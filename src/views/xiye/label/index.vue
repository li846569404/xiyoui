<template>
  <div class="label-page">
    <section class="label-hero">
      <div>
        <span class="eyebrow">西野序 · 衣令</span>
        <h1>标签打印</h1>
        <p>从商品、SKU、入库单创建标签打印任务，当前为前端 Mock 流程。</p>
      </div>
      <div class="hero-actions">
        <el-button round icon="Tickets" @click="router.push('/xiye/label/tasks')">任务列表</el-button>
        <el-button round icon="Collection" @click="router.push('/xiye/label/templates')">模板管理</el-button>
        <el-button round icon="Connection" @click="router.push('/xiye/label/device')">设备状态</el-button>
        <el-button class="primary-action" type="primary" round icon="Printer" @click="router.push('/xiye/label/create')">创建打印任务</el-button>
      </div>
    </section>

    <section class="metric-grid">
      <article v-for="item in metrics" :key="item.label" class="metric-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
        <small>{{ item.tip }}</small>
      </article>
    </section>

    <section class="home-grid">
      <article class="panel">
        <div class="panel-head">
          <h2>最近打印任务</h2>
          <el-button link type="primary" @click="router.push('/xiye/label/tasks')">查看全部</el-button>
        </div>
        <PrintTaskCard v-for="task in printTasks.slice(0, 2)" :key="task.id" :task="task" @detail="openTask" @reprint="mockReprint" @cancel="mockCancel" />
      </article>

      <article class="panel">
        <div class="panel-head">
          <h2>标签预览</h2>
          <el-tag effect="light">{{ formatTemplateSize(defaultTemplate) }}</el-tag>
        </div>
        <LabelPreview :template="defaultTemplate" :sku="printableSkus[0]" />
      </article>
    </section>
  </div>
</template>

<script setup name="XiyeLabel" lang="ts">
import { ElMessage } from 'element-plus';
import LabelPreview from './components/LabelPreview.vue';
import PrintTaskCard from './components/PrintTaskCard.vue';
import { labelTemplates, printDevices, printTasks, printableSkus } from './mock';
import type { PrintTask } from './types';
import { formatTemplateSize } from './utils';

const router = useRouter();
const defaultTemplate = labelTemplates[1];

const metrics = computed(() => [
  { label: '待打印', value: `${printTasks.filter((task) => task.status === '待打印').length}`, tip: '等待打印助手处理' },
  { label: '今日打印', value: `${printTasks.reduce((sum, task) => sum + task.printedQty, 0)}`, tip: 'Mock 已打印标签' },
  { label: '打印失败', value: `${printTasks.filter((task) => task.status === '打印失败').length}`, tip: '可进入任务详情重试' },
  { label: '设备在线', value: `${printDevices.filter((device) => device.status === '在线').length}/${printDevices.length}`, tip: '本地助手与打印机' }
]);

const openTask = (task: PrintTask) => router.push(`/xiye/label/task/${task.id}`);
const mockReprint = () => ElMessage.success('已模拟重新打印');
const mockCancel = () => ElMessage.success('已模拟取消任务');
</script>

<style scoped lang="scss">
.label-page {
  display: grid;
  gap: 18px;
}

.label-hero,
.metric-card,
.panel {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.label-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 30px;

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    color: #0f172a;
    font-size: 28px;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.metric-card {
  display: grid;
  gap: 8px;
  padding: 20px;
  border-radius: 26px;

  span,
  small {
    color: #64748b;
  }

  strong {
    color: #0f172a;
    font-size: 28px;
  }
}

.home-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(360px, 0.8fr);
  gap: 16px;
}

.panel {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 28px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h2 {
    margin: 0;
    color: #0f172a;
  }
}

@media (max-width: 1080px) {
  .home-grid,
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .label-hero {
    align-items: stretch;
    flex-direction: column;
    border-radius: 24px;
  }

  .home-grid,
  .metric-grid {
    grid-template-columns: 1fr;
  }

  .hero-actions,
  .hero-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>
