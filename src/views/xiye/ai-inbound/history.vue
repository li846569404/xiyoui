<template>
  <div class="history-page">
    <section class="history-head">
      <div>
        <span class="eyebrow">AI 识别历史</span>
        <h1>查看真实识别任务</h1>
        <p>这里展示当前商户在所选门店下的真实 AI 识别任务，待确认、已确认、失败任务都会保留。</p>
      </div>
      <div class="head-actions">
        <el-button round @click="router.push('/xiye/ai-inbound')">返回 AI 入库</el-button>
        <el-button type="primary" round icon="Plus" @click="router.push('/xiye/ai-inbound')">新建 AI 入库</el-button>
      </div>
    </section>

    <section v-loading="loading" class="task-list">
      <article v-for="task in historyList" :key="task.taskId" class="task-card">
        <div class="task-main">
          <div>
            <strong>{{ task.taskNo }}</strong>
            <span>{{ task.createTime || '-' }} · {{ task.storeName || merchantContext.currentStoreName || '当前门店' }}</span>
          </div>
          <el-tag :type="tagType(task.status)" effect="light">{{ statusText(task.status) }}</el-tag>
        </div>
        <div class="task-metrics">
          <div><span>图片</span><strong>{{ task.imageCount || 0 }} 张</strong></div>
          <div><span>商品</span><strong>{{ task.itemCount || 0 }} 条</strong></div>
          <div><span>置信度</span><strong>{{ task.avgConfidence != null ? `${Math.round(Number(task.avgConfidence) * 100)}%` : '-' }}</strong></div>
        </div>
        <div class="task-foot">
          <small>{{ sourceText(task.sourceType) }}</small>
          <el-button round icon="View" @click="router.push(`/xiye/ai-inbound/task/${task.taskId}`)">查看详情</el-button>
        </div>
      </article>

      <el-empty v-if="!loading && historyList.length === 0" description="当前门店还没有真实 AI 识别任务" />
    </section>
  </div>
</template>

<script setup name="XiyeAiInboundHistory" lang="ts">
import { listAiRecognitionHistory } from '@/api/xiye/aiRecognitionTask';
import type { AiRecognitionHistoryVO } from '@/api/xiye/aiRecognitionTask/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const historyList = ref<AiRecognitionHistoryVO[]>([]);

const loadHistory = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await listAiRecognitionHistory({
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    historyList.value = res.data || [];
  } finally {
    loading.value = false;
  }
};

const statusText = (status?: string) => {
  if (status === 'confirmed') return '已入库';
  if (status === 'failed') return '识别失败';
  if (status === 'recognizing') return '识别中';
  return '待确认';
};

const sourceText = (sourceType?: string) => {
  if (sourceType === 'image') return '图片上传';
  return sourceType || 'AI识别任务';
};

const tagType = (status?: string) => {
  if (status === 'confirmed') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'recognizing') return 'info';
  return 'warning';
};

watch(
  () => [merchantContext.currentStoreValue, merchantContext.context?.tenantId],
  () => {
    if (merchantContext.context) {
      loadHistory().catch(() => undefined);
    }
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.history-page {
  display: grid;
  gap: 18px;
}

.history-head,
.task-card {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.history-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 28px;

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    color: #0f172a;
    font-size: 26px;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.head-actions,
.task-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.task-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.task-card {
  display: grid;
  gap: 16px;
  padding: 20px;
  border-radius: 26px;
}

.task-main {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
    font-size: 13px;
  }
}

.task-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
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

.task-foot {
  justify-content: space-between;

  small {
    color: #64748b;
  }
}

@media (max-width: 1180px) {
  .task-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .history-head {
    align-items: stretch;
    flex-direction: column;
    border-radius: 24px;
  }

  .task-list,
  .task-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
