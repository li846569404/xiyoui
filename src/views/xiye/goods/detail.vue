<template>
  <div class="detail-page">
    <section v-loading="loading" class="detail-hero" v-if="goods">
      <div class="goods-image">{{ goods.categoryName || '商品' }}</div>
      <div class="hero-main">
        <span class="eyebrow">商品详情</span>
        <h1>{{ goods.goodsName || '未命名商品' }}</h1>
        <p>{{ goods.brand || '无品牌' }} · {{ goods.season || '未设置季节' }} · {{ goods.goodsYear || '未设置年份' }}</p>
        <div class="info-grid">
          <div><span>款号</span><strong>{{ goods.styleNo || '-' }}</strong></div>
          <div><span>分类</span><strong>{{ goods.categoryName || '未分类' }}</strong></div>
          <div><span>品牌</span><strong>{{ goods.brand || '-' }}</strong></div>
          <div><span>季节 / 年份</span><strong>{{ goods.season || '-' }} · {{ goods.goodsYear || '-' }}</strong></div>
          <div><span>总库存</span><strong>{{ goods.totalStock || 0 }} 件</strong></div>
          <div><span>零售价</span><strong>{{ priceRange(goods.minSalePrice, goods.maxSalePrice) }}</strong></div>
        </div>
      </div>
      <div class="hero-actions">
        <el-button round icon="Edit" @click="router.push(`/xiye/goods/edit/${goods.spuId}`)">编辑商品</el-button>
        <el-button round icon="Grid" @click="router.push(`/xiye/goods/sku/${goods.spuId}`)">编辑 SKU</el-button>
        <el-button round icon="Tickets" @click="router.push('/xiye/goods/flow')">查看库存流水</el-button>
        <el-button class="primary-action" type="primary" round icon="Printer" @click="router.push('/xiye/label')">打印标签</el-button>
        <el-button round type="warning" plain @click="ElMessage.info('停用商品后续接入编辑接口')">停用商品</el-button>
      </div>
    </section>

    <section v-if="goods" class="panel">
      <div class="panel-head">
        <div>
          <h2>SKU 颜色尺码库存矩阵</h2>
          <p>展示每个 SKU 的条码、成本价、零售价、吊牌价、当前库存与预警库存。</p>
        </div>
      </div>
      <SkuMatrix :skus="goods.skus" />
      <div class="sku-list">
        <article v-for="sku in goods.skus" :key="sku.skuId">
          <strong>{{ sku.colorName || '默认颜色' }} / {{ sku.sizeName || '均码' }}</strong>
          <span>{{ sku.skuCode || '-' }} · {{ sku.barcode || '-' }}</span>
          <div>
            <b>成本 ¥{{ money(sku.costPrice) }}</b>
            <b>零售 ¥{{ money(sku.salePrice) }}</b>
            <b>吊牌 ¥{{ money(sku.tagPrice) }}</b>
            <b>库存 {{ sku.currentQty || 0 }}</b>
            <b>预警 {{ sku.warnStock || 0 }}</b>
          </div>
        </article>
      </div>
    </section>

    <el-empty v-if="!loading && !goods" description="没有找到该商品，或当前门店无权访问" />
  </div>
</template>

<script setup name="XiyeGoodsDetail" lang="ts">
import { ElMessage } from 'element-plus';
import SkuMatrix from './components/SkuMatrix.vue';
import { getMerchantGoods } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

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
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await getMerchantGoods(route.params.goodsId as string, {
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    goods.value = res.data;
  } finally {
    loading.value = false;
  }
};

watch(
  () => [merchantContext.currentStoreValue, route.params.goodsId],
  () => loadGoods()
);

onMounted(loadGoods);
</script>

<style scoped lang="scss">
.detail-page {
  display: grid;
  gap: 18px;
}

.detail-hero,
.panel {
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.detail-hero {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr) 180px;
  gap: 22px;
  padding: 24px;
}

.goods-image {
  display: grid;
  min-height: 180px;
  place-items: center;
  border-radius: 26px;
  color: #334155;
  font-weight: 800;
  background: #e0f2fe;
}

.hero-main {
  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    color: #0f172a;
    font-size: 28px;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 18px;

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

.hero-actions {
  display: grid;
  align-content: start;
  gap: 10px;

  :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

.panel {
  display: grid;
  gap: 18px;
  padding: 24px;
}

.panel-head h2,
.panel-head p {
  margin: 0;
}

.panel-head h2 {
  color: #0f172a;
}

.panel-head p {
  margin-top: 6px;
  color: #64748b;
}

.sku-list {
  display: grid;
  gap: 10px;

  article {
    display: grid;
    grid-template-columns: 180px minmax(0, 1fr) 1.5fr;
    gap: 12px;
    align-items: center;
    padding: 14px;
    border-radius: 18px;
    background: #f8fafc;
  }

  span {
    color: #64748b;
  }

  div {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
}

@media (max-width: 1080px) {
  .detail-hero,
  .sku-list article {
    grid-template-columns: 1fr;
  }

  .info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .detail-hero,
  .panel {
    border-radius: 24px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
