<template>
  <div class="business-center settings-center">
    <BusinessTabs :tabs="allowedTabs" :active-key="activeTab?.key || ''" label="系统设置导航" />
    <component :is="activeTab.component" v-if="activeTab?.component" />
  </div>
</template>

<script setup lang="ts">
import BusinessTabs from '@/views/xiye/components/BusinessTabs.vue';
import { useBusinessTabs, type BusinessTabDefinition } from '@/views/xiye/components/businessTabs';
import SystemUser from '@/views/system/user/index.vue';
import SystemRole from '@/views/system/role/index.vue';
import AiConfig from '../ai-config/index.vue';
import WardrobeCategory from '../wardrobe-category/index.vue';
import CityRegion from '../city-region/index.vue';
import HomeBanner from '../banner/index.vue';
import Operlog from '../operlog/index.vue';

const tabs: BusinessTabDefinition[] = [
  { key: 'ai', label: 'AI 接口与提示词', path: '/xiye-platform/settings/ai', permission: 'xiye:platform:aiConfig:query', component: AiConfig },
  { key: 'wardrobe', label: '衣橱类目', path: '/xiye-platform/settings/wardrobe', permission: 'xiye:wardrobeCategory:list', component: WardrobeCategory },
  { key: 'regions', label: '地区配置', path: '/xiye-platform/settings/regions', permission: 'xiye:cityRegion:list', component: CityRegion },
  { key: 'banner', label: '首页轮播', path: '/xiye-platform/settings/banner', permission: 'xiye:homeBanner:list', component: HomeBanner },
  { key: 'users', label: '管理员', path: '/xiye-platform/settings/users', permission: 'system:user:list', component: SystemUser },
  { key: 'roles', label: '角色权限', path: '/xiye-platform/settings/roles', permission: 'system:role:list', component: SystemRole },
  { key: 'logs', label: '操作日志', path: '/xiye-platform/settings/logs', permission: 'monitor:operlog:list', component: Operlog }
];

const { allowedTabs, activeTab } = useBusinessTabs(tabs);
</script>

<style scoped lang="scss">
.settings-center :deep(.panel-kicker) { display: none; }
.settings-center :deep(.app-container) { padding: 0; }
.settings-center :deep(.el-card) { border-radius: 8px; box-shadow: none; }
</style>
