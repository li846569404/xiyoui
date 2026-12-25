<template>
  <div class="xiye-page goods-page">
    <XiyePageHeader title="商品库存" :description="`当前范围：${merchantContext.currentStoreName || '-'}`">
      <template #actions>
        <el-button icon="CollectionTag" @click="router.push('/xiye/goods/category')">分类管理</el-button>
        <el-button icon="Warning" @click="router.push('/xiye/goods/warning')">库存预警</el-button>
        <el-button icon="Tickets" @click="router.push('/xiye/goods/stock')">SKU 库存</el-button>
        <el-button type="primary" icon="Plus" @click="router.push('/xiye/goods/add')">新增商品</el-button>
      </template>
    </XiyePageHeader>

    <section class="xiye-metrics" aria-label="商品库存摘要">
      <div v-for="item in metrics" :key="item.label" class="xiye-metric">
        <span>{{ item.label }}</span><strong>{{ item.value }}</strong><small>{{ item.tip }}</small>
      </div>
    </section>

    <section class="xiye-filter" aria-label="商品筛选">
      <el-input v-model="query.keyword" class="xiye-filter-keyword" clearable prefix-icon="Search" placeholder="商品名称 / 款号 / 条码" @keyup.enter="handleQuery" />
      <el-select v-model="query.categoryId" clearable placeholder="商品分类">
        <el-option v-for="item in categoryOptions" :key="item.categoryId" :label="item.categoryName" :value="item.categoryId" />
      </el-select>
      <el-select v-model="query.stockStatus" clearable placeholder="库存状态">
        <el-option v-for="item in stockStatuses" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <div class="xiye-filter-actions">
        <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </section>

    <section class="xiye-table-panel">
      <div v-if="loadError" class="xiye-error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="getList">重试</el-button></div>
      <el-table v-loading="loading" :data="goodsList" row-key="spuId">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="xiye-expanded-content">
              <el-table :data="row.skus" size="small" :show-header="true">
                <el-table-column label="SKU 编码" prop="skuCode" min-width="150" />
                <el-table-column label="条码" prop="barcode" min-width="140" />
                <el-table-column label="颜色" min-width="100"><template #default="{ row: sku }">{{ sku.colorName || '默认颜色' }}</template></el-table-column>
                <el-table-column label="尺码" min-width="90"><template #default="{ row: sku }">{{ sku.sizeName || '均码' }}</template></el-table-column>
                <el-table-column label="当前库存" align="right" width="110"><template #default="{ row: sku }">{{ sku.currentQty || 0 }} 件</template></el-table-column>
                <el-table-column label="可用库存" align="right" width="110"><template #default="{ row: sku }">{{ sku.availableQty || 0 }} 件</template></el-table-column>
                <el-table-column label="零售价" align="right" width="110"><template #default="{ row: sku }">¥{{ Number(sku.salePrice || 0).toFixed(2) }}</template></el-table-column>
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品" min-width="260" :fixed="primaryFixed">
          <template #default="{ row }">
            <div class="xiye-primary-cell">
              <el-image v-if="directImage(row.mainImage)" class="xiye-sku-image" :src="directImage(row.mainImage)" fit="cover" lazy />
              <div v-else class="xiye-sku-image goods-placeholder"><el-icon><Goods /></el-icon></div>
              <div>
                <strong :title="row.goodsName">{{ row.goodsName || '未命名商品' }}</strong>
                <span>{{ row.styleNo || '-' }} · {{ row.categoryName || '未分类' }} · {{ row.brand || '无品牌' }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="总库存" align="right" width="100"><template #default="{ row }"><span class="xiye-number">{{ row.totalStock || 0 }} 件</span></template></el-table-column>
        <el-table-column label="可用库存" align="right" width="110"><template #default="{ row }"><span class="xiye-number">{{ row.availableStock || 0 }} 件</span></template></el-table-column>
        <el-table-column label="SKU" prop="skuCount" align="right" width="80" />
        <el-table-column label="零售价" align="right" min-width="140"><template #default="{ row }"><span class="xiye-number">{{ priceRange(row.minSalePrice, row.maxSalePrice) }}</span></template></el-table-column>
        <el-table-column label="吊牌价" align="right" min-width="140"><template #default="{ row }"><span class="xiye-number">{{ priceRange(row.minTagPrice, row.maxTagPrice) }}</span></template></el-table-column>
        <el-table-column label="库存状态" width="100" align="center">
          <template #default="{ row }"><el-tag :type="statusType(row.stockStatus)" effect="light">{{ stockStatusName(row.stockStatus) }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="190" :fixed="actionFixed" align="right">
          <template #default="{ row }">
            <div class="xiye-row-actions">
              <el-button link type="primary" @click="router.push(`/xiye/goods/detail/${row.spuId}`)">详情</el-button>
              <el-button link type="primary" @click="router.push(`/xiye/goods/edit/${row.spuId}`)">编辑</el-button>
              <el-dropdown trigger="click" @command="(command: string) => handleGoodsCommand(command, row as MerchantGoodsVO)">
                <el-button link type="primary">更多<el-icon><ArrowDown /></el-icon></el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :command="row.status === 'disabled' ? 'enable' : 'disable'">{{ row.status === 'disabled' ? '启用商品' : '停用商品' }}</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无商品，请新增商品或完成 AI 确认入库" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>
  </div>
</template>

<script setup name="XiyeGoods" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { changeMerchantGoodsStatus, listMerchantGoods, listMerchantGoodsCategory } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsCategoryVO, MerchantGoodsQuery, MerchantGoodsVO } from '@/api/xiye/merchant/goods/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const merchantContext = useMerchantContextStore();
const { primaryFixed, actionFixed } = useResponsiveTable();
const loading = ref(false);
const loadError = ref('');
const total = ref(0);
const goodsList = ref<MerchantGoodsVO[]>([]);
const categoryOptions = ref<MerchantGoodsCategoryVO[]>([]);

const query = reactive<MerchantGoodsQuery>({ pageNum: 1, pageSize: 10, keyword: '', categoryId: undefined, stockStatus: '' });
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
    { label: '商品款数', value: `${total.value}`, tip: '全部结果' },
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
const stockStatusName = (status: string) => stockStatuses.find(item => item.value === status)?.label || status || '正常';
const directImage = (value?: string | number) => {
  const image = String(value || '');
  return /^(https?:|data:image|blob:)/.test(image) ? image : '';
};
const priceRange = (min?: number, max?: number) => {
  if (min == null && max == null) return '-';
  if (min === max || max == null) return `¥${Number(min || 0).toFixed(2)}`;
  return `¥${Number(min || 0).toFixed(2)}–${Number(max).toFixed(2)}`;
};

const getList = async () => {
  loading.value = true;
  loadError.value = '';
  try {
    if (!merchantContext.context) await merchantContext.loadContext();
    const res = await listMerchantGoods({ ...query, storeId: merchantContext.currentStoreId, allStore: merchantContext.allStore });
    goodsList.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '商品加载失败，请重试';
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
const handleGoodsCommand = (_command: string, goods: MerchantGoodsVO) => {
  toggleGoodsStatus(goods);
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
@use '../shared-page.scss';

.xiye-row-actions {
  justify-content: flex-end;

  .el-button + .el-button {
    margin-left: 0;
  }
}

.goods-placeholder {
  display: grid;
  place-items: center;
  color: #98a0aa;
}
</style>
