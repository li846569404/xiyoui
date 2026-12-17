<template>
  <div class="goods-page">
    <section class="goods-hero">
      <div>
        <span class="eyebrow">西野序 · 衣令</span>
        <h1>商品库存</h1>
        <p>商品 SPU / SKU / 门店库存已接入真实数据，当前范围：{{ merchantContext.currentStoreName || '-' }}。</p>
      </div>
      <div class="hero-actions">
        <el-button round icon="CollectionTag" @click="router.push('/xiye/goods/category')">分类管理</el-button>
        <el-button round icon="Warning" @click="router.push('/xiye/goods/warning')">库存预警</el-button>
        <el-button round icon="Tickets" @click="router.push('/xiye/goods/stock')">库存列表</el-button>
        <el-button class="primary-action" type="primary" round icon="Plus" @click="router.push('/xiye/goods/add')">新增商品</el-button>
      </div>
    </section>

    <section class="metric-grid">
      <article v-for="item in metrics" :key="item.label" class="metric-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
        <small>{{ item.tip }}</small>
      </article>
    </section>

    <section class="filter-card">
      <el-input v-model="query.keyword" class="keyword-input" size="large" clearable prefix-icon="Search" placeholder="搜索商品名称 / 款号 / 条码" @keyup.enter="handleQuery" />
      <el-select v-model="query.categoryId" size="large" clearable placeholder="商品分类">
        <el-option v-for="item in categoryOptions" :key="item.categoryId" :label="item.categoryName" :value="item.categoryId" />
      </el-select>
      <el-select v-model="query.stockStatus" size="large" clearable placeholder="库存状态">
        <el-option v-for="item in stockStatuses" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button type="primary" size="large" round @click="handleQuery">查询</el-button>
      <el-button size="large" round @click="resetQuery">重置</el-button>
      <div class="batch-actions">
        <el-button round icon="Printer" @click="todoAction('批量打印标签')">批量打印标签</el-button>
        <el-button round icon="Money" @click="todoAction('批量修改价格')">批量修改价格</el-button>
        <el-button round icon="Download" @click="todoAction('批量导出')">批量导出</el-button>
      </div>
    </section>

    <section v-loading="loading" class="goods-list">
      <article v-for="goods in goodsList" :key="goods.spuId" class="goods-card">
        <div class="goods-image">{{ goods.categoryName || '商品' }}</div>
        <div class="goods-main">
          <div class="goods-title">
            <div>
              <strong>{{ goods.goodsName || '未命名商品' }}</strong>
              <span>款号 {{ goods.styleNo || '-' }} · {{ goods.categoryName || '未分类' }} · {{ goods.brand || '无品牌' }}</span>
            </div>
            <el-tag :type="statusType(goods.stockStatus)" effect="light">{{ stockStatusName(goods.stockStatus) }}</el-tag>
          </div>
          <div class="goods-stats">
            <div><span>总库存</span><strong>{{ goods.totalStock || 0 }} 件</strong></div>
            <div><span>可用库存</span><strong>{{ goods.availableStock || 0 }} 件</strong></div>
            <div><span>SKU</span><strong>{{ goods.skuCount || 0 }} 个</strong></div>
            <div><span>零售价</span><strong>{{ priceRange(goods.minSalePrice, goods.maxSalePrice) }}</strong></div>
            <div><span>吊牌价</span><strong>{{ priceRange(goods.minTagPrice, goods.maxTagPrice) }}</strong></div>
          </div>
          <div class="sku-strip">
            <span v-for="sku in goods.skus.slice(0, 4)" :key="sku.skuId">
              {{ sku.colorName || '默认颜色' }} / {{ sku.sizeName || '均码' }} · {{ sku.currentQty || 0 }}件
            </span>
            <span v-if="goods.skus.length > 4">+{{ goods.skus.length - 4 }} 个 SKU</span>
          </div>
        </div>
        <div class="card-actions">
          <el-button round @click="router.push(`/xiye/goods/detail/${goods.spuId}`)">查看详情</el-button>
          <el-button round @click="router.push(`/xiye/goods/edit/${goods.spuId}`)">编辑</el-button>
          <el-button round @click="router.push('/xiye/label')">打印标签</el-button>
          <el-button round :type="goods.status === 'disabled' ? 'success' : 'warning'" plain @click="toggleGoodsStatus(goods)">
            {{ goods.status === 'disabled' ? '启用' : '停用' }}
          </el-button>
        </div>
      </article>

      <el-empty v-if="!loading && goodsList.length === 0" class="empty-state" description="暂无真实商品数据，请先完成 AI 确认入库或新增商品" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
  </div>
</template>

<script setup name="XiyeGoods" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { changeMerchantGoodsStatus, listMerchantGoods, listMerchantGoodsCategory } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsCategoryVO, MerchantGoodsQuery, MerchantGoodsVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const total = ref(0);
const goodsList = ref<MerchantGoodsVO[]>([]);
const categoryOptions = ref<MerchantGoodsCategoryVO[]>([]);

const query = reactive<MerchantGoodsQuery>({
  pageNum: 1,
  pageSize: 10,
  keyword: '',
  categoryId: undefined,
  stockStatus: ''
});

const stockStatuses = [
  { label: '正常', value: 'normal' },
  { label: '低库存', value: 'low' },
  { label: '零库存', value: 'zero' },
  { label: '停用', value: 'disabled' }
];

const metrics = computed(() => {
  const skuTotal = goodsList.value.reduce((sum, item) => sum + (item.skuCount || 0), 0);
  const stockTotal = goodsList.value.reduce((sum, item) => sum + (item.totalStock || 0), 0);
  const warningTotal = goodsList.value.reduce((sum, item) => sum + (item.warningSkuCount || 0), 0);
  return [
    { label: '商品款数', value: `${total.value}`, tip: '真实 SPU 商品' },
    { label: '当前页 SKU', value: `${skuTotal}`, tip: '颜色尺码组合' },
    { label: '当前页库存', value: `${stockTotal}`, tip: merchantContext.currentStoreName || '当前门店' },
    { label: '当前页预警 SKU', value: `${warningTotal}`, tip: '低库存 / 零库存' }
  ];
});

const statusType = (status: string) => {
  if (status === 'low') return 'warning';
  if (status === 'zero' || status === 'disabled') return 'danger';
  return 'success';
};

const stockStatusName = (status: string) => stockStatuses.find((item) => item.value === status)?.label || status || '正常';

const priceRange = (min?: number, max?: number) => {
  if (min == null && max == null) {
    return '-';
  }
  if (min === max || max == null) {
    return `¥${Number(min || 0).toFixed(2)}`;
  }
  return `¥${Number(min || 0).toFixed(2)} - ¥${Number(max).toFixed(2)}`;
};

const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await listMerchantGoods({
      ...query,
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    goodsList.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

const loadCategories = async () => {
  const res = await listMerchantGoodsCategory();
  categoryOptions.value = res.data || [];
};

const handleQuery = () => {
  query.pageNum = 1;
  getList();
};

const resetQuery = () => {
  Object.assign(query, { pageNum: 1, keyword: '', categoryId: undefined, stockStatus: '' });
  getList();
};

const toggleGoodsStatus = async (goods: MerchantGoodsVO) => {
  const nextStatus = goods.status === 'disabled' ? 'on_sale' : 'disabled';
  const actionText = nextStatus === 'disabled' ? '停用' : '启用';
  await ElMessageBox.confirm(`确认${actionText}商品“${goods.goodsName}”吗？`, `${actionText}商品`, {
    confirmButtonText: actionText,
    cancelButtonText: '取消',
    type: nextStatus === 'disabled' ? 'warning' : 'info'
  });
  await changeMerchantGoodsStatus(goods.spuId, nextStatus);
  ElMessage.success(`商品已${actionText}`);
  getList();
};

const todoAction = (name: string) => {
  ElMessage.info(`${name}后续接真实业务接口`);
};

watch(
  () => [merchantContext.currentStoreValue, merchantContext.context?.tenantId],
  () => {
    if (merchantContext.context) {
      query.pageNum = 1;
      getList();
    }
  }
);

onMounted(() => {
  loadCategories();
  getList();
});
</script>

<style scoped lang="scss">
.goods-page {
  display: grid;
  gap: 18px;
}

.goods-hero,
.metric-card,
.filter-card,
.goods-card {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.goods-hero {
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
    font-size: 28px;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.hero-actions,
.batch-actions,
.card-actions,
.sku-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.metric-card {
  display: grid;
  gap: 8px;
  padding: 20px;
  border-radius: 26px;

  span,
  small {
    color: #64748b;
  }

  strong {
    color: #0f172a;
    font-size: 28px;
  }
}

.filter-card {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) 180px 160px auto auto auto;
  gap: 12px;
  align-items: center;
  padding: 16px;
  border-radius: 26px;
}

.batch-actions {
  justify-content: flex-end;
}

.goods-list {
  min-height: 280px;
  display: grid;
  gap: 14px;
}

.goods-card {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  padding: 18px;
  border-radius: 26px;
}

.goods-image {
  display: grid;
  place-items: center;
  width: 104px;
  height: 104px;
  color: #175cd3;
  font-weight: 700;
  text-align: center;
  border-radius: 24px;
  background: linear-gradient(145deg, #eff8ff, #f8fafc);
}

.goods-main {
  min-width: 0;
  display: grid;
  gap: 14px;
}

.goods-title {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  strong {
    color: #0f172a;
    font-size: 18px;
  }

  span {
    margin-top: 5px;
    color: #64748b;
  }
}

.goods-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;

  div {
    padding: 12px;
    border-radius: 16px;
    background: #f8fafc;
  }

  span,
  strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    color: #64748b;
    font-size: 12px;
  }

  strong {
    margin-top: 6px;
    color: #0f172a;
  }
}

.sku-strip span {
  padding: 6px 10px;
  color: #475467;
  border-radius: 999px;
  background: #f1f5f9;
}

.card-actions {
  justify-content: flex-end;
}

.empty-state {
  min-height: 280px;
  border: 1px dashed #cbd5e1;
  border-radius: 28px;
  background: rgb(255 255 255 / 76%);
}

@media (max-width: 1180px) {
  .metric-grid,
  .goods-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filter-card,
  .goods-card {
    grid-template-columns: 1fr;
  }

  .goods-image {
    width: 100%;
    height: 86px;
  }
}

@media (max-width: 760px) {
  .goods-hero,
  .goods-title {
    flex-direction: column;
    align-items: stretch;
  }

  .metric-grid,
  .goods-stats {
    grid-template-columns: 1fr;
  }
}
</style>
