<template>
  <div class="business-center">
    <BusinessTabs :tabs="allowedTabs" :active-key="activeTab?.key || ''" label="商品管理导航" />
    <component :is="activeTab.component" v-if="activeTab?.component" />
  </div>
</template>

<script setup lang="ts">
import BusinessTabs from '@/views/xiye/components/BusinessTabs.vue';
import { useBusinessTabs, type BusinessTabDefinition } from '@/views/xiye/components/businessTabs';
import GoodsList from './index.vue';
import GoodsCategory from './category.vue';
import GoodsStock from './stock.vue';
import StockFlow from './flow.vue';
import StockWarning from './warning.vue';
import AiInbound from '../ai-inbound/index.vue';
import AiHistory from '../ai-inbound/history.vue';

const tabs: BusinessTabDefinition[] = [
  { key: 'list', label: '商品列表', path: '/xiye/goods', component: GoodsList },
  { key: 'category', label: '商品分类', path: '/xiye/goods/category', component: GoodsCategory },
  { key: 'stock', label: 'SKU 与库存', path: '/xiye/goods/stock', component: GoodsStock },
  { key: 'flow', label: '库存流水', path: '/xiye/goods/flow', component: StockFlow },
  { key: 'warning', label: '库存预警', path: '/xiye/goods/warning', component: StockWarning },
  { key: 'inbound', label: 'AI 入库', path: '/xiye/goods/ai-inbound', component: AiInbound },
  { key: 'history', label: '识别历史', path: '/xiye/goods/ai-history', component: AiHistory }
];

const { allowedTabs, activeTab } = useBusinessTabs(tabs);
</script>
