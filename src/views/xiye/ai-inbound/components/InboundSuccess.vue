<template>
  <section class="success-card">
    <div class="check-mark">✓</div>
    <span class="eyebrow">入库成功</span>
    <h2>已写入商品库存</h2>
    <p>AI 识别明细已转为正式商品、SKU、入库单和库存流水。下一步可以去库存页查看，或继续打印标签。</p>
    <div v-if="result" class="result-grid">
      <div>
        <span>入库单号</span>
        <strong>{{ result.inboundNo }}</strong>
      </div>
      <div>
        <span>入库商品数</span>
        <strong>{{ result.stockChangedCount }} 款</strong>
      </div>
      <div>
        <span>入库总件数</span>
        <strong>{{ result.totalQty }} 件</strong>
      </div>
      <div>
        <span>成本总额</span>
        <strong>{{ formatMoney(Number(result.totalCostAmount || 0)) }}</strong>
      </div>
      <div>
        <span>新增商品</span>
        <strong>{{ result.createdSpuCount }} 个</strong>
      </div>
      <div>
        <span>新增 SKU</span>
        <strong>{{ result.createdSkuCount }} 个</strong>
      </div>
    </div>
    <InboundSummary :summary="summary" />
    <div class="success-actions">
      <el-button size="large" round icon="Document" @click="$emit('viewOrder')">查看入库单</el-button>
      <el-button size="large" round icon="Goods" @click="$emit('viewStock')">查看商品库存</el-button>
      <el-button size="large" round icon="Refresh" @click="$emit('restart')">继续 AI 入库</el-button>
      <el-button class="primary-action" type="primary" size="large" icon="Printer" round @click="$emit('print')">去打印标签</el-button>
    </div>
  </section>
</template>

<script setup name="InboundSuccess" lang="ts">
import InboundSummary from './InboundSummary.vue';
import type { InboundConfirmResult, InboundSummary as Summary } from '../types';
import { formatMoney } from '../utils';

defineProps<{
  summary: Summary;
  result?: InboundConfirmResult;
}>();

defineEmits<{
  restart: [];
  print: [];
  viewOrder: [];
  viewStock: [];
}>();
</script>

<style scoped lang="scss">
.success-card {
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 40px 28px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
  text-align: center;

  h2,
  p {
    margin: 0;
  }

  h2 {
    color: #0f172a;
    font-size: 28px;
  }

  p,
  .eyebrow {
    max-width: 560px;
    color: #64748b;
    line-height: 1.8;
  }
}

.check-mark {
  display: grid;
  width: 74px;
  height: 74px;
  place-items: center;
  border-radius: 999px;
  background: #ecfdf5;
  color: #059669;
  font-size: 36px;
  font-weight: 900;
}

.result-grid {
  display: grid;
  width: min(760px, 100%);
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 4px;

  div {
    padding: 14px;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    background: #f8fafc;
    text-align: left;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 13px;
  }

  strong {
    margin-top: 6px;
    color: #0f172a;
    font-size: 18px;
  }
}

.success-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
  box-shadow: 0 14px 26px rgba(37, 99, 235, 0.2);
}

@media (max-width: 680px) {
  .success-card {
    padding: 24px 18px;
    border-radius: 24px;
  }

  .success-actions,
  .success-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }

  .result-grid {
    grid-template-columns: 1fr;
  }
}
</style>
