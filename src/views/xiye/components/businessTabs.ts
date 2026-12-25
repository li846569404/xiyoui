import type { Component } from 'vue';
import auth from '@/plugins/auth';

export interface BusinessTabDefinition {
  key: string;
  label: string;
  path: string;
  permission?: string;
  roles?: string[];
  component?: Component;
}

export function canAccessBusinessTab(tab: BusinessTabDefinition) {
  return (!tab.permission || auth.hasPermi(tab.permission)) && (!tab.roles?.length || auth.hasRoleOr(tab.roles));
}

export function useBusinessTabs(tabs: BusinessTabDefinition[]) {
  const route = useRoute();
  const router = useRouter();
  const allowedTabs = computed(() => tabs.filter(canAccessBusinessTab));
  const activeTab = computed(() => {
    const key = String(route.meta.tab || tabs[0]?.key || '');
    return allowedTabs.value.find(tab => tab.key === key);
  });

  watchEffect(() => {
    if (!allowedTabs.value.length) {
      router.replace('/401');
      return;
    }
    if (!activeTab.value) {
      router.replace({ path: allowedTabs.value[0].path, query: route.query });
    }
  });

  return { allowedTabs, activeTab };
}
