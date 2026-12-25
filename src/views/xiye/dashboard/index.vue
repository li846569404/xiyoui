<template>
  <div class="xiye-dashboard">
    <header class="store-band">
      <div class="store-id">
        <el-icon><Shop /></el-icon>
        <b>{{ context.context?.merchantName || '我的门店' }}</b>
        <time>{{ dateText }}</time>
      </div>
      <button class="refresh" title="刷新看板" aria-label="刷新看板" :disabled="loading" @click="reload">
        <el-icon :class="{ 'is-loading': loading }"><Refresh /></el-icon>
      </button>
    </header>
    <main class="desk">
      <div class="headline">
        <h1>经营概览</h1>
        <div class="actions">
          <button v-if="ops" @click="go('ai-inbound')">
            <el-icon><DocumentAdd /></el-icon>
            AI 识单入库
          </button>
          <button v-if="sales" class="primary" @click="go('cashier')">
            <el-icon><Plus /></el-icon>
            开单收银
          </button>
        </div>
      </div>
      <div v-if="error" class="blank">
        {{ error }}
        <button @click="reload">重新加载</button>
      </div>
      <div v-else-if="!summary" v-loading="true" class="blank">正在读取门店数据</div>
      <template v-else>
        <section class="metrics">
          <article v-for="m in metrics" :key="m.title" class="panel metric">
            <div class="between">
              <span>{{ m.title }}</span>
              <el-icon :class="m.tone"><component :is="m.icon" /></el-icon>
            </div>
            <strong>{{ m.value }}</strong>
            <div class="between">
              <small>{{ m.note }}</small>
              <svg v-if="m.spark" width="80" height="24" viewBox="0 0 80 24" :class="m.tone" aria-hidden="true">
                <polyline
                  :points="m.spark"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
          </article>
        </section>
        <div class="dashboard-grid">
          <article class="panel trend">
            <div class="between">
              <h2>销售趋势</h2>
              <div class="period">
                <button v-for="n in [7, 30]" :key="n" :aria-pressed="n === period" @click="period = n">
                  近 {{ n }} 天
                </button>
              </div>
            </div>
            <div v-if="salesNote" class="blank">{{ salesNote }}</div>
            <template v-else>
              <div class="legend">
                <i></i>
                每日销售额
                <i></i>
                上一周期
                <small>单位 · 元</small>
              </div>
              <SalesTrend
                :days="days.slice(-period)"
                :values="series.amounts.slice(-period)"
                :previous="series.amounts.slice(-period * 2, -period)"
              />
            </template>
          </article>
          <article class="panel payment">
            <div class="between">
              <h2>收款分布</h2>
              <button class="minor" @click="payToday = !payToday">
                {{ payToday ? '今日' : '近 ' + period + ' 天' }}
                <el-icon><ArrowDown /></el-icon>
              </button>
            </div>
            <div class="payments">
              <div class="donut" :style="{ background: ring }">
                <div>
                  <small>销售额</small>
                  <strong>{{ salesNote ? '—' : money(distribution.total) }}</strong>
                </div>
              </div>
              <div class="channels">
                <div v-for="p in distribution.split" :key="p.name" class="between" :title="money(p.value)">
                  <i :style="{ background: p.color }"></i>
                  <span>{{ p.name }}</span>
                  <b>{{ p.percent.toFixed(1) }}%</b>
                </div>
                <small v-if="!distribution.split.length">{{ salesNote || '暂无收款' }}</small>
              </div>
            </div>
            <small v-if="distribution.split.length">按订单应收统计，组合支付单独列示</small>
          </article>
          <article v-if="ops" class="panel ranking">
            <div class="between">
              <h2>热销单品</h2>
              <button class="minor" @click="go('goods')">
                查看库存
                <el-icon><ArrowRight /></el-icon>
              </button>
            </div>
            <small>按最近 {{ flowCount }} 条库存流水中的销售出库件数排序</small>
            <div class="rank-list">
              <div class="rank-row column-label">
                <span>排名</span>
                <span>商品</span>
                <span>规格</span>
                <span>销量</span>
              </div>
              <div v-for="(row, i) in ranking" :key="row.id" class="rank-row">
                <b>{{ i + 1 }}</b>
                <div class="product">
                  <el-icon><Goods /></el-icon>
                  <div>
                    {{ row.name }}
                    <small>{{ row.style }}</small>
                  </div>
                </div>
                <span>{{ row.spec || '—' }}</span>
                <b>{{ row.sold }} 件</b>
              </div>
              <div v-if="!ranking.length" class="blank">{{ flowError || '近期暂无销售出库' }}</div>
            </div>
          </article>
          <article v-else class="panel ranking">
            <div class="between">
              <h2>最近销售</h2>
              <button v-if="sales" class="minor" @click="go('order')">
                销售订单
                <el-icon><ArrowRight /></el-icon>
              </button>
            </div>
            <div v-for="order in orders.slice(0, 5)" :key="order.saleId" class="between activity">
              <div>
                {{ order.orderNo }}
                <small>{{ order.saleTime }}</small>
              </div>
              <b>{{ money(order.receivableAmount) }}</b>
            </div>
            <div v-if="!orders.length" class="blank">{{ salesNote || '暂无订单' }}</div>
          </article>
          <div class="rail">
            <article class="panel shortcuts">
              <h2>快捷操作</h2>
              <div class="tools">
                <button v-for="tool in tools" :key="tool.path" @click="go(tool.path)">
                  <el-icon :class="tool.tone"><component :is="tool.icon" /></el-icon>
                  {{ tool.label }}
                </button>
              </div>
            </article>
            <article class="panel low">
              <div class="between">
                <h2>库存预警</h2>
                <button v-if="ops" class="minor" @click="go('goods/warning')">
                  全部 {{ summary.stockWarningCount }} 项
                  <el-icon><ArrowRight /></el-icon>
                </button>
              </div>
              <div v-for="row in warnings.slice(0, 3)" :key="row.skuId" class="between activity">
                <div>
                  {{ row.goodsName }}
                  <small>{{ [row.styleNo, row.colorName, row.sizeName].filter(Boolean).join(' · ') }}</small>
                </div>
                <span class="remaining">余 {{ row.currentQty }} 件</span>
              </div>
              <p v-if="!warnings.length" class="note">
                {{
                  warningError ||
                  (summary.stockWarningCount ? summary.stockWarningCount + ' 个低库存 SKU' : '当前没有低库存商品')
                }}
              </p>
            </article>
          </div>
        </div>
        <div class="foot">
          <span>
            今日入库
            <b>{{ summary.todayInboundQty }} 件</b>
          </span>
          <span>
            AI 识别
            <b>{{ summary.aiTodayRecognizeCount }} 张</b>
          </span>
          <span>
            AI 余额
            <b>{{ summary.aiRemainQuota }} 次</b>
          </span>
          <span>
            今日活跃门店
            <b>{{ context.context?.stores?.length || 0 }} 家授权门店</b>
          </span>
        </div>
      </template>
    </main>
  </div>
</template>

<script setup name="XiyeDashboard" lang="ts">
import {
  ArrowDown,
  ArrowRight,
  Box,
  DocumentAdd,
  Goods,
  List,
  Plus,
  Refresh,
  Shop,
  ShoppingBag,
  Tickets,
  Wallet
} from '@element-plus/icons-vue';
import type { MerchantDashboardSummaryVO } from '@/api/xiye/merchant/dashboard/types';
import type { MerchantStockWarningVO } from '@/api/xiye/merchant/goods/types';
import type { SaleOrderListVO } from '@/api/xiye/order/types';
import { getMerchantDashboardSummary } from '@/api/xiye/merchant/dashboard';
import { listMerchantStockLog, listMerchantStockWarning } from '@/api/xiye/merchant/goods';
import { listSaleOrder } from '@/api/xiye/order';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import { checkPermi, checkRole } from '@/utils/permission';
import { aggregateSales, datesThrough, money, rankSales } from './insights';
import SalesTrend from './SalesTrend.vue';

const router = useRouter();
const context = useMerchantContextStore();
const ops = computed(() => checkRole(['xiyo_owner', 'xiyo_manager', 'xiyo_warehouse']));
const sales = computed(() => checkRole(['xiyo_owner', 'xiyo_manager', 'xiyo_cashier', 'xiyo_staff', 'xiyo_clerk']));
const go = (path: string) => router.push('/xiye/' + path);
const tools = computed(() =>
  [
    { label: '开单收银', path: 'cashier', icon: Wallet, tone: 'coral', show: sales.value },
    { label: 'AI 识单', path: 'ai-inbound', icon: DocumentAdd, tone: 'amber', show: ops.value },
    { label: '查库存', path: 'goods', icon: Box, tone: 'blue', show: ops.value },
    { label: '店铺信息', path: 'shop/profile', icon: Shop, tone: 'sage', show: true },
    { label: '销售订单', path: 'order', icon: Tickets, tone: 'plum', show: sales.value },
    { label: '库存流水', path: 'goods/flow', icon: List, tone: 'coral', show: ops.value }
  ].filter(item => item.show)
);
const loading = ref(true);
const error = ref('');
const summary = ref<MerchantDashboardSummaryVO>();
const period = ref(7);
const today = ref(new Date());
const dateText = computed(() =>
  today.value.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short', year: 'numeric' })
);
const days = computed(() => datesThrough(today.value, 60));
const orders = ref<SaleOrderListVO[]>([]);
const ranking = ref<ReturnType<typeof rankSales>>([]);
const flowCount = ref(0);
const warnings = ref<MerchantStockWarningVO[]>([]);
const flowError = ref('');
const warningError = ref('');
const salesNote = ref('');
const series = computed(() => aggregateSales(orders.value, days.value));
const payToday = ref(false);
const distribution = computed(() =>
  aggregateSales(orders.value, days.value.slice(payToday.value ? -1 : -period.value))
);
const ring = computed(() => {
  let start = 0;
  if (!distribution.value.split.length) return '#eeeae5';
  return (
    'conic-gradient(' +
    distribution.value.split
      .map(p => {
        const offset = start;
        start += p.percent;
        return p.color + ' ' + offset + '% ' + start + '%';
      })
      .join(',') +
    ')'
  );
});
function spark(values: number[]) {
  if (salesNote.value) return '';
  const week = values.slice(-7);
  const max = Math.max(...week, 1);
  return week.map((n, i) => i * 13 + 1 + ',' + (22 - (n / max) * 19)).join(' ');
}
const metrics = computed(() => {
  const data = summary.value!;
  return [
    {
      title: '今日销售额',
      icon: Wallet,
      tone: 'coral',
      value: money(data.todaySaleAmount),
      note: '不含找零',
      spark: spark(series.value.amounts)
    },
    {
      title: '销售订单',
      icon: Tickets,
      tone: 'amber',
      value: data.todaySaleOrderCount + ' 笔',
      note: salesNote.value ? '今日订单' : '昨日 ' + series.value.counts.at(-2) + ' 笔',
      spark: spark(series.value.counts)
    },
    {
      title: '售出商品',
      icon: ShoppingBag,
      tone: 'sage',
      value: data.todaySaleQty + ' 件',
      note: salesNote.value ? '今日销量' : '昨日 ' + series.value.qty.at(-2) + ' 件',
      spark: spark(series.value.qty)
    },
    {
      title: '当前库存',
      icon: Box,
      tone: 'blue',
      value: data.stockTotalQty + ' 件',
      note: data.stockWarningCount + ' 个低库存 SKU',
      spark: ''
    }
  ];
});

let version = 0;
async function reload() {
  const id = ++version;
  error.value = '';
  loading.value = true;
  summary.value = undefined;
  today.value = new Date();
  orders.value = [];
  warnings.value = [];
  ranking.value = [];
  flowCount.value = 0;
  salesNote.value = '';
  flowError.value = '';
  warningError.value = '';
  try {
    if (!context.context) await context.loadContext();
    if (id !== version) return;
    const scope = { storeId: context.currentStoreId, allStore: context.allStore };
    const [dashboard, history, flow, alerts] = await Promise.allSettled([
      getMerchantDashboardSummary(scope),
      checkPermi(['xiye:order:list'])
        ? listSaleOrder({ ...scope, pageNum: 1, pageSize: 500, beginTime: days.value[0] + ' 00:00:00' })
        : null,
      ops.value ? listMerchantStockLog({ ...scope, pageNum: 1, pageSize: 100 }) : null,
      ops.value ? listMerchantStockWarning(scope) : null
    ]);
    if (id !== version) return;
    if (dashboard.status === 'rejected' || !dashboard.value.data) throw new Error();
    summary.value = dashboard.value.data;
    if (history.status === 'rejected') salesNote.value = '订单数据加载失败，请刷新';
    else if (!history.value) salesNote.value = '当前账号没有订单查看权限';
    else if (history.value.data.total > history.value.data.rows.length)
      salesNote.value = '订单超过单页范围，请在销售订单中查看';
    else orders.value = history.value.data.rows;
    if (flow.status === 'fulfilled') {
      const logs = flow.value?.data.rows || [];
      ranking.value = rankSales(logs);
      flowCount.value = logs.length;
    } else flowError.value = '库存流水加载失败';
    if (alerts.status === 'fulfilled') warnings.value = alerts.value?.data || [];
    else warningError.value = '预警数据加载失败';
  } catch {
    if (id === version) error.value = '门店数据加载失败';
  } finally {
    if (id === version) loading.value = false;
  }
}
watch(
  () => [context.currentStoreValue, context.context?.tenantId],
  () => {
    if (context.context) void reload();
  }
);
onMounted(reload);
onBeforeUnmount(() => {
  version++;
});
</script>
<style scoped lang="scss" src="./dashboard.scss"></style>
