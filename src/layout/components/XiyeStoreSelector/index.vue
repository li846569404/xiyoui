<template>
  <div v-if="visible" class="xiye-store-selector">
    <span class="selector-dot"></span>
    <el-select
      v-model="merchantContext.currentStoreValue"
      class="selector-input"
      :loading="merchantContext.loading"
      placeholder="选择门店"
      size="default"
      teleported
      @change="handleChange"
    >
      <el-option v-if="merchantContext.canAllStore" label="全部门店" value="all" />
      <el-option v-for="store in merchantContext.stores" :key="store.storeId" :label="store.storeName" :value="store.storeId" />
    </el-select>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const route = useRoute();
const merchantContext = useMerchantContextStore();

const visible = computed(() => route.path.startsWith('/xiye/') && !route.path.startsWith('/xiye-platform'));

onMounted(() => {
  if (visible.value && !merchantContext.context) {
    merchantContext.loadContext().catch(() => {
      // 非商户账号或未完成绑定时，保持顶部不阻塞主界面。
    });
  }
});

watch(
  visible,
  (value) => {
    if (value && !merchantContext.context) {
      merchantContext.loadContext().catch(() => undefined);
    }
  }
);

const handleChange = (value: string | number) => {
  merchantContext.setCurrentStore(value);
};
</script>

<style scoped lang="scss">
.xiye-store-selector {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 10px;
  margin-right: 10px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.selector-dot {
  flex: 0 0 8px;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #12b76a;
  box-shadow: 0 0 0 4px rgba(18, 183, 106, 0.1);
}

.selector-input {
  width: 148px;
}

:deep(.el-select__wrapper) {
  min-height: 30px;
  padding: 0 6px;
  background: transparent;
  border-radius: 14px;
  box-shadow: none;
}

@media (max-width: 980px) {
  .xiye-store-selector {
    display: none;
  }
}
</style>
