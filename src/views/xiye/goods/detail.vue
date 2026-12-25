<template>
  <div class="xiye-page detail-page">
    <template v-if="goods">
      <XiyePageHeader :title="goods.goodsName || '商品详情'" :description="`${goods.styleNo || '-'} · ${goods.categoryName || '未分类'} · ${goods.brand || '无品牌'}`">
        <template #actions><el-button icon="Back" @click="router.push('/xiye/goods')">返回列表</el-button><el-button icon="Grid" @click="router.push(`/xiye/goods/sku/${goods.spuId}`)">编辑 SKU</el-button><el-button type="primary" icon="Edit" @click="router.push(`/xiye/goods/edit/${goods.spuId}`)">编辑商品</el-button></template>
      </XiyePageHeader>
      <section v-loading="loading" class="xiye-table-panel detail-section">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="款号">{{ goods.styleNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{ goods.categoryName || '未分类' }}</el-descriptions-item>
          <el-descriptions-item label="品牌">{{ goods.brand || '-' }}</el-descriptions-item>
          <el-descriptions-item label="季节 / 年份">{{ goods.season || '-' }} / {{ goods.goodsYear || '-' }}</el-descriptions-item>
          <el-descriptions-item label="总库存">{{ goods.totalStock || 0 }} 件</el-descriptions-item>
          <el-descriptions-item label="零售价">{{ priceRange(goods.minSalePrice, goods.maxSalePrice) }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="3">{{ goods.remark || '-' }}</el-descriptions-item>
        </el-descriptions>
      </section>
      <section class="xiye-table-panel detail-section">
        <div class="section-head"><div><h2>SKU 库存矩阵</h2><p>颜色、尺码、条码、库存与预警</p></div></div>
        <SkuMatrix :skus="goods.skus" />
      </section>
    </template>
    <el-empty v-if="!loading && !goods" description="没有找到该商品，或当前门店无权访问" />
  </div>
</template>

<script setup name="XiyeGoodsDetail" lang="ts">
import SkuMatrix from './components/SkuMatrix.vue';
import { getMerchantGoods } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

const route = useRoute();
const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const goods = ref<MerchantGoodsVO>();
const money = (value?: number) => Number(value || 0).toFixed(2);
const priceRange = (min?: number, max?: number) => {
  if (min == null && max == null) return '-';
  if (min === max || max == null) return `¥${money(min)}`;
  return `¥${money(min)} - ¥${money(max)}`;
};
const loadGoods = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) await merchantContext.loadContext();
    const res = await getMerchantGoods(route.params.goodsId as string, { storeId: merchantContext.currentStoreId, allStore: merchantContext.allStore });
    goods.value = res.data;
  } finally {
    loading.value = false;
  }
};
watch(() => [merchantContext.currentStoreValue, route.params.goodsId], () => loadGoods());
onMounted(loadGoods);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.detail-section { padding: 16px; }
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  h2, p { margin: 0; }
  h2 { font-size: 16px; }
  p { margin-top: 3px; color: #69707a; font-size: 13px; }
}
</style>
