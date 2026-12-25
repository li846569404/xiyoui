<template>
  <div class="inbound-page">
    <section class="hero-card">
      <div class="hero-copy">
        <h1>AI 入库</h1>
        <p>上传进货单图片，确认识别明细后入库到当前门店。</p>
        <div class="hero-actions"><el-button type="primary" icon="Camera" @click="$emit('start')">开始 AI 入库</el-button><el-button icon="Clock" @click="$emit('history')">识别历史</el-button></div>
      </div>
      <div class="quota-card"><span>AI 额度</span><strong>{{ overview.aiQuotaRemain }} / {{ overview.aiQuotaTotal }}</strong><el-progress :percentage="quotaPercent" :stroke-width="6" :show-text="false" /><small>{{ quotaTip }}</small></div>
    </section>
    <section class="metric-grid"><article v-for="item in metrics" :key="item.label" class="soft-card"><span>{{ item.label }}</span><strong>{{ item.value }}</strong><small>{{ item.tip }}</small></article></section>
  </div>
</template>

<script setup name="InboundHero" lang="ts">
import type { AiRecognitionOverviewVO } from '@/api/xiye/aiRecognitionTask/types';
defineEmits<{ start: []; history: [] }>();
const props = defineProps<{ overview: AiRecognitionOverviewVO }>();
const quotaPercent = computed(() => props.overview.aiQuotaTotal ? Number(((props.overview.aiQuotaRemain / props.overview.aiQuotaTotal) * 100).toFixed(1)) : 0);
const quotaTip = computed(() => `当前门店今日已识别 ${props.overview.todayRecognizeCount || 0} 张`);
const metrics = computed(() => [
  { label: '今日识别', value: `${props.overview.todayRecognizeCount || 0} 张`, tip: `当前待确认 ${props.overview.waitConfirmCount || 0} 单` },
  { label: '待确认入库单', value: `${props.overview.waitConfirmCount || 0} 单`, tip: '人工确认后才会正式入库' },
  { label: '识别成功率', value: `${Number(props.overview.successRate || 0).toFixed(0)}%`, tip: '按今日识别任务实时统计' }
]);
</script>

<style scoped lang="scss">
.inbound-page { display: grid; gap: 12px; padding: 8px; }
.hero-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 4px 2px 12px;
  border-bottom: 1px solid #e8eaed;
}
.hero-copy h1 { margin: 0; color: #1f2329; font-size: 20px; }
.hero-copy p { margin: 3px 0 0; color: #69707a; font-size: 13px; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.quota-card {
  flex: 0 0 240px;
  display: grid;
  gap: 6px;
  padding: 12px;
  background: #fff;
  border: 1px solid #e8eaed;
  border-radius: 6px;
  strong { color: #24292f; font-size: 20px; }
  span, small { color: #69707a; font-size: 12px; }
}
.metric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.soft-card {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 3px 8px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #e8eaed;
  border-radius: 6px;
  strong { grid-row: 1 / 3; grid-column: 2; color: #24292f; font-size: 20px; }
  span, small { color: #69707a; font-size: 12px; }
}
@media (max-width: 900px) { .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 680px) {
  .hero-card { align-items: stretch; flex-direction: column; }
  .quota-card { flex-basis: auto; }
  .metric-grid { grid-template-columns: 1fr; }
}
</style>
