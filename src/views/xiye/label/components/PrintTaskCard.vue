<template>
  <article class="task-card">
    <div class="task-title">
      <div>
        <strong>{{ task.taskNo }}</strong>
        <span>{{ task.source }} · {{ task.templateName }} · {{ task.createdAt }}</span>
      </div>
      <el-tag :type="statusType(task.status)" effect="light">{{ task.status }}</el-tag>
    </div>
    <div class="task-grid">
      <div><span>打印数量</span><strong>{{ task.totalQty }}</strong></div>
      <div><span>已打印</span><strong>{{ task.printedQty }}</strong></div>
      <div><span>设备</span><strong>{{ task.device }}</strong></div>
      <div><span>创建人</span><strong>{{ task.creator }}</strong></div>
    </div>
    <p v-if="task.failReason">{{ task.failReason }}</p>
    <div class="actions">
      <el-button round @click="$emit('detail', task)">查看详情</el-button>
      <el-button round @click="$emit('reprint', task)">重新打印</el-button>
      <el-button round type="warning" plain @click="$emit('cancel', task)">取消任务</el-button>
    </div>
  </article>
</template>

<script setup name="PrintTaskCard" lang="ts">
import type { PrintTask } from '../types';
import { statusType } from '../utils';

defineProps<{
  task: PrintTask;
}>();

defineEmits<{
  detail: [task: PrintTask];
  reprint: [task: PrintTask];
  cancel: [task: PrintTask];
}>();
</script>

<style scoped lang="scss">
.task-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.task-title {
  display: flex;
  justify-content: space-between;
  gap: 14px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

.task-grid {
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
    font-size: 13px;
  }

  strong {
    margin-top: 5px;
  }
}

p {
  margin: 0;
  color: #dc2626;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 920px) {
  .task-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .task-title {
    align-items: flex-start;
    flex-direction: column;
  }

  .task-grid {
    grid-template-columns: 1fr;
  }

  .actions,
  .actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>
