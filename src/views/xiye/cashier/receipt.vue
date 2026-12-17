<template>
  <div class="receipt-page">
    <div class="page-head">
      <div>
        <p>小票预览</p>
        <h1>{{ order?.orderNo || '小票预览' }}</h1>
      </div>
      <div>
        <el-button @click="router.back()">返回</el-button>
        <el-button type="primary" @click="ElMessage.info('真实小票打印助手暂未接入，当前仅展示小票数据')">打印小票</el-button>
      </div>
    </div>
    <ReceiptPreview v-if="order" :order="order" />
    <el-empty v-else description="小票数据加载中" />
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import ReceiptPreview from './components/ReceiptPreview.vue';
import { getSaleReceipt } from '@/api/xiye/order';
import type { SaleOrder } from './types';
import { toReceiptOrder } from './utils';

const route = useRoute();
const router = useRouter();
const order = ref<SaleOrder>();

onMounted(async () => {
  const res = await getSaleReceipt(String(route.params.orderId));
  if (res.data) {
    order.value = toReceiptOrder(res.data);
  }
});
</script>

<style scoped lang="scss">
.receipt-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.page-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  max-width: 960px;
  padding: 24px;
  margin: 0 auto 20px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 16px 42px rgb(16 24 40 / 7%);

  p {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 6px 0 0;
    color: #101828;
  }
}

@media (max-width: 640px) {
  .page-head {
    flex-direction: column;
  }
}
</style>
