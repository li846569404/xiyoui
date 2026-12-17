<template>
  <div v-loading="loading" class="platform-page dashboard-page">
    <PlatformPageHeader eyebrow="Xiyo Operation" title="西野序平台总后台" description="统一掌握商户增长、套餐收入、AI 识别、标签打印与本地打印助手状态。">
      <template #meta>
        <span class="summary-pill"><i class="status-dot" />今日新增 {{ metrics.todayNewMerchantCount }} 家商户</span>
        <span class="summary-pill">活跃门店 {{ metrics.todayActiveStoreCount }} 家</span>
        <span class="summary-pill warning">{{ metrics.expiringMerchantCount }} 家即将到期</span>
      </template>
      <template #actions>
        <el-button @click="router.push('/xiye-platform/merchant/add')">新增商户</el-button>
        <el-button @click="router.push('/xiye-platform/merchant')">开通套餐</el-button>
        <el-button type="primary" @click="router.push('/xiye-platform/ai-quota')">赠送 AI 额度</el-button>
      </template>
    </PlatformPageHeader>

    <section class="hero-grid">
      <article class="revenue-card">
        <span>本月套餐收入</span>
        <strong>{{ revenueDisplay }}</strong>
        <p>{{ revenueTip }}</p>
        <div class="revenue-bars">
          <i v-for="(height, index) in revenueBars" :key="index" :style="{ height: `${height}%` }" />
        </div>
      </article>
      <section class="metric-grid dashboard-metrics">
        <PlatformMetricCard label="商户总数" :value="metrics.merchantTotal" desc="覆盖试用、付费与停用商户" badge="商户" tone="blue" />
        <PlatformMetricCard label="付费商户" :value="metrics.paidMerchantCount" desc="套餐数据来自真实权益快照" badge="收入" tone="green" />
        <PlatformMetricCard label="今日 AI 识别" :value="`${metrics.todayAiRecognizeCount} 次`" desc="按今日 AI 识别任务数统计" badge="AI" tone="purple" />
        <PlatformMetricCard label="今日标签打印" :value="`${metrics.todayLabelPrintCount} 张`" :desc="labelMetricTip" badge="打印" tone="orange" />
      </section>
    </section>

    <section class="panel-grid">
      <PlatformTrendCard title="商户增长趋势" subtitle="最近 10 天真实新增商户" :values="growthTrend" />
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>套餐分布</h2>
            <p>当前商户订阅结构</p>
          </div>
        </div>
        <div class="distribution">
          <article v-for="item in packageDistribution" :key="item.label">
            <div>
              <strong>{{ item.label }}</strong>
              <span>{{ item.value }} 家</span>
            </div>
            <el-progress :percentage="distributionPercent(item.value)" :stroke-width="10" :show-text="false" />
          </article>
        </div>
      </div>
    </section>

    <section class="dashboard-lists">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>即将到期商户</h2>
            <p>建议客服提前跟进续费</p>
          </div>
          <el-button link type="primary" @click="router.push('/xiye-platform/merchant')">查看全部</el-button>
        </div>
        <article v-for="item in expiringMerchants" :key="item.profileId || item.tenantId" class="insight-row">
          <div>
            <strong>{{ item.merchantName }}</strong>
            <span>{{ item.contactName || '未设置联系人' }} · {{ item.packageName || '未开通套餐' }}</span>
          </div>
          <PlatformStatusTag :status="item.status" />
        </article>
        <el-empty v-if="!expiringMerchants.length" description="暂无即将到期商户" />
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>AI 使用排行</h2>
            <p>按累计识别次数排序</p>
          </div>
        </div>
        <article v-for="(item, index) in aiRank" :key="item.profileId || item.tenantId" class="rank-row">
          <span>{{ index + 1 }}</span>
          <div>
            <strong>{{ item.merchantName }}</strong>
            <el-progress :percentage="rankPercent(item.aiUsedQuota, item.aiTotalQuota)" :stroke-width="8" :show-text="false" />
          </div>
          <b>{{ item.aiUsedQuota || 0 }} 次</b>
        </article>
        <el-empty v-if="!aiRank.length" description="暂无 AI 使用记录" />
      </div>

      <div class="content-card alert-card">
        <div class="card-title">
          <div>
            <h2>打印异常提醒</h2>
            <p>{{ printHelperTip }}</p>
          </div>
        </div>
        <article v-for="item in offlineHelpers" :key="`${item.tenantId}-${item.storeId}`" class="insight-row danger">
          <div>
            <strong>{{ item.merchantName }}</strong>
            <span>{{ item.storeName }} · 最近心跳 {{ item.heartbeatAt }}</span>
          </div>
          <PlatformStatusTag :status="item.status || '离线' " />
        </article>
        <el-empty v-if="!offlineHelpers.length" :description="printHelperEmptyText" />
      </div>
    </section>

    <section class="quick-grid">
      <article v-for="item in quickActions" :key="item.title" class="quick-card" @click="router.push(item.path)">
        <span>{{ item.icon }}</span>
        <strong>{{ item.title }}</strong>
        <p>{{ item.desc }}</p>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyePlatformDashboard" lang="ts">
import { getPlatformDashboardSummary } from '@/api/xiye/platform/dashboard';
import type { PlatformDashboardSummary, PlatformDashboardTrendPoint } from '@/api/xiye/platform/dashboard/types';
import PlatformMetricCard from '../components/PlatformMetricCard.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import PlatformTrendCard from '../components/PlatformTrendCard.vue';

const router = useRouter();
const loading = ref(false);
const summary = ref<PlatformDashboardSummary>({
  metrics: {
    merchantTotal: 0,
    paidMerchantCount: 0,
    trialMerchantCount: 0,
    expiringMerchantCount: 0,
    expiredMerchantCount: 0,
    todayNewMerchantCount: 0,
    todayActiveStoreCount: 0,
    todayAiRecognizeCount: 0,
    todayLabelPrintCount: 0,
    monthPackageRevenue: 0
  },
  growthTrend: [],
  packageDistribution: [],
  expiringMerchants: [],
  aiUsageRank: [],
  offlineHelperAlerts: [],
  sources: {
    merchant: 'real',
    entitlement: 'real',
    ai: 'real',
    label: 'real',
    sales: 'real',
    printHelper: 'not_ready',
    saasRevenue: 'not_ready'
  }
});

const metrics = computed(() => summary.value.metrics);
const expiringMerchants = computed(() => summary.value.expiringMerchants);
const aiRank = computed(() => summary.value.aiUsageRank);
const offlineHelpers = computed(() => summary.value.offlineHelperAlerts);
const packageDistribution = computed(() => summary.value.packageDistribution);
const growthTrend = computed(() => normalizeTrend(summary.value.growthTrend));
const revenueBars = computed(() => growthTrend.value.slice(-7));
const revenueDisplay = computed(() => summary.value.sources.saasRevenue === 'not_ready'
  ? '--'
  : formatCurrency(metrics.value.monthPackageRevenue));
const revenueTip = computed(() => summary.value.sources.saasRevenue === 'not_ready'
  ? '真实 SaaS 订单收入模块暂未接入，当前只展示空态。'
  : '本月收入来自真实 SaaS 套餐订单汇总。');
const labelMetricTip = computed(() => summary.value.sources.label === 'not_ready'
  ? '标签打印任务模块暂未接入'
  : '按今日标签打印任务已打印张数统计');
const printHelperTip = computed(() => summary.value.sources.printHelper === 'not_ready'
  ? '打印助手设备表暂未接入，当前展示真实空态'
  : '离线设备需要尽快处理');
const printHelperEmptyText = computed(() => summary.value.sources.printHelper === 'not_ready'
  ? '打印助手真实数据暂未接入'
  : '暂无离线打印设备');

const quickActions = [
  { title: '新增商户', desc: '录入商户并分配销售跟进', icon: '+', path: '/xiye-platform/merchant/add' },
  { title: '开通套餐', desc: '为商户开通、续费或升级套餐', icon: '¥', path: '/xiye-platform/merchant' },
  { title: '赠送 AI 额度', desc: '处理客服活动和人工补偿', icon: 'AI', path: '/xiye-platform/ai-quota' },
  { title: '查看到期商户', desc: '聚焦续费与到期风险', icon: '!', path: '/xiye-platform/merchant' }
];

onMounted(async () => {
  await loadSummary();
});

async function loadSummary() {
  loading.value = true;
  try {
    const { data } = await getPlatformDashboardSummary();
    if (data) {
      summary.value = data;
    }
  } finally {
    loading.value = false;
  }
}

function normalizeTrend(points: PlatformDashboardTrendPoint[]) {
  if (!points.length) {
    return [18, 18, 18, 18, 18, 18, 18, 18, 18, 18];
  }
  const values = points.map((item) => item.value);
  const max = Math.max(...values, 1);
  return values.map((value) => Math.max(18, Math.round((value / max) * 100)));
}

function distributionPercent(value: number) {
  const total = Math.max(metrics.value.merchantTotal, 1);
  return Math.round((value / total) * 100);
}

function rankPercent(used?: number, total?: number) {
  const denominator = Math.max(total || 0, 1);
  return Math.min(100, Math.round(((used || 0) / denominator) * 100));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value || 0);
}
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.hero-grid {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 20px;
}

.summary-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 13px;
  color: #344054;
  font-weight: 600;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 999px;
  box-shadow: 0 8px 20px rgb(15 23 42 / 5%);

  &.warning {
    color: #b54708;
    background: #fffaeb;
    border-color: #fedf89;
  }
}

.revenue-card {
  position: relative;
  display: grid;
  align-content: space-between;
  min-height: 310px;
  padding: 26px;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(145deg, #175cd3 0%, #1570ef 58%, #7a5af8 100%);
  border-radius: 32px;
  box-shadow: 0 22px 58px rgb(21 112 239 / 24%);

  span,
  p {
    color: rgb(255 255 255 / 76%);
  }

  strong {
    margin-top: 8px;
    font-size: 42px;
    line-height: 1;
  }

  p {
    max-width: 260px;
    margin: 12px 0 0;
    line-height: 1.7;
  }
}

.revenue-bars {
  position: absolute;
  right: 26px;
  bottom: 22px;
  display: flex;
  align-items: end;
  gap: 8px;
  width: 150px;
  height: 86px;

  i {
    flex: 1;
    background: rgb(255 255 255 / 46%);
    border-radius: 999px 999px 8px 8px;
  }
}

.dashboard-metrics {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.distribution {
  display: grid;
  gap: 18px;

  article {
    display: grid;
    gap: 10px;
  }

  div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }

  strong {
    color: #101828;
  }

  span {
    color: #667085;
  }
}

.dashboard-lists {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.insight-row,
.rank-row {
  display: grid;
  gap: 12px;
  align-items: center;
  padding: 14px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 18px;

  & + & {
    margin-top: 12px;
  }
}

.insight-row {
  grid-template-columns: minmax(0, 1fr) auto;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 4px;
    color: #667085;
    font-size: 13px;
  }

  &.danger {
    background: #fff7f7;
    border-color: #fecdca;
  }
}

.rank-row {
  grid-template-columns: 30px minmax(0, 1fr) auto;

  > span {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    color: #175cd3;
    font-weight: 800;
    background: #eff8ff;
    border-radius: 12px;
  }

  b {
    color: #101828;
  }
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.quick-card {
  display: grid;
  gap: 10px;
  padding: 20px;
  cursor: pointer;
  background: #fff;
  border: 1px solid rgb(226 232 240 / 86%);
  border-radius: 26px;
  box-shadow: 0 16px 38px rgb(15 23 42 / 6%);
  transition: transform 0.18s ease, box-shadow 0.18s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 22px 52px rgb(15 23 42 / 9%);
  }

  > span {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    color: #175cd3;
    font-weight: 800;
    background: #eff8ff;
    border-radius: 16px;
  }

  strong {
    color: #101828;
  }

  p {
    margin: 0;
    color: #667085;
    line-height: 1.6;
  }
}

@media (max-width: 1180px) {
  .hero-grid,
  .dashboard-lists,
  .quick-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 720px) {
  .hero-grid,
  .dashboard-metrics,
  .dashboard-lists,
  .quick-grid {
    grid-template-columns: 1fr;
  }

  .revenue-card {
    min-height: 260px;
  }
}
</style>
