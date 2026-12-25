<template>
  <div class="platform-page merchant-detail-page">
    <PlatformPageHeader :title="merchant?.merchantName || '商户详情'" :description="merchant ? `${merchant.contactName || '-'} · ${merchant.contactPhone || '-'} · ${merchant.tenantId}` : '读取商户真实档案。'">
      <template #meta>
        <PlatformStatusTag v-if="merchant" :status="statusLabel(merchant.status)" />
        <span v-if="merchant" class="summary-pill">{{ merchant.packageName || '未配置套餐' }}</span>
      </template>
      <template #actions>
        <el-button icon="Refresh" :loading="loading" @click="refresh">刷新</el-button>
        <el-button v-if="merchant" v-hasPermi="['xiye:platformMerchant:edit']" @click="router.push(`/xiye-platform/merchant/edit/${merchant.id}`)">编辑商户</el-button>
      </template>
    </PlatformPageHeader>

    <div v-if="loadError" class="error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="refresh">重试</el-button></div>

    <template v-if="merchant">
      <section class="metric-strip">
        <div><span>门店</span><strong>{{ merchant.usedStoreCount || 0 }} / {{ formatLimit(merchant.storeLimit) }}</strong></div>
        <div><span>员工</span><strong>{{ merchant.usedStaffCount || 0 }} / {{ formatLimit(merchant.staffLimit) }}</strong></div>
        <div><span>AI 剩余额度</span><strong>{{ merchant.aiRemainQuota || 0 }}</strong></div>
        <div><span>套餐到期</span><strong class="date-value">{{ formatDate(merchant.expireTime) }}</strong></div>
      </section>

      <section class="content-card detail-card">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="account">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="商户标识">{{ merchant.tenantId }}</el-descriptions-item>
              <el-descriptions-item label="商户状态">{{ statusLabel(merchant.status) }}</el-descriptions-item>
              <el-descriptions-item label="联系人">{{ merchant.contactName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="手机号">{{ merchant.contactPhone || '-' }}</el-descriptions-item>
              <el-descriptions-item label="老板账号">{{ merchant.ownerUsername || '-' }}</el-descriptions-item>
              <el-descriptions-item label="老板用户 ID">{{ merchant.ownerUserId || '-' }}</el-descriptions-item>
              <el-descriptions-item label="默认门店">{{ merchant.defaultStoreName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ formatDate(merchant.createTime) }}</el-descriptions-item>
              <el-descriptions-item label="当前套餐">{{ merchant.packageName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="AI 额度">已用 {{ merchant.aiUsedQuota || 0 }} / 总计 {{ merchant.aiQuota || 0 }}</el-descriptions-item>
              <el-descriptions-item label="备注" :span="2">{{ merchant.remark || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>
          <el-tab-pane v-hasPermi="['xiye:platformStore:list']" label="门店" name="stores" lazy>
            <StoreList embedded :merchant-name="merchant.merchantName" />
          </el-tab-pane>
          <el-tab-pane v-hasPermi="['xiye:platform:staff:list']" label="员工" name="staff" lazy>
            <StaffList embedded :tenant-id="merchant.tenantId" />
          </el-tab-pane>
          <el-tab-pane v-hasPermi="['xiye:platformEntitlement:list']" label="套餐权益" name="benefits" lazy>
            <BenefitList embedded :merchant-name="merchant.merchantName" />
          </el-tab-pane>
          <el-tab-pane v-hasPermi="['xiye:platformAiQuota:query']" label="AI 额度记录" name="quota" lazy>
            <QuotaRecord embedded :merchant-id="merchant.tenantId" :merchant-name="merchant.merchantName" />
          </el-tab-pane>
        </el-tabs>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { getMerchant } from '@/api/xiye/platform/merchant';
import type { PlatformMerchantVO } from '@/api/xiye/platform/merchant/types';
import StoreList from '../store/index.vue';
import StaffList from '../staff/index.vue';
import BenefitList from '../benefit/index.vue';
import QuotaRecord from '../ai-quota/record.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const loadError = ref('');
const merchant = ref<PlatformMerchantVO>();
const activeTab = ref('account');

const statusLabel = (status?: string) => ({ normal: '正常', trial: '试用中', disabled: '已停用', expired: '已到期' })[status || ''] || '未知';
const formatDate = (value?: string) => (value ? value.replace('T', ' ').slice(0, 16) : '-');
const formatLimit = (value?: number) => (value === -1 ? '不限' : value ?? 0);

async function refresh() {
  const merchantId = route.params.merchantId as string;
  if (!merchantId) return;
  loading.value = true;
  loadError.value = '';
  try {
    const res = await getMerchant(merchantId);
    merchant.value = res.data;
  } catch (error) {
    merchant.value = undefined;
    loadError.value = error instanceof Error ? error.message : '商户详情加载失败';
  } finally {
    loading.value = false;
  }
}

onMounted(refresh);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.summary-pill { display: inline-flex; align-items: center; height: 26px; padding: 0 9px; color: var(--ootd-text); font-size: 12px; background: #fff; border: 1px solid var(--ootd-border); border-radius: 6px; }
.metric-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: #fff; border: 1px solid var(--ootd-border); border-radius: 8px; }
.metric-strip div { display: grid; gap: 5px; padding: 16px 20px; border-right: 1px solid var(--ootd-border); }
.metric-strip div:last-child { border-right: 0; }
.metric-strip span { color: var(--ootd-muted); font-size: 12px; }
.metric-strip strong { color: var(--ootd-text); font-size: 22px; font-weight: 600; }
.metric-strip .date-value { font-size: 16px; }
.detail-card { padding: 8px 20px 20px; }
.detail-card :deep(.platform-page) { display: block; }
.detail-card :deep(.el-tabs__header) { margin-bottom: 16px; }
@media (max-width: 900px) { .metric-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); } .detail-card :deep(.el-descriptions__cell) { width: 100%; } }
</style>
