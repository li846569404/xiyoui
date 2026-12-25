<template>
  <div class="xiye-page">
    <XiyePageHeader title="店铺信息" description="当前账号关联的真实商户与门店范围。">
      <template #actions><el-button icon="Refresh" :loading="loading" @click="load">刷新</el-button></template>
    </XiyePageHeader>
    <div v-if="error" class="xiye-error-state" role="alert"><span>{{ error }}</span><el-button size="small" @click="load">重试</el-button></div>
    <section v-if="context.context" class="profile-panel">
      <dl>
        <div><dt>商户名称</dt><dd>{{ context.context.merchantName }}</dd></div>
        <div><dt>商户标识</dt><dd>{{ context.context.tenantId }}</dd></div>
        <div><dt>当前门店</dt><dd>{{ context.currentStoreName }}</dd></div>
        <div><dt>当前角色</dt><dd>{{ roleLabel }}</dd></div>
        <div><dt>门店数据范围</dt><dd>{{ context.context.canAllStore ? '全部授权门店' : '当前绑定门店' }}</dd></div>
      </dl>
    </section>
    <section class="xiye-table-panel">
      <el-table :data="context.context?.stores || []" row-key="storeId">
        <el-table-column label="门店名称" prop="storeName" min-width="180" />
        <el-table-column label="门店编码" prop="storeCode" min-width="140" />
        <el-table-column label="联系人" prop="contactName" width="130" />
        <el-table-column label="联系电话" prop="contactPhone" width="150" />
        <el-table-column label="地址" prop="address" min-width="220" show-overflow-tooltip />
        <el-table-column label="默认门店" width="100" align="center">
          <template #default="{ row }"><el-tag size="small" :type="row.isDefault === 'Y' ? 'success' : 'info'">{{ row.isDefault === 'Y' ? '是' : '否' }}</el-tag></template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import XiyePageHeader from '../components/XiyePageHeader.vue';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const context = useMerchantContextStore();
const loading = ref(false);
const error = ref('');
const roleLabel = computed(() => ({ owner: '老板', manager: '店长', cashier: '收银员', warehouse: '仓管', clerk: '店员', staff: '店员' })[context.context?.staffRole || ''] || context.context?.staffRole || '-');

async function load() {
  loading.value = true;
  error.value = '';
  try {
    await context.loadContext();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '店铺信息加载失败';
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.profile-panel { padding: 8px 20px; background: #fff; border: 1px solid var(--ootd-border); border-radius: 8px; }
dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 0; }
dl div { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--ootd-border); }
dt { color: var(--ootd-muted); }
dd { margin: 0; color: var(--ootd-text); font-weight: 500; word-break: break-all; }
@media (max-width: 760px) { dl { grid-template-columns: 1fr; } }
</style>
