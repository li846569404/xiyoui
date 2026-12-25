<template>
  <div class="business-center">
    <BusinessTabs :tabs="allowedTabs" :active-key="activeTab?.key || ''" label="商户管理导航" />
    <component :is="activeTab.component" v-if="activeTab?.component" />
  </div>
</template>

<script setup lang="ts">
import BusinessTabs from '@/views/xiye/components/BusinessTabs.vue';
import { useBusinessTabs, type BusinessTabDefinition } from '@/views/xiye/components/businessTabs';
import MerchantList from './index.vue';
import StoreList from '../store/index.vue';
import StaffList from '../staff/index.vue';
import PackageList from '../package/index.vue';
import BenefitList from '../benefit/index.vue';
import AiQuotaList from '../ai-quota/index.vue';

const tabs: BusinessTabDefinition[] = [
  { key: 'list', label: '商户列表', path: '/xiye-platform/merchant', permission: 'xiye:platformMerchant:list', component: MerchantList },
  { key: 'stores', label: '门店查询', path: '/xiye-platform/merchant/stores', permission: 'xiye:platformStore:list', component: StoreList },
  { key: 'staff', label: '员工查询', path: '/xiye-platform/merchant/staff', permission: 'xiye:platform:staff:list', component: StaffList },
  { key: 'packages', label: '套餐管理', path: '/xiye-platform/merchant/packages', permission: 'xiye:platformPackage:list', component: PackageList },
  { key: 'benefits', label: '套餐权益', path: '/xiye-platform/merchant/benefits', permission: 'xiye:platformEntitlement:list', component: BenefitList },
  { key: 'quota', label: 'AI 额度', path: '/xiye-platform/merchant/quota', permission: 'xiye:platformAiQuota:list', component: AiQuotaList }
];

const { allowedTabs, activeTab } = useBusinessTabs(tabs);
</script>
