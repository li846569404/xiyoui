<template>
  <div class="detail-page">
    <section class="detail-head">
      <div>
        <span class="eyebrow">识别任务详情</span>
        <h1>{{ task?.taskNo || '未找到任务' }}</h1>
        <p v-if="task">{{ task.createTime || '-' }} · {{ task.storeName || '-' }} · {{ statusText(task.status) }}</p>
      </div>
      <div class="detail-actions">
        <el-button round icon="Back" @click="router.push('/xiye/ai-inbound/history')">返回历史</el-button>
        <el-button type="primary" round icon="Upload" @click="router.push('/xiye/ai-inbound')">重新发起</el-button>
      </div>
    </section>

    <template v-if="taskDetail">
      <section class="image-strip">
        <div v-for="image in taskDetail.images" :key="image.imageId" class="image-card">
          <img v-if="image.imageUrl" :src="image.imageUrl" :alt="`识别图片${image.imageId}`" />
          <div v-else class="image-empty">无图片</div>
          <div class="image-foot">
            <span>图片 {{ image.imageSort || '-' }}</span>
            <el-tag size="small" :type="image.status === 'success' ? 'success' : image.status === 'failed' ? 'danger' : 'info'">
              {{ image.status || 'pending' }}
            </el-tag>
          </div>
        </div>
      </section>

      <ConfirmProducts
        v-if="products.length"
        :products="products"
        :summary="summary"
        @back="router.push('/xiye/ai-inbound/history')"
        @batch="ElMessage.info('历史详情页为只读展示，不在这里批量改价')"
        @edit="ElMessage.info('历史详情页为只读展示，请返回 AI 入库流程修改')"
        @confirm="ElMessage.info(taskDetail.status === 'wait_confirm' ? '请回到 AI 入库主流程确认入库' : '该任务已完成，不需要重复确认')"
      />

      <el-empty v-else description="该任务暂无识别明细" />
    </template>

    <el-empty v-else description="没有找到该识别任务" />
  </div>
</template>

<script setup name="XiyeAiInboundDetail" lang="ts">
import { ElMessage } from 'element-plus';
import ConfirmProducts from './components/ConfirmProducts.vue';
import { getTaskDetail, listAiRecognitionHistory } from '@/api/xiye/aiRecognitionTask';
import type { AiRecognitionHistoryVO, AiRecognitionItemVO, AiRecognitionTaskDetailVO } from '@/api/xiye/aiRecognitionTask/types';
import type { AiInboundProduct } from './types';
import { calcSummary } from './utils';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const route = useRoute();
const router = useRouter();
const merchantContext = useMerchantContextStore();

const task = ref<AiRecognitionHistoryVO>();
const taskDetail = ref<AiRecognitionTaskDetailVO>();

const products = computed<AiInboundProduct[]>(() => (taskDetail.value?.items || []).map(mapItemToProduct));
const summary = computed(() => calcSummary(products.value));

const loadDetail = async () => {
  if (!merchantContext.context) {
    await merchantContext.loadContext();
  }
  const taskId = route.params.taskId as string;
  const [detailRes, historyRes] = await Promise.all([
    getTaskDetail(taskId),
    listAiRecognitionHistory({
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    })
  ]);
  taskDetail.value = detailRes.data;
  task.value = (historyRes.data || []).find((item) => String(item.taskId) === String(taskId));
};

const statusText = (status?: string) => {
  if (status === 'confirmed') return '已入库';
  if (status === 'failed') return '识别失败';
  if (status === 'recognizing') return '识别中';
  return '待确认';
};

const parseFieldConfidence = (text?: string) => {
  if (!text) {
    return {};
  }
  try {
    const value = JSON.parse(text);
    return {
      name: value.goodsName,
      styleNo: value.styleNo,
      color: value.colorName,
      size: value.sizeName,
      quantity: value.qty,
      costPrice: value.costPrice,
      retailPrice: value.salePrice,
      tagPrice: value.tagPrice
    };
  } catch {
    return {};
  }
};

const mapItemToProduct = (item: AiRecognitionItemVO): AiInboundProduct => ({
  id: String(item.itemId),
  name: item.goodsName || '',
  styleNo: item.styleNo || '',
  color: item.colorName || '',
  size: item.sizeName || '',
  quantity: Number(item.qty || 1),
  costPrice: Number(item.costPrice || 0),
  retailPrice: Number(item.salePrice || 0),
  tagPrice: Number(item.tagPrice || 0),
  confidence: Number(item.confidence || 0),
  fieldConfidence: parseFieldConfidence(item.confidenceJson),
  sourceRemark: item.remark || '',
  manualEdited: item.manualEdited === 'Y'
});

onMounted(() => {
  loadDetail().catch(() => undefined);
});
</script>

<style scoped lang="scss">
.detail-page {
  display: grid;
  gap: 18px;
}

.detail-head,
.image-strip {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.detail-head {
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

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.image-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  padding: 16px;
  border-radius: 26px;
}

.image-card {
  overflow: hidden;
  border-radius: 20px;
  background: linear-gradient(135deg, #eff6ff, #f8fafc);

  img,
  .image-empty {
    display: block;
    width: 100%;
    height: 160px;
    object-fit: cover;
  }
}

.image-empty {
  display: grid;
  place-items: center;
  color: #64748b;
  font-weight: 700;
}

.image-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px;

  span {
    color: #64748b;
    font-size: 13px;
  }
}

@media (max-width: 920px) {
  .image-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .detail-head {
    align-items: stretch;
    flex-direction: column;
    border-radius: 24px;
  }

  .detail-actions,
  .detail-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }

  .image-strip {
    grid-template-columns: 1fr;
  }
}
</style>
