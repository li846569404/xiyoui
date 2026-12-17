<template>
  <div class="stock-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">SKU 库存列表</span>
        <h1>库存列表</h1>
        <p>按 SKU 维度查看真实当前库存、预警库存和可售状态。</p>
      </div>
      <el-button round icon="Back" @click="router.push('/xiye/goods')">返回商品</el-button>
    </section>

    <section class="filter-card">
      <el-input v-model="query.keyword" size="large" clearable prefix-icon="Search" placeholder="搜索商品名称 / 款号 / 条码" @keyup.enter="handleQuery" />
      <el-select v-model="query.stockStatus" size="large" clearable placeholder="库存状态">
        <el-option label="正常" value="normal" />
        <el-option label="低库存" value="low" />
        <el-option label="零库存" value="zero" />
      </el-select>
      <el-button type="primary" size="large" round @click="handleQuery">查询</el-button>
      <el-button size="large" round @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="sku-list">
      <article v-for="sku in skus" :key="sku.skuId" class="sku-card">
        <div>
          <strong>{{ sku.goodsName || '未命名商品' }}</strong>
          <span>{{ sku.styleNo || '-' }} · {{ sku.skuCode || '-' }} · {{ sku.barcode || '-' }}</span>
        </div>
        <div class="sku-metrics">
          <div><span>颜色 / 尺码</span><strong>{{ sku.colorName || '默认颜色' }} / {{ sku.sizeName || '均码' }}</strong></div>
          <div><span>当前库存</span><strong>{{ sku.currentQty || 0 }} 件</strong></div>
          <div><span>可用库存</span><strong>{{ sku.availableQty || 0 }} 件</strong></div>
          <div><span>预警库存</span><strong>{{ sku.warnStock || 0 }} 件</strong></div>
          <div><span>零售价</span><strong>¥{{ money(sku.salePrice) }}</strong></div>
          <div><span>可售状态</span><el-tag :type="statusType(sku)" effect="light">{{ statusName(sku) }}</el-tag></div>
        </div>
        <div class="actions">
          <el-button round @click="router.push('/xiye/goods/flow')">查看流水</el-button>
          <el-button round @click="router.push('/xiye/label')">打印标签</el-button>
          <el-button round @click="router.push(`/xiye/goods/detail/${sku.spuId}`)">商品详情</el-button>
        </div>
      </article>

      <el-empty v-if="!loading && skus.length === 0" description="暂无真实 SKU 库存数据" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
  </div>
</template>

<script setup name="XiyeGoodsStock" lang="ts">
import { listMerchantGoodsSku } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsQuery, MerchantGoodsSkuVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const total = ref(0);
const skus = ref<MerchantGoodsSkuVO[]>([]);

const query = reactive<MerchantGoodsQuery>({
  pageNum: 1,
  pageSize: 10,
  keyword: '',
  stockStatus: ''
});

const money = (value?: number) => Number(value || 0).toFixed(2);
const statusName = (sku: MerchantGoodsSkuVO) => {
  if (sku.status === 'disabled') return '停用';
  if ((sku.currentQty || 0) <= 0) return '零库存';
  if (sku.warnStock != null && (sku.currentQty || 0) <= sku.warnStock) return '低库存';
  return '正常';
};
const statusType = (sku: MerchantGoodsSkuVO) => {
  const name = statusName(sku);
  if (name === '正常') return 'success';
  if (name === '停用') return 'info';
  return 'warning';
};

const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await listMerchantGoodsSku({
      ...query,
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    skus.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  query.pageNum = 1;
  getList();
};

const resetQuery = () => {
  Object.assign(query, { pageNum: 1, keyword: '', stockStatus: '' });
  getList();
};

watch(
  () => [merchantContext.currentStoreValue, merchantContext.context?.tenantId],
  () => {
    if (merchantContext.context) {
      handleQuery();
    }
  }
);

onMounted(getList);
</script>

<style scoped lang="scss">
.stock-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.filter-card,
.sku-card {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.page-head-card {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 30px;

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

.filter-card {
  display: grid;
  grid-template-columns: minmax(260px, 1fr) 180px auto auto;
  gap: 12px;
  padding: 16px;
  border-radius: 24px;
}

.sku-list {
  display: grid;
  gap: 14px;
}

.sku-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 26px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

.sku-metrics {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;

  div {
    padding: 12px;
    border-radius: 16px;
    background: #f8fafc;
  }
}

.actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 1080px) {
  .sku-metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .page-head-card,
  .filter-card {
    align-items: stretch;
    flex-direction: column;
    grid-template-columns: 1fr;
    border-radius: 24px;
  }

  .sku-metrics {
    grid-template-columns: 1fr;
  }

  .actions,
  .actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>
