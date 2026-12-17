<template>
  <div class="tasks-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">打印任务</span>
        <h1>打印任务列表</h1>
        <p>展示标签打印任务状态，支持查看详情、重新打印和取消任务 Mock。</p>
      </div>
      <el-button type="primary" round icon="Plus" @click="router.push('/xiye/label/create')">创建任务</el-button>
    </section>

    <section class="task-list">
      <PrintTaskCard v-for="task in printTasks" :key="task.id" :task="task" @detail="openTask" @reprint="mockReprint" @cancel="mockCancel" />
    </section>
  </div>
</template>

<script setup name="XiyeLabelTasks" lang="ts">
import { ElMessage } from 'element-plus';
import PrintTaskCard from './components/PrintTaskCard.vue';
import { printTasks } from './mock';
import type { PrintTask } from './types';

const router = useRouter();
const openTask = (task: PrintTask) => router.push(`/xiye/label/task/${task.id}`);
const mockReprint = () => ElMessage.success('已模拟重新打印');
const mockCancel = () => ElMessage.success('已模拟取消任务');
</script>

<style scoped lang="scss">
.tasks-page {
  display: grid;
  gap: 18px;
}

.page-head-card {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);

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

.task-list {
  display: grid;
  gap: 14px;
}

@media (max-width: 680px) {
  .page-head-card {
    align-items: stretch;
    flex-direction: column;
    border-radius: 24px;
  }
}
</style>
