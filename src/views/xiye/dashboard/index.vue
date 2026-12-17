<template>
  <div class="xiye-dashboard">
    <section class="top-shell">
      <div class="merchant-block">
        <span class="brand-mark">Xiyo</span>
        <div>
          <p class="eyebrow">西野序 · 衣令</p>
          <h1>{{ merchantContext.context?.merchantName || '商户工作台' }}</h1>
          <span class="store-note">当前范围：{{ merchantContext.currentStoreName || summary.currentStoreName || '-' }}</span>
        </div>
      </div>

      <div class="top-actions">
        <el-button :loading="loading" round icon="Refresh" @click="loadSummary">刷新</el-button>
        <div class="status-pill is-sync">
          <span></span>
          云端同步正常
        </div>
        <div class="status-pill" :class="summary.printerStatus === 'online' ? 'is-print' : 'is-muted'">
          <span></span>
          {{ summary.printerStatus === 'online' ? '打印助手在线' : '打印暂未接入' }}
        </div>
        <div class="user-chip">
          <el-avatar :size="36">{{ displayName.slice(0, 1) }}</el-avatar>
          <strong>{{ displayName }}</strong>
        </div>
      </div>
    </section>

    <section v-loading="loading" class="overview-grid">
      <article v-for="item in overview" :key="item.label" class="metric-tile">
        <div class="metric-icon" :class="item.className">{{ item.icon }}</div>
        <div class="metric-copy">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
          <small>
            {{ item.tip }}
            <em v-if="item.notReady">暂未接入</em>
          </small>
        </div>
      </article>
    </section>

    <section class="main-grid">
      <article class="panel ai-panel">
        <div class="panel-head">
          <div>
            <h2>AI 入库</h2>
            <p>今日识别和入库统计来自真实 AI 任务与入库单</p>
          </div>
          <el-button class="hero-action" type="primary" size="large" icon="Camera" round @click="router.push('/xiye/ai-inbound')">开始 AI 入库</el-button>
        </div>
        <div class="ai-stats">
          <div>
            <span>今日识别</span>
            <strong>{{ summary.aiTodayRecognizeCount }} 张</strong>
          </div>
          <div>
            <span>今日入库</span>
            <strong>{{ summary.todayInboundQty }} 件</strong>
          </div>
          <div>
            <span>AI 额度</span>
            <strong>{{ summary.aiRemainQuota }} 次</strong>
          </div>
        </div>
      </article>

      <article class="panel cloud-panel">
        <div class="panel-head compact">
          <div>
            <h2>云端经营状态</h2>
            <p>门店上下文与真实库存数据已接入</p>
          </div>
        </div>
        <div class="cloud-list">
          <div>
            <span>当前门店</span>
            <strong>{{ merchantContext.currentStoreName || '-' }}</strong>
          </div>
          <div>
            <span>SKU 数量</span>
            <strong>{{ summary.skuCount }}</strong>
          </div>
          <div>
            <span>库存总件数</span>
            <strong>{{ summary.stockTotalQty }}</strong>
          </div>
          <div>
            <span>云端同步</span>
            <strong class="online">正常</strong>
          </div>
        </div>
      </article>

      <article class="panel label-panel">
        <div class="panel-head compact">
          <div>
            <h2>标签打印</h2>
            <p>打印任务数量读取真实标签任务，设备状态后续接打印助手</p>
          </div>
          <div class="online-tag" :class="{ muted: notReady('printer') }">{{ notReady('printer') ? '暂未接入' : '在线' }}</div>
        </div>
        <div class="label-content">
          <div class="print-stats">
            <div>
              <span>今日打印</span>
              <strong>{{ summary.todayLabelPrintCount }} 张</strong>
            </div>
            <div>
              <span>打印设备</span>
              <strong>{{ notReady('printer') ? '未接入' : summary.printerStatus }}</strong>
            </div>
          </div>
          <div class="label-preview">
            <strong>标签样例</strong>
            <span>商品名 / 款号 / 颜色尺码</span>
            <span>后续由标签任务生成</span>
            <div class="barcode"></div>
            <small>Xiyo Label</small>
          </div>
        </div>
      </article>

      <article class="panel alert-panel">
        <div class="panel-head compact">
          <div>
            <h2>库存预警</h2>
            <p>基于真实库存和预警库存统计</p>
          </div>
        </div>
        <div class="alert-list">
          <div class="alert-item">
            <span>低库存 SKU</span>
            <strong>{{ summary.stockWarningCount }}</strong>
          </div>
          <div class="alert-item">
            <span>盘点待处理</span>
            <strong>{{ summary.pendingStockCheckCount }}</strong>
            <em v-if="notReady('stockCheck')">暂未接入</em>
          </div>
        </div>
      </article>

      <article class="panel hot-panel">
        <div class="panel-head compact">
          <div>
            <h2>销售概览</h2>
            <p>销售收银表尚未落地，本阶段返回 0 并标记暂未接入</p>
          </div>
          <div v-if="notReady('sales')" class="online-tag muted">暂未接入</div>
        </div>
        <div class="sales-grid">
          <div>
            <span>销售额</span>
            <strong>{{ money(summary.todaySaleAmount) }}</strong>
          </div>
          <div>
            <span>订单数</span>
            <strong>{{ summary.todaySaleOrderCount }} 单</strong>
          </div>
          <div>
            <span>销售件数</span>
            <strong>{{ summary.todaySaleQty }} 件</strong>
          </div>
        </div>
      </article>

      <article class="panel quick-panel">
        <div class="panel-head compact">
          <div>
            <h2>快捷操作</h2>
            <p>常用经营动作入口</p>
          </div>
        </div>
        <div class="quick-grid">
          <el-button type="primary" size="large" icon="Camera" round @click="router.push('/xiye/ai-inbound')">拍照入库</el-button>
          <el-button size="large" icon="Goods" round @click="router.push('/xiye/goods')">查看库存</el-button>
          <el-button size="large" icon="Printer" round @click="router.push('/xiye/label')">打印标签</el-button>
          <el-button size="large" icon="Shop" round @click="router.push('/xiye/store')">门店管理</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyeDashboard" lang="ts">
import { useRouter } from 'vue-router';
import { getMerchantDashboardSummary } from '@/api/xiye/merchant/dashboard';
import type { MerchantDashboardSummaryVO } from '@/api/xiye/merchant/dashboard/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import { useUserStore } from '@/store/modules/user';

const router = useRouter();
const userStore = useUserStore();
const merchantContext = useMerchantContextStore();
const loading = ref(false);
const displayName = computed(() => userStore.nickname || '商户用户');

const emptySummary = (): MerchantDashboardSummaryVO => ({
  todaySaleAmount: 0,
  todaySaleOrderCount: 0,
  todaySaleQty: 0,
  todayInboundQty: 0,
  skuCount: 0,
  stockTotalQty: 0,
  stockWarningCount: 0,
  aiTodayRecognizeCount: 0,
  aiRemainQuota: 0,
  todayLabelPrintCount: 0,
  pendingStockCheckCount: 0,
  printerStatus: 'not_ready',
  sources: {}
});

const summary = ref<MerchantDashboardSummaryVO>(emptySummary());

const notReady = (key: string) => summary.value.sources?.[key] === 'not_ready';
const money = (value?: number) => `¥${Number(value || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const overview = computed(() => [
  { label: '今日销售额', value: money(summary.value.todaySaleAmount), tip: notReady('sales') ? '销售模块后续接入' : '今日真实收银统计', icon: '¥', className: 'blue', notReady: notReady('sales') },
  { label: '今日订单', value: `${summary.value.todaySaleOrderCount} 单`, tip: notReady('sales') ? '销售模块后续接入' : '今日真实订单数', icon: '单', className: 'green', notReady: notReady('sales') },
  { label: '今日入库件数', value: `${summary.value.todayInboundQty} 件`, tip: '来自真实入库单', icon: '入', className: 'rose', notReady: false },
  { label: '当前库存', value: `${summary.value.stockTotalQty} 件`, tip: `${summary.value.stockWarningCount} 个低库存 SKU`, icon: '库', className: 'amber', notReady: false }
]);

const loadSummary = async () => {
  loading.value = true;
  try {
    if (!merchantContext.context) {
      await merchantContext.loadContext();
    }
    const res = await getMerchantDashboardSummary({
      storeId: merchantContext.currentStoreId,
      allStore: merchantContext.allStore
    });
    summary.value = res.data || emptySummary();
  } finally {
    loading.value = false;
  }
};

watch(
  () => [merchantContext.currentStoreValue, merchantContext.context?.tenantId],
  () => {
    if (merchantContext.context) {
      loadSummary();
    }
  }
);

onMounted(() => {
  loadSummary();
});
</script>

<style lang="scss" scoped>
.xiye-dashboard {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-height: 100%;
  padding: 2px;
  color: var(--app-text-title);
}

.top-shell,
.metric-tile,
.panel {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.92));
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
  backdrop-filter: blur(20px);
}

.top-shell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  padding: 22px;
  border-radius: 30px;
}

.merchant-block {
  display: flex;
  align-items: center;
  gap: 16px;

  h1 {
    margin: 3px 0;
    font-size: 28px;
  }
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  color: #175cd3;
  font-weight: 800;
  border: 1px solid rgba(132, 202, 255, 0.82);
  border-radius: 22px;
  background: #eff8ff;
}

.eyebrow,
.store-note {
  margin: 0;
  color: #667085;
}

.top-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.status-pill,
.plan-pill,
.user-chip,
.online-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 0 12px;
  color: #344054;
  border-radius: 999px;
  background: #f8fafc;
}

.status-pill span {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #12b76a;
}

.status-pill.is-muted span {
  background: #98a2b3;
}

.user-chip {
  padding-left: 4px;
  background: #fff;
  border: 1px solid #e2e8f0;
}

.overview-grid,
.main-grid {
  display: grid;
  gap: 18px;
}

.overview-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.metric-tile {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 120px;
  padding: 20px;
  border-radius: 26px;
}

.metric-icon {
  display: grid;
  place-items: center;
  flex: 0 0 46px;
  width: 46px;
  height: 46px;
  font-weight: 800;
  border-radius: 17px;

  &.blue {
    color: #175cd3;
    background: #eff8ff;
  }

  &.green {
    color: #087443;
    background: #ecfdf3;
  }

  &.rose {
    color: #c11574;
    background: #fdf2fa;
  }

  &.amber {
    color: #b54708;
    background: #fffaeb;
  }
}

.metric-copy {
  min-width: 0;

  span,
  small {
    color: #667085;
  }

  strong {
    display: block;
    margin: 7px 0;
    font-size: 25px;
  }

  em {
    margin-left: 6px;
    color: #b54708;
    font-style: normal;
  }
}

.main-grid {
  grid-template-columns: 1.2fr 0.8fr;
  align-items: start;
}

.panel {
  display: grid;
  gap: 18px;
  padding: 22px;
  border-radius: 28px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  h2 {
    margin: 0;
    font-size: 20px;
  }

  p {
    margin: 6px 0 0;
    color: #667085;
  }
}

.ai-stats,
.cloud-list,
.print-stats,
.alert-list,
.sales-grid,
.quick-grid {
  display: grid;
  gap: 12px;
}

.ai-stats {
  grid-template-columns: repeat(3, 1fr);
}

.cloud-list,
.sales-grid {
  grid-template-columns: repeat(2, 1fr);
}

.ai-stats div,
.cloud-list div,
.print-stats div,
.alert-item,
.sales-grid div {
  padding: 14px;
  border-radius: 18px;
  background: #f8fafc;

  span,
  em {
    display: block;
    color: #667085;
    font-style: normal;
  }

  strong {
    display: block;
    margin-top: 7px;
    font-size: 20px;
  }
}

.online {
  color: #087443;
}

.online-tag.muted {
  color: #667085;
}

.label-content {
  display: grid;
  grid-template-columns: 1fr 180px;
  gap: 14px;
}

.label-preview {
  display: grid;
  gap: 6px;
  padding: 14px;
  color: #344054;
  border: 1px dashed #cbd5e1;
  border-radius: 18px;
  background: #fff;

  strong {
    color: #101828;
  }

  small {
    color: #667085;
    text-align: center;
  }
}

.barcode {
  height: 36px;
  border-radius: 6px;
  background: repeating-linear-gradient(90deg, #111827 0 2px, transparent 2px 5px, #111827 5px 6px, transparent 6px 10px);
}

.quick-grid {
  grid-template-columns: repeat(2, 1fr);
}

@media (max-width: 1180px) {
  .overview-grid,
  .main-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .top-shell,
  .panel-head,
  .label-content {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: stretch;
  }

  .overview-grid,
  .main-grid,
  .ai-stats,
  .cloud-list,
  .sales-grid,
  .quick-grid {
    grid-template-columns: 1fr;
  }
}
</style>
