<template>
  <div class="flow-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">库存流水</span>
        <h1>库存变化记录</h1>
        <p>展示真实库存领域服务生成的入库、出库和调整流水。</p>
      </div>
      <el-button round icon="Back" @click="router.push('/xiye/goods')">返回商品</el-button>
    </section>

    <section class="filter-card">
      <el-input v-model="query.keyword" size="large" clearable prefix-icon="Search" placeholder="搜索商品 / 款号 / 条码 / 单号" @keyup.enter="handleQuery" />
      <el-button type="primary" size="large" round @click="handleQuery">查询</el-button>
      <el-button size="large" round @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="flow-list">
      <article v-for="flow in flows" :key="flow.logId" class="flow-card">
        <div class="flow-title">
          <div>
            <strong>{{ flow.goodsName || '商品信息已变更' }}</strong>
            <span>{{ flow.styleNo || '-' }} · {{ flow.skuCode || '-' }} · {{ flow.barcode || '-' }}</span>
          </div>
          <el-tag :type="flowTagType(flow.flowType)" effect="light">{{ flowTypeName(flow.flowType) }}</el-tag>
        </div>
        <div class="flow-grid">
          <div><span>变动前</span><strong>{{ flow.beforeQty || 0 }}</strong></div>
          <div><span>变动数量</span><strong :class="{ plus: (flow.changeQty || 0) > 0, minus: (flow.changeQty || 0) < 0 }">{{ (flow.changeQty || 0) > 0 ? '+' : '' }}{{ flow.changeQty || 0 }}</strong></div>
          <div><span>变动后</span><strong>{{ flow.afterQty || 0 }}</strong></div>
          <div><span>关联单据</span><strong>{{ flow.bizNo || '-' }}</strong></div>
          <div><span>门店</span><strong>{{ flow.storeName || '-' }}</strong></div>
          <div><span>操作时间</span><strong>{{ parseTime(flow.createTime) || '-' }}</strong></div>
        </div>
        <p>{{ flow.remark || '库存服务自动生成流水' }}</p>
      </article>

      <el-empty v-if="!loading && flows.length === 0" description="暂无真实库存流水" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
  </div>
</template>

<script setup name="XiyeGoodsFlow" lang="ts">
import { listMerchantStockLog } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsQuery, MerchantStockLogVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const total = ref(0);
const flows = ref<MerchantStockLogVO[]>([]);

const query = reactive<MerchantGoodsQuery>({
  pageNum: 1,
  pageSize: 10,
  keyword: ''
});

const flowTypeName = (flowType?: string) => {
  const map: Record<string, string> = { in: '入库', out: '出库', adjust: '调整' };
  return map[flowType || ''] || flowType || '-';
};

const flowTagType = (flowType?: string) => {
  if (flowType === 'in') return 'success';
  if (flowType === 'out') return 'warning';
  return 'info';
};

const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await listMerchantStockLog({
      ...query,
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    flows.value = res.data?.rows || [];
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
  Object.assign(query, { pageNum: 1, keyword: '' });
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
.flow-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.filter-card,
.flow-card {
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
  grid-template-columns: minmax(260px, 1fr) auto auto;
  gap: 12px;
  padding: 16px;
  border-radius: 24px;
}

.flow-list {
  display: grid;
  gap: 14px;
}

.flow-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 26px;

  p {
    margin: 0;
    color: #64748b;
  }
}

.flow-title {
  display: flex;
  justify-content: space-between;
  gap: 14px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

.flow-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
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

.plus {
  color: #059669;
}

.minus {
  color: #dc2626;
}

@media (max-width: 1080px) {
  .flow-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .page-head-card,
  .filter-card {
    align-items: stretch;
    flex-direction: column;
    grid-template-columns: 1fr;
    border-radius: 24px;
  }

  .flow-grid {
    grid-template-columns: 1fr;
  }
}
</style>
