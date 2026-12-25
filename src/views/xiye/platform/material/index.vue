<template>
  <div class="business-center">
    <BusinessTabs :tabs="allowedTabs" :active-key="activeTab?.key || ''" label="素材库导航" />
    <component :is="activeTab.component" v-if="activeTab?.component" />
  </div>
</template>

<script setup lang="ts">
import BusinessTabs from '@/views/xiye/components/BusinessTabs.vue';
import { useBusinessTabs, type BusinessTabDefinition } from '@/views/xiye/components/businessTabs';
import PoseLibrary from './pose/index.vue';
import OutfitLibrary from './outfit/index.vue';
import BodyTemplateLibrary from './body/index.vue';
import StylingLibrary from './styling/index.vue';
import StylingPlans from './plans/index.vue';
import MaterialDictionary from './dictionary/index.vue';
import MaterialGeneration from './generation/index.vue';
import MaterialImports from './import/index.vue';

const tabs: BusinessTabDefinition[] = [
  { key: 'pose', label: '姿势库', path: '/xiye-platform/material/pose', permission: 'xiye:material:list', component: PoseLibrary },
  { key: 'outfit', label: '服装库', path: '/xiye-platform/material/outfit', permission: 'xiye:material:list', component: OutfitLibrary },
  { key: 'body', label: '身材模板', path: '/xiye-platform/material/body', permission: 'xiye:bodyTemplate:list', component: BodyTemplateLibrary },
  { key: 'styling', label: '妆造库', path: '/xiye-platform/material/styling', permission: 'xiye:material:list', component: StylingLibrary },
  { key: 'plans', label: '造型方案', path: '/xiye-platform/material/plans', permission: 'xiye:stylingPlan:list', component: StylingPlans },
  { key: 'dictionary', label: '分类与标签', path: '/xiye-platform/material/dictionary', permission: 'xiye:material:dictionary', component: MaterialDictionary },
  { key: 'generation', label: 'AI 批量生成', path: '/xiye-platform/material/generation', permission: 'xiye:material:generate', component: MaterialGeneration },
  { key: 'imports', label: '导入记录', path: '/xiye-platform/material/imports', permission: 'xiye:material:import', component: MaterialImports }
];

const { allowedTabs, activeTab } = useBusinessTabs(tabs);
</script>
