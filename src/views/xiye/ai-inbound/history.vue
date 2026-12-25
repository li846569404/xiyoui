<template>
  <div class="xiye-page history-page">
    <XiyePageHeader title="AI 识别历史" :description="`当前范围：${merchantContext.currentStoreName || '当前门店'}`">
      <template #actions><el-button icon="Back" @click="router.push('/xiye/ai-inbound')">返回 AI 入库</el-button><el-button type="primary" icon="Plus" @click="router.push('/xiye/ai-inbound')">新建 AI 入库</el-button></template>
    </XiyePageHeader>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="historyList" row-key="taskId">
        <el-table-column label="任务编号" min-width="210" :fixed="primaryFixed"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.taskNo }}</strong><span>{{ sourceText(row.sourceType) }}</span></div></div></template></el-table-column>
        <el-table-column label="创建时间" prop="createTime" min-width="170" />
        <el-table-column label="门店" min-width="120"><template #default="{ row }">{{ row.storeName || merchantContext.currentStoreName || '当前门店' }}</template></el-table-column>
        <el-table-column label="图片" align="right" width="90"><template #default="{ row }">{{ row.imageCount || 0 }} 张</template></el-table-column>
        <el-table-column label="商品" align="right" width="90"><template #default="{ row }">{{ row.itemCount || 0 }} 条</template></el-table-column>
        <el-table-column label="平均置信度" align="right" width="120"><template #default="{ row }">{{ row.avgConfidence != null ? `${Math.round(Number(row.avgConfidence) * 100)}%` : '-' }}</template></el-table-column>
        <el-table-column label="状态" width="100" align="center"><template #default="{ row }"><el-tag :type="tagType(row.status)" effect="light">{{ statusText(row.status) }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="100" :fixed="actionFixed" align="right"><template #default="{ row }"><el-button link type="primary" @click="router.push(`/xiye/ai-inbound/task/${row.taskId}`)">查看详情</el-button></template></el-table-column>
        <template #empty><el-empty description="当前门店还没有 AI 识别任务" /></template>
      </el-table>
    </section>
  </div>
</template>

<script setup name="XiyeAiInboundHistory" lang="ts">
import { listAiRecognitionHistory } from '@/api/xiye/aiRecognitionTask';
import type { AiRecognitionHistoryVO } from '@/api/xiye/aiRecognitionTask/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const historyList = ref<AiRecognitionHistoryVO[]>([]);
const loadHistory = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) await merchantContext.loadContext();
    const res = await listAiRecognitionHistory({ storeId: merchantContext.currentStoreId, allStore: merchantContext.allStore });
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
const sourceText = (sourceType?: string) => sourceType === 'image' ? '图片上传' : sourceType || 'AI识别任务';
const tagType = (status?: string) => {
  if (status === 'confirmed') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'recognizing') return 'info';
  return 'warning';
};
watch(() => [merchantContext.currentStoreValue, merchantContext.context?.tenantId], () => {
  if (merchantContext.context) loadHistory().catch(() => undefined);
}, { immediate: true });
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
</style>
