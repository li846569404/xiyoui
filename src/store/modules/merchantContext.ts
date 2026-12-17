import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { getMerchantContext, listMyStores } from '@/api/xiye/merchant/context';
import type { MerchantContextVO, MerchantStoreVO } from '@/api/xiye/merchant/context/types';

const ALL_STORE_VALUE = 'all';

export const useMerchantContextStore = defineStore('merchantContext', () => {
  const context = ref<MerchantContextVO>();
  const stores = ref<MerchantStoreVO[]>([]);
  const currentStoreValue = ref<string | number>('');
  const loading = ref(false);

  const canAllStore = computed(() => Boolean(context.value?.canAllStore));
  const currentStoreId = computed(() => (currentStoreValue.value === ALL_STORE_VALUE ? undefined : currentStoreValue.value));
  const allStore = computed(() => currentStoreValue.value === ALL_STORE_VALUE);
  const currentStore = computed(() => stores.value.find((item) => String(item.storeId) === String(currentStoreValue.value)));
  const getStoreCacheKey = (ctx?: MerchantContextVO) => {
    const target = ctx || context.value;
    if (!target?.tenantId || !target?.userId) {
      return '';
    }
    return `xiyo-current-store-id:${target.tenantId}:${target.userId}`;
  };
  const currentStoreName = computed(() => {
    if (allStore.value) {
      return '全部门店';
    }
    return currentStore.value?.storeName || context.value?.currentStoreName || '';
  });

  const normalizeStoreValue = (value?: string | number) => {
    if (value === ALL_STORE_VALUE && canAllStore.value) {
      return ALL_STORE_VALUE;
    }
    const matched = stores.value.find((item) => String(item.storeId) === String(value));
    if (matched) {
      return matched.storeId;
    }
    return context.value?.currentStoreId || stores.value[0]?.storeId || '';
  };

  const setCurrentStore = (value: string | number) => {
    currentStoreValue.value = normalizeStoreValue(value);
    const storeCacheKey = getStoreCacheKey();
    if (currentStoreValue.value && storeCacheKey) {
      localStorage.setItem(storeCacheKey, String(currentStoreValue.value));
    }
  };

  const refreshStores = async () => {
    const res = await listMyStores();
    stores.value = res.data || [];
    const storeCacheKey = getStoreCacheKey();
    setCurrentStore(currentStoreValue.value || (storeCacheKey ? localStorage.getItem(storeCacheKey) : '') || context.value?.currentStoreId || '');
  };

  const loadContext = async () => {
    loading.value = true;
    try {
      const res = await getMerchantContext();
      context.value = res.data;
      stores.value = res.data?.stores || [];
      const storeCacheKey = getStoreCacheKey(res.data);
      const storedValue = storeCacheKey ? localStorage.getItem(storeCacheKey) || undefined : undefined;
      currentStoreValue.value = normalizeStoreValue(storedValue || res.data?.currentStoreId);
      if (currentStoreValue.value && storeCacheKey) {
        localStorage.setItem(storeCacheKey, String(currentStoreValue.value));
      }
    } finally {
      loading.value = false;
    }
  };

  const reset = () => {
    const storeCacheKey = getStoreCacheKey();
    context.value = undefined;
    stores.value = [];
    currentStoreValue.value = '';
    if (storeCacheKey) {
      localStorage.removeItem(storeCacheKey);
    }
  };

  return {
    context,
    stores,
    loading,
    canAllStore,
    allStore,
    currentStoreId,
    currentStoreName,
    currentStoreValue,
    loadContext,
    refreshStores,
    setCurrentStore,
    reset
  };
});
