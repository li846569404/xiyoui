<template>
  <div class="platform-page">
    <section class="page-hero">
      <div>
        <p>AI 额度记录</p>
        <h1>额度变动流水</h1>
      </div>
    </section>
    <section class="filter-card refined-filter">
      <el-input v-model="query.merchantName" clearable placeholder="商户名称" @keyup.enter="handleQuery" />
      <el-select v-model="query.changeType" clearable placeholder="变动类型">
        <el-option label="手动赠送" value="grant" />
        <el-option label="手动扣减" value="deduct" />
        <el-option label="识别消耗" value="consume" />
        <el-option label="套餐发放" value="package" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>
    <section v-loading="loading" class="simple-list">
      <article v-for="item in records" :key="item.recordId" class="simple-row">
        <div>
          <strong>{{ item.merchantName || item.tenantId }} · {{ typeLabel(item.changeType) }}</strong>
          <span>{{ item.beforeAmount }} → {{ item.afterAmount }} · {{ item.operatorName || '-' }} · {{ item.createTime }}</span>
          <span>{{ item.remark }}</span>
        </div>
        <el-tag :type="item.changeAmount > 0 ? 'success' : 'warning'" effect="light">{{ item.changeAmount > 0 ? `+${item.changeAmount}` : item.changeAmount }}</el-tag>
      </article>
      <PlatformEmptyState v-if="!loading && !records.length" title="暂无额度流水" description="赠送、扣减或后续 AI 识别消耗会写入这里。" />
    </section>
    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
  </div>
</template>

<script setup lang="ts">
import { listAiQuotaRecord } from '@/api/xiye/platform/ai-quota';
import type { AiQuotaRecordQuery, AiQuotaRecordVO } from '@/api/xiye/platform/ai-quota/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';

const route = useRoute();
const loading = ref(false);
const total = ref(0);
const records = ref<AiQuotaRecordVO[]>([]);
const query = reactive<AiQuotaRecordQuery>({
  pageNum: 1,
  pageSize: 10,
  tenantId: route.params.merchantId === 'all' ? '' : (route.params.merchantId as string),
  merchantName: '',
  changeType: ''
});
const getList = async () => {
  loading.value = true;
  try {
    const res = await listAiQuotaRecord(query);
    records.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};
const handleQuery = () => {
  query.pageNum = 1;
  getList();
};
const resetQuery = () => {
  query.merchantName = '';
  query.changeType = '';
  handleQuery();
};
const typeLabel = (type: string) => ({ grant: '手动赠送', deduct: '手动扣减', consume: '识别消耗', package: '套餐发放' })[type] || type;

onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: minmax(220px, 1fr) 180px auto auto;
}

@media (max-width: 760px) {
  .refined-filter {
    grid-template-columns: 1fr;
  }
}
</style>
