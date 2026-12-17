<template>
  <section class="result-card">
    <div class="result-icon" :class="{ failed: isFailed }">{{ isFailed ? '!' : '✓' }}</div>
    <span class="eyebrow">{{ isFailed ? '打印失败' : '打印成功' }}</span>
    <h1>{{ isFailed ? '打印任务未完成' : '标签已模拟打印完成' }}</h1>
    <p>{{ isFailed ? failReason : '本次为前端 Mock 打印，不会发送到真实打印机。' }}</p>
    <div class="actions">
      <el-button round icon="Back" @click="router.push('/xiye/label/tasks')">返回任务列表</el-button>
      <el-button type="primary" round icon="View" @click="router.push(`/xiye/label/task/${taskId}`)">查看任务详情</el-button>
      <el-button v-if="isFailed" type="warning" plain round @click="failReason = nextReason()">切换失败原因</el-button>
    </div>
  </section>
</template>

<script setup name="XiyeLabelResult" lang="ts">
const route = useRoute();
const router = useRouter();
const taskId = computed(() => String(route.params.taskId));
const isFailed = computed(() => route.params.status === 'failed');
const reasons = ['打印机离线', '打印机缺纸', '模板错误'];
const reasonIndex = ref(0);
const failReason = ref(reasons[0]);

const nextReason = () => {
  reasonIndex.value = (reasonIndex.value + 1) % reasons.length;
  failReason.value = reasons[reasonIndex.value];
  return failReason.value;
};
</script>

<style scoped lang="scss">
.result-card {
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 48px 24px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
  text-align: center;

  h1,
  p {
    margin: 0;
  }

  h1 {
    color: #0f172a;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.result-icon {
  display: grid;
  width: 76px;
  height: 76px;
  place-items: center;
  border-radius: 999px;
  background: #ecfdf5;
  color: #059669;
  font-size: 38px;
  font-weight: 900;
}

.result-icon.failed {
  background: #fef2f2;
  color: #dc2626;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

@media (max-width: 680px) {
  .actions,
  .actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>
