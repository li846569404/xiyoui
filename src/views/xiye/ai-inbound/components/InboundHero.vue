<template>
  <div class="inbound-page">
    <section class="hero-card">
      <div class="hero-copy">
        <span class="eyebrow">西野序 · 衣令 AI 入库</span>
        <h1>拍一张进货单，自动生成商品库存草稿</h1>
        <p>已接入真实 AI 识别任务数据。上传图片后会创建真实识别任务，人工确认后再正式入库到当前门店库存。</p>
        <div class="hero-actions">
          <el-button class="primary-action" type="primary" size="large" icon="Camera" round @click="$emit('start')">开始 AI 入库</el-button>
          <el-button size="large" icon="Clock" round @click="$emit('history')">识别历史</el-button>
        </div>
      </div>
      <div class="quota-card">
        <span>AI 额度</span>
        <strong>{{ overview.aiQuotaRemain }} / {{ overview.aiQuotaTotal }}</strong>
        <el-progress :percentage="quotaPercent" :stroke-width="10" :show-text="false" />
        <small>{{ quotaTip }}</small>
      </div>
    </section>

    <section class="metric-grid">
      <article v-for="item in metrics" :key="item.label" class="soft-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
        <small>{{ item.tip }}</small>
      </article>
    </section>
  </div>
</template>

<script setup name="InboundHero" lang="ts">
import type { AiRecognitionOverviewVO } from '@/api/xiye/aiRecognitionTask/types';

defineEmits<{
  start: [];
  history: [];
}>();

const props = defineProps<{
  overview: AiRecognitionOverviewVO;
}>();

const quotaPercent = computed(() => {
  if (!props.overview.aiQuotaTotal) {
    return 0;
  }
  return Number(((props.overview.aiQuotaRemain / props.overview.aiQuotaTotal) * 100).toFixed(1));
});

const quotaTip = computed(() => `当前门店今日已识别 ${props.overview.todayRecognizeCount || 0} 张`);

const metrics = computed(() => [
  { label: '今日识别', value: `${props.overview.todayRecognizeCount || 0} 张`, tip: `当前待确认 ${props.overview.waitConfirmCount || 0} 单` },
  { label: '待确认入库单', value: `${props.overview.waitConfirmCount || 0} 单`, tip: '人工确认后才会正式入库' },
  { label: '识别成功率', value: `${Number(props.overview.successRate || 0).toFixed(0)}%`, tip: '按今日识别任务实时统计' },
  {
    label: '平均处理时长',
    value: props.overview.averageProcessStatus === 'not_ready' ? '暂未接入' : `${props.overview.averageProcessSeconds || 0} 秒`,
    tip: props.overview.averageProcessStatus === 'not_ready' ? '当前阶段未记录模型处理耗时' : '按真实任务处理耗时统计'
  }
]);
</script>

<style scoped lang="scss">
.inbound-page {
  display: grid;
  gap: 18px;
}

.hero-card,
.soft-card {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.94));
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.hero-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: stretch;
  padding: 28px;
  border-radius: 30px;
}

.eyebrow,
.soft-card span,
.quota-card span,
.quota-card small {
  color: #64748b;
}

.hero-copy h1 {
  max-width: 680px;
  margin: 10px 0 12px;
  color: #0f172a;
  font-size: 34px;
  line-height: 1.18;
}

.hero-copy p {
  max-width: 620px;
  margin: 0;
  color: #64748b;
  font-size: 15px;
  line-height: 1.8;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
  box-shadow: 0 14px 26px rgba(37, 99, 235, 0.22);
}

.quota-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 22px;
  border-radius: 24px;
  background: #f8fafc;

  strong {
    color: #0f172a;
    font-size: 34px;
    line-height: 1;
  }
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.soft-card {
  display: grid;
  gap: 8px;
  min-height: 132px;
  padding: 22px;
  border-radius: 26px;

  strong {
    color: #0f172a;
    font-size: 28px;
  }

  small {
    color: #94a3b8;
  }
}

@media (max-width: 1080px) {
  .hero-card {
    grid-template-columns: 1fr;
  }

  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .hero-card,
  .soft-card {
    border-radius: 24px;
  }

  .hero-card {
    padding: 20px;
  }

  .hero-copy h1 {
    font-size: 26px;
  }

  .hero-actions,
  .hero-actions :deep(.el-button) {
    width: 100%;
  }

  .metric-grid {
    grid-template-columns: 1fr;
  }
}
</style>
