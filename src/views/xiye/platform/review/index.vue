<template>
  <div class="business-center">
    <BusinessTabs :tabs="allowedTabs" :active-key="activeTab?.key || ''" label="审核中心导航" />
    <component :is="activeTab.component" v-if="activeTab?.component" />
  </div>
</template>

<script setup lang="ts">
import BusinessTabs from '@/views/xiye/components/BusinessTabs.vue';
import { useBusinessTabs, type BusinessTabDefinition } from '@/views/xiye/components/businessTabs';
import MaterialReview from '../material/review/index.vue';
import CityReview from '../city-review/index.vue';
import CustomerWardrobe from '../wardrobe/index.vue';
import StylingPlanReview from './StylingPlanReview.vue';

const tabs: BusinessTabDefinition[] = [
  { key: 'material', label: 'AI 素材审核', path: '/xiye-platform/review/material', permission: 'xiye:material:review', component: MaterialReview },
  { key: 'city', label: '同城穿搭审核', path: '/xiye-platform/review/city', permission: 'xiye:platformCity:list', component: CityReview },
  { key: 'styling-plan', label: '造型方案审核', path: '/xiye-platform/review/styling-plan', permission: 'xiye:stylingPlan:review', component: StylingPlanReview },
  { key: 'wardrobe', label: '客户衣橱', path: '/xiye-platform/review/wardrobe', permission: 'xiye:platformWardrobe:list', component: CustomerWardrobe }
];

const { allowedTabs, activeTab } = useBusinessTabs(tabs);
</script>

<style scoped lang="scss">
@media (max-width: 480px) {
  .business-center :deep(.business-tabs) {
    justify-content: space-between;
    gap: 8px;
    padding: 0 10px;
    a { font-size: 12px; }
  }
}
@media (max-width: 350px) {
  .business-center :deep(.business-tabs) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 12px;
    a { justify-content: center; min-height: 36px; }
  }
}
</style>
