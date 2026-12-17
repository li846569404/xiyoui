<template>
  <div class="detail-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">打印任务详情</span>
        <h1>{{ task.taskNo }}</h1>
        <p>{{ task.source }} · {{ task.templateName }} · {{ task.createdAt }}</p>
      </div>
      <div class="actions">
        <el-button round icon="Back" @click="router.push('/xiye/label/tasks')">返回任务</el-button>
        <el-button type="primary" round icon="Printer" @click="simulatePrint">模拟打印</el-button>
        <el-button type="danger" plain round icon="Warning" @click="simulateFail">模拟打印失败</el-button>
      </div>
    </section>

    <section class="detail-grid">
      <article class="panel">
        <div class="status-row">
          <el-tag :type="statusType(currentStatus)" effect="light">{{ currentStatus }}</el-tag>
          <span v-if="printing">打印助手正在发送任务...</span>
          <span v-else-if="task.failReason">{{ task.failReason }}</span>
        </div>
        <div class="task-meta">
          <div><span>打印数量</span><strong>{{ task.totalQty }}</strong></div>
          <div><span>已打印</span><strong>{{ currentStatus === '已打印' ? task.totalQty : task.printedQty }}</strong></div>
          <div><span>打印设备</span><strong>{{ task.device }}</strong></div>
          <div><span>创建人</span><strong>{{ task.creator }}</strong></div>
        </div>
        <div class="item-list">
          <article v-for="item in task.items" :key="item.id">
            <strong>{{ item.goodsName }}</strong>
            <span>{{ item.styleNo }} · {{ item.color }} / {{ item.size }} · {{ item.barcode }}</span>
            <b>{{ item.printQty }} 张</b>
          </article>
        </div>
      </article>

      <aside class="panel">
        <h2>标签预览</h2>
        <LabelPreview :template="template" :sku="task.items[0]" />
      </aside>
    </section>
  </div>
</template>

<script setup name="XiyeLabelDetail" lang="ts">
import { ElMessage } from 'element-plus';
import LabelPreview from './components/LabelPreview.vue';
import { labelTemplates, printTasks, printableSkus } from './mock';
import type { PrintStatus, PrintTask } from './types';
import { statusType } from './utils';

const route = useRoute();
const router = useRouter();
const fallbackTask: PrintTask = {
  id: 'mock-created',
  taskNo: 'PRINT-MOCK-CREATED',
  source: '商品',
  templateId: 'tpl-4030',
  templateName: '标准服装标签',
  totalQty: 2,
  printedQty: 0,
  status: '待打印',
  creator: '林店长',
  createdAt: '2026-06-16 15:40',
  device: '西湖银泰-标签打印机',
  items: printableSkus.slice(0, 2)
};
const task = computed(() => printTasks.find((item) => item.id === route.params.taskId) || fallbackTask);
const template = computed(() => labelTemplates.find((item) => item.id === task.value.templateId) || labelTemplates[0]);
const currentStatus = ref<PrintStatus>(task.value.status);
const printing = ref(false);

const simulatePrint = () => {
  currentStatus.value = '打印中';
  printing.value = true;
  window.setTimeout(() => {
    printing.value = false;
    router.push(`/xiye/label/result/${task.value.id}/success`);
  }, 1000);
};

const simulateFail = () => {
  ElMessage.warning('已模拟打印失败：打印机离线');
  router.push(`/xiye/label/result/${task.value.id}/failed`);
};
</script>

<style scoped lang="scss">
.detail-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.panel {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.page-head-card {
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
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 16px;
}

.panel {
  display: grid;
  gap: 16px;
  align-content: start;
  padding: 20px;
  border-radius: 28px;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #64748b;
}

.task-meta {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;

  div {
    padding: 12px;
    border-radius: 16px;
    background: #f8fafc;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
  }
}

.item-list {
  display: grid;
  gap: 10px;

  article {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    padding: 12px;
    border-radius: 16px;
    background: #f8fafc;
  }

  span {
    color: #64748b;
  }
}

@media (max-width: 1080px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head-card,
  .actions {
    align-items: stretch;
    flex-direction: column;
  }

  .task-meta {
    grid-template-columns: 1fr;
  }
}
</style>
