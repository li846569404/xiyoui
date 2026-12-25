<template>
  <div class="business-center">
    <BusinessTabs :tabs="allowedTabs" :active-key="activeTab?.key || ''" label="店铺管理导航" />
    <component :is="activeTab.component" v-if="activeTab?.component" />
  </div>
</template>

<script setup lang="ts">
import BusinessTabs from '@/views/xiye/components/BusinessTabs.vue';
import { useBusinessTabs, type BusinessTabDefinition } from '@/views/xiye/components/businessTabs';
import StoreManagement from '../store/index.vue';
import StaffManagement from '../staff/index.vue';
import ShopProfile from './profile.vue';

const ownerRoles = ['xiyo_owner'];
const tabs: BusinessTabDefinition[] = [
  { key: 'stores', label: '门店管理', path: '/xiye/shop/stores', roles: ownerRoles, component: StoreManagement },
  { key: 'staff', label: '员工管理', path: '/xiye/shop/staff', roles: ownerRoles, component: StaffManagement },
  { key: 'profile', label: '店铺信息', path: '/xiye/shop/profile', component: ShopProfile }
];

const { allowedTabs, activeTab } = useBusinessTabs(tabs);
</script>
