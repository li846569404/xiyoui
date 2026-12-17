<template>
  <div class="sku-page">
    <section class="sku-card" v-loading="loading">
      <div class="page-head">
        <div>
          <span class="eyebrow">SKU 颜色尺码编辑</span>
          <h1>{{ goods?.goodsName || '商品 SKU 维护' }}</h1>
          <p>批量生成颜色尺码组合，并把价格、预警库存保存到真实商品 SKU 数据中。</p>
        </div>
        <el-button round icon="Back" @click="router.push(goods ? `/xiye/goods/detail/${goods.spuId}` : '/xiye/goods')">返回</el-button>
      </div>

      <div class="editor-grid">
        <section class="editor-panel">
          <h2>规格生成</h2>
          <el-form label-position="top">
            <el-form-item label="颜色，使用逗号分隔">
              <el-input v-model="colorText" placeholder="奶白, 黑色, 浅蓝" />
            </el-form-item>
            <el-form-item label="尺码，使用逗号分隔">
              <el-input v-model="sizeText" placeholder="S, M, L" />
            </el-form-item>
            <el-button class="primary-action" type="primary" round icon="Grid" @click="generateSkus">自动生成 SKU</el-button>
          </el-form>
        </section>

        <section class="editor-panel">
          <h2>批量设置</h2>
          <div class="batch-grid">
            <el-input-number v-model="batch.costPrice" :min="0" controls-position="right" :precision="2" placeholder="成本价" />
            <el-input-number v-model="batch.salePrice" :min="0" controls-position="right" :precision="2" placeholder="零售价" />
            <el-input-number v-model="batch.tagPrice" :min="0" controls-position="right" :precision="2" placeholder="吊牌价" />
            <el-input-number v-model="batch.warnStock" :min="0" controls-position="right" placeholder="预警库存" />
          </div>
          <el-button round icon="SetUp" @click="applyBatch">应用到全部 SKU</el-button>
        </section>
      </div>

      <section class="result-panel">
        <div class="panel-head">
          <h2>已生成 SKU</h2>
          <el-button type="primary" round :loading="saving" @click="save">保存 SKU 设置</el-button>
        </div>
        <div v-if="skuRows.length" class="sku-edit-list">
          <article v-for="sku in skuRows" :key="sku.localKey">
            <div class="spec-main">
              <strong>{{ sku.colorName }} / {{ sku.sizeName }}</strong>
              <span>{{ sku.skuCode || '保存后生成' }} · {{ sku.barcode || '保存后生成条码' }}</span>
            </div>
            <div class="sku-fields">
              <el-input-number v-model="sku.costPrice" :min="0" :precision="2" controls-position="right" />
              <el-input-number v-model="sku.salePrice" :min="0" :precision="2" controls-position="right" />
              <el-input-number v-model="sku.tagPrice" :min="0" :precision="2" controls-position="right" />
              <el-input-number v-model="sku.warnStock" :min="0" controls-position="right" />
            </div>
            <div class="sku-side">
              <el-tag :type="sku.status === 'disabled' ? 'danger' : 'success'" effect="light">
                {{ sku.status === 'disabled' ? '停用' : '正常' }}
              </el-tag>
              <span class="qty-tip">当前库存 {{ sku.currentQty || 0 }} / 锁定 {{ sku.lockedQty || 0 }}</span>
            </div>
          </article>
        </div>
        <el-empty v-else description="先输入颜色和尺码，或从已有 SKU 开始维护" />
      </section>
    </section>
  </div>
</template>

<script setup name="XiyeGoodsSku" lang="ts">
import { ElMessage } from 'element-plus';
import { getMerchantGoods, saveMerchantGoodsSku } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsSkuSaveForm, MerchantGoodsVO } from '@/api/xiye/merchant/goods/types';

interface EditableSkuRow {
  localKey: string;
  skuId?: string | number;
  skuCode?: string;
  barcode?: string;
  colorName: string;
  sizeName: string;
  costPrice: number;
  salePrice: number;
  tagPrice: number;
  warnStock: number;
  currentQty?: number;
  lockedQty?: number;
  status: string;
}

const route = useRoute();
const router = useRouter();

const goodsId = computed(() => route.params.goodsId as string);
const loading = ref(false);
const saving = ref(false);
const goods = ref<MerchantGoodsVO>();
const colorText = ref('');
const sizeText = ref('');
const skuRows = ref<EditableSkuRow[]>([]);
const batch = reactive({ costPrice: 0, salePrice: 0, tagPrice: 0, warnStock: 0 });

const toEditableSku = (sku: MerchantGoodsVO['skus'][number]): EditableSkuRow => ({
  localKey: String(sku.skuId || `${sku.colorName || '默认颜色'}-${sku.sizeName || '均码'}`),
  skuId: sku.skuId,
  skuCode: sku.skuCode,
  barcode: sku.barcode,
  colorName: sku.colorName || '默认颜色',
  sizeName: sku.sizeName || '均码',
  costPrice: Number(sku.costPrice || 0),
  salePrice: Number(sku.salePrice || 0),
  tagPrice: Number(sku.tagPrice || 0),
  warnStock: Number(sku.warnStock || 0),
  currentQty: sku.currentQty || 0,
  lockedQty: sku.lockedQty || 0,
  status: sku.status || 'normal'
});

const syncSpecText = () => {
  const colors = Array.from(new Set(skuRows.value.map((item) => item.colorName).filter(Boolean)));
  const sizes = Array.from(new Set(skuRows.value.map((item) => item.sizeName).filter(Boolean)));
  colorText.value = colors.join(', ');
  sizeText.value = sizes.join(', ');
};

const loadDetail = async () => {
  loading.value = true;
  try {
    const res = await getMerchantGoods(goodsId.value, {});
    goods.value = res.data;
    skuRows.value = (res.data?.skus || []).map(toEditableSku);
    syncSpecText();
  } finally {
    loading.value = false;
  }
};

const generateSkus = () => {
  const colors = colorText.value.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
  const sizes = sizeText.value.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
  if (!colors.length || !sizes.length) {
    ElMessage.warning('请先填写颜色和尺码');
    return;
  }
  const existingMap = new Map(skuRows.value.map((item) => [`${item.colorName}##${item.sizeName}`, item] as const));
  skuRows.value = colors.flatMap((color) =>
    sizes.map((size) => {
      const key = `${color}##${size}`;
      const existing = existingMap.get(key);
      if (existing) {
        return existing;
      }
      return {
        localKey: `new-${key}`,
        colorName: color,
        sizeName: size,
        costPrice: batch.costPrice,
        salePrice: batch.salePrice,
        tagPrice: batch.tagPrice,
        warnStock: batch.warnStock,
        status: 'normal',
        currentQty: 0,
        lockedQty: 0
      } satisfies EditableSkuRow;
    })
  );
  ElMessage.success('颜色尺码组合已生成');
};

const applyBatch = () => {
  skuRows.value = skuRows.value.map((sku) => ({
    ...sku,
    costPrice: batch.costPrice,
    salePrice: batch.salePrice,
    tagPrice: batch.tagPrice,
    warnStock: batch.warnStock
  }));
  ElMessage.success('已批量设置价格与预警库存');
};

const save = async () => {
  if (!skuRows.value.length) {
    ElMessage.warning('请至少维护一个 SKU');
    return;
  }
  const payload: MerchantGoodsSkuSaveForm = {
    skuList: skuRows.value.map((item) => ({
      skuId: item.skuId,
      colorName: item.colorName,
      sizeName: item.sizeName,
      costPrice: item.costPrice,
      salePrice: item.salePrice,
      tagPrice: item.tagPrice,
      warnStock: item.warnStock,
      status: item.status
    }))
  };
  saving.value = true;
  try {
    await saveMerchantGoodsSku(goodsId.value, payload);
    ElMessage.success('SKU 设置已保存');
    router.push(`/xiye/goods/detail/${goodsId.value}`);
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadDetail();
});
</script>

<style scoped lang="scss">
.sku-page {
  display: grid;
}

.sku-card,
.editor-panel,
.result-panel {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.sku-card {
  display: grid;
  gap: 18px;
  padding: 24px;
  border-radius: 30px;
}

.page-head,
.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
}

.page-head h1,
.page-head p,
.editor-panel h2,
.panel-head h2 {
  margin: 0;
}

.page-head h1,
.editor-panel h2,
.panel-head h2 {
  color: #0f172a;
}

.page-head p,
.eyebrow {
  color: #64748b;
}

.editor-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.editor-panel,
.result-panel {
  display: grid;
  gap: 16px;
  padding: 18px;
  border-radius: 24px;
}

.batch-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

:deep(.el-input-number) {
  width: 100%;
}

.sku-edit-list {
  display: grid;
  gap: 12px;

  article {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr) 180px;
    gap: 12px;
    align-items: center;
    padding: 14px;
    border-radius: 18px;
    background: #f8fafc;
  }
}

.spec-main {
  display: grid;
  gap: 6px;

  strong {
    color: #0f172a;
  }

  span {
    color: #64748b;
    font-size: 13px;
  }
}

.sku-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.sku-side {
  display: grid;
  justify-items: end;
  gap: 8px;
}

.qty-tip {
  color: #64748b;
  font-size: 12px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

@media (max-width: 1080px) {
  .editor-grid,
  .sku-edit-list article,
  .sku-fields {
    grid-template-columns: 1fr;
  }

  .sku-side {
    justify-items: start;
  }
}

@media (max-width: 680px) {
  .sku-card {
    padding: 18px;
    border-radius: 24px;
  }

  .page-head,
  .panel-head {
    align-items: stretch;
    flex-direction: column;
  }

  .batch-grid {
    grid-template-columns: 1fr;
  }
}
</style>
