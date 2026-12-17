<template>
  <div class="warning-page">
    <section class="page-head-card">
      <div>
        <span class="eyebrow">库存预警</span>
        <h1>需要关注的库存</h1>
        <p>按真实库存和 SKU 预警库存计算低库存、零库存；滞销与补货建议后续接销售模型。</p>
      </div>
      <div class="actions">
        <el-button round icon="Printer" @click="router.push('/xiye/label')">批量打印标签</el-button>
        <el-button round icon="Back" @click="router.push('/xiye/goods')">返回商品</el-button>
      </div>
    </section>

    <section v-loading="loading" class="warning-grid">
      <article v-for="type in warningTypes" :key="type.value" class="warning-panel">
        <div class="panel-title">
          <h2>{{ type.label }}</h2>
          <el-tag effect="light">{{ grouped[type.value].length }} 项</el-tag>
        </div>
        <div class="warning-list">
          <div v-for="item in grouped[type.value]" :key="item.skuId" class="warning-item">
            <strong>{{ item.goodsName || '未命名商品' }}</strong>
            <span>{{ item.styleNo || '-' }} · {{ item.colorName || '默认颜色' }} / {{ item.sizeName || '均码' }} · {{ item.skuCode || '-' }}</span>
            <div>
              <b>库存 {{ item.currentQty || 0 }}</b>
              <b>预警 {{ item.warnStock || 0 }}</b>
            </div>
            <p>{{ item.suggestion }}</p>
            <el-button round @click="router.push(`/xiye/goods/detail/${item.spuId}`)">查看商品详情</el-button>
          </div>
          <el-empty v-if="grouped[type.value].length === 0" :description="`${type.label}暂无数据`" />
        </div>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyeGoodsWarning" lang="ts">
import { listMerchantStockWarning } from '@/api/xiye/merchant/goods';
import type { MerchantStockWarningVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const warnings = ref<MerchantStockWarningVO[]>([]);
const warningTypes = [
  { label: '低库存', value: 'low' },
  { label: '零库存', value: 'zero' }
];

const grouped = computed<Record<string, MerchantStockWarningVO[]>>(() => ({
  low: warnings.value.filter((item) => item.warningType === 'low'),
  zero: warnings.value.filter((item) => item.warningType === 'zero')
}));

const getList = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await listMerchantStockWarning({
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    warnings.value = res.data || [];
  } finally {
    loading.value = false;
  }
};

watch(
  () => [merchantContext.currentStoreValue, merchantContext.context?.tenantId],
  () => {
    if (merchantContext.context) {
      getList();
    }
  }
);

onMounted(getList);
</script>

<style scoped lang="scss">
.warning-page {
  display: grid;
  gap: 18px;
}

.page-head-card,
.warning-panel {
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

.actions {
  display: flex;
  gap: 10px;
}

.warning-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.warning-panel {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 26px;
}

.panel-title {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  h2 {
    margin: 0;
    color: #0f172a;
  }
}

.warning-list {
  display: grid;
  gap: 12px;
}

.warning-item {
  display: grid;
  gap: 8px;
  padding: 14px;
  border-radius: 18px;
  background: #f8fafc;

  strong,
  span {
    display: block;
  }

  span,
  p {
    margin: 0;
    color: #64748b;
  }

  div {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
}

@media (max-width: 880px) {
  .warning-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head-card,
  .actions {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
