<template>
  <div v-loading="loading" class="receipt-page">
    <div class="page-head">
      <div><p>小票预览</p><h1>{{ order?.orderNo || '小票预览' }}</h1></div>
      <div><el-button @click="router.back()">返回</el-button></div>
    </div>
    <div v-if="loadError" class="load-error" role="alert">
      <el-alert :title="loadError" type="error" :closable="false" show-icon />
      <el-button @click="load">重试</el-button>
    </div>
    <ReceiptPreview v-else-if="order" :order="order" />
    <el-empty v-else-if="loading" description="小票数据加载中" />
  </div>
</template>

<script setup lang="ts">
import ReceiptPreview from './components/ReceiptPreview.vue';
import { getSaleReceipt } from '@/api/xiye/order';
import type { SaleOrder } from './types';
import { toReceiptOrder } from './utils';

const route = useRoute();
const router = useRouter();
const order = ref<SaleOrder>();
const loading = ref(false);
const loadError = ref('');

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await getSaleReceipt(String(route.params.orderId));
    if (!res.data) throw new Error('小票不存在或无权查看');
    order.value = toReceiptOrder(res.data);
  } catch (error) {
    order.value = undefined;
    loadError.value = error instanceof Error ? error.message : '小票加载失败';
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped lang="scss">
.receipt-page { min-height: calc(100vh - 84px); padding: 24px; background: #f7f8fa; }
.page-head { display: flex; justify-content: space-between; gap: 16px; max-width: 960px; padding: 24px; margin: 0 auto 20px; background: #fff; border: 1px solid #e9eaed; border-radius: 8px; box-shadow: none; }
.page-head p { margin: 0; color: #71717a; }
.page-head h1 { margin: 6px 0 0; color: #18181b; }
.load-error { display: grid; gap: 12px; max-width: 960px; margin: 0 auto; }
@media (max-width: 640px) { .page-head { flex-direction: column; } }
</style>
