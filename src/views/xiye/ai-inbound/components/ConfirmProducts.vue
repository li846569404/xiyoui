<template>
  <section class="confirm-page">
    <div class="confirm-head">
      <div>
        <span class="eyebrow">步骤 3 / 3</span>
        <h2>AI 识别结果待确认</h2>
        <p>低置信度字段已高亮，人工确认后才会模拟入库。</p>
      </div>
      <div class="head-actions">
        <el-button round icon="Back" @click="$emit('back')">重新上传</el-button>
        <el-button round icon="Setting" @click="$emit('batch')">批量设置利润</el-button>
        <el-button round icon="DocumentChecked" @click="$emit('save')">保存修改</el-button>
        <el-button class="primary-action" type="primary" round icon="Check" :loading="confirming" @click="$emit('confirm')">确认入库</el-button>
      </div>
    </div>

    <InboundSummary :summary="summary" />

    <el-alert
      v-if="products.length === 0"
      title="暂无识别结果"
      description="AI 没有识别出可入库的商品明细，请重新上传更清晰的图片，或检查平台 AI 接口配置。"
      type="info"
      show-icon
      :closable="false"
    />

    <div v-if="products.length > 0" class="desktop-table">
      <el-table :data="products" class="result-table" row-key="id">
        <el-table-column label="商品" min-width="190">
          <template #default="{ row }">
            <div class="product-name">
              <strong>{{ row.name }}</strong>
              <span>{{ row.styleNo }} · {{ row.sourceRemark }}</span>
              <el-tag v-if="row.manualEdited" size="small" type="warning" effect="light">已单独修改</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="颜色 / 尺码" min-width="140">
          <template #default="{ row }">
            <span :class="fieldClass(row, 'color')">{{ row.color }}</span>
            <span> / </span>
            <span :class="fieldClass(row, 'size')">{{ row.size }}</span>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="90">
          <template #default="{ row }">
            <span :class="fieldClass(row, 'quantity')">{{ row.quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="成本价" width="100">
          <template #default="{ row }">
            <span :class="fieldClass(row, 'costPrice')">¥{{ row.costPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column label="零售价" width="100">
          <template #default="{ row }">
            <span :class="fieldClass(row, 'retailPrice')">¥{{ row.retailPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column label="吊牌价" width="100">
          <template #default="{ row }">
            <span :class="fieldClass(row, 'tagPrice')">¥{{ row.tagPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column label="利润" width="110">
            <template #default="{ row }">¥{{ rowProfit(row) }} · {{ rowProfitRate(row) }}%</template>
        </el-table-column>
        <el-table-column label="置信度" width="110">
          <template #default="{ row }">
            <el-tag :type="row.confidence < LOW_CONFIDENCE_LIMIT ? 'warning' : 'success'" effect="light">{{ Math.round(row.confidence * 100) }}%</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" icon="Edit" @click="handleEdit(row)">修改</el-button>
            <el-button link type="danger" icon="Delete" @click="$emit('remove', row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-if="products.length > 0" class="mobile-list">
      <article v-for="item in products" :key="item.id" class="product-card">
        <div class="product-card-head">
          <div>
            <strong>{{ item.name }}</strong>
            <span>{{ item.styleNo }} · {{ item.sourceRemark }}</span>
          </div>
          <el-tag :type="item.confidence < LOW_CONFIDENCE_LIMIT ? 'warning' : 'success'" effect="light">{{ Math.round(item.confidence * 100) }}%</el-tag>
        </div>
        <el-tag v-if="item.manualEdited" class="edited-tag" size="small" type="warning" effect="light">已单独修改</el-tag>
        <div class="mobile-fields">
          <div><span>颜色</span><strong :class="fieldClass(item, 'color')">{{ item.color }}</strong></div>
          <div><span>尺码</span><strong :class="fieldClass(item, 'size')">{{ item.size }}</strong></div>
          <div><span>数量</span><strong :class="fieldClass(item, 'quantity')">{{ item.quantity }} 件</strong></div>
          <div><span>成本价</span><strong :class="fieldClass(item, 'costPrice')">¥{{ item.costPrice }}</strong></div>
          <div><span>零售价</span><strong :class="fieldClass(item, 'retailPrice')">¥{{ item.retailPrice }}</strong></div>
          <div><span>吊牌价</span><strong :class="fieldClass(item, 'tagPrice')">¥{{ item.tagPrice }}</strong></div>
        </div>
        <div class="card-profit">单件利润 ¥{{ calcProfit(item) }} · 利润率 {{ calcProfitRate(item) }}%</div>
        <div class="mobile-actions">
          <el-button round icon="Edit" @click="$emit('edit', item)">修改商品</el-button>
          <el-button round icon="Delete" type="danger" plain @click="$emit('remove', item.id)">删除</el-button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup name="ConfirmProducts" lang="ts">
import InboundSummary from './InboundSummary.vue';
import type { AiInboundProduct, InboundSummary as Summary } from '../types';
import { LOW_CONFIDENCE_LIMIT, calcProfit, calcProfitRate } from '../utils';

defineProps<{
  products: AiInboundProduct[];
  summary: Summary;
  confirming?: boolean;
}>();

const emit = defineEmits<{
  back: [];
  batch: [];
  confirm: [];
  save: [];
  remove: [id: string];
  edit: [product: AiInboundProduct];
}>();

const asProduct = (row: unknown) => row as AiInboundProduct;

const fieldClass = (row: unknown, field: keyof AiInboundProduct['fieldConfidence']) => {
  const product = asProduct(row);
  return product.fieldConfidence[field] !== undefined && product.fieldConfidence[field]! < LOW_CONFIDENCE_LIMIT ? 'low-confidence' : '';
};

const rowProfit = (row: unknown) => calcProfit(asProduct(row));

const rowProfitRate = (row: unknown) => calcProfitRate(asProduct(row));

const handleEdit = (row: unknown) => {
  emit('edit', asProduct(row));
};
</script>

<style scoped lang="scss">
.confirm-page {
  display: grid;
  gap: 18px;
}

.confirm-head,
.desktop-table,
.product-card {
  border: 1px solid rgba(226, 232, 240, 0.88);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.confirm-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 28px;

  h2,
  p {
    margin: 0;
  }

  h2 {
    margin-top: 8px;
    color: #0f172a;
    font-size: 24px;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.head-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

.desktop-table {
  overflow: hidden;
  border-radius: 26px;
}

.result-table {
  width: 100%;
}

.product-name {
  display: grid;
  gap: 5px;

  span {
    color: #64748b;
    font-size: 13px;
  }
}

.low-confidence {
  display: inline-flex;
  padding: 2px 6px;
  border-radius: 8px;
  background: #fff7ed;
  color: #c2410c;
  font-weight: 700;
}

.mobile-list {
  display: none;
}

.product-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 24px;
}

.product-card-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #64748b;
  }
}

.edited-tag {
  width: fit-content;
}

.mobile-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  div {
    padding: 12px;
    border-radius: 16px;
    background: #f8fafc;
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
    margin-top: 5px;
  }
}

.card-profit {
  color: #0f766e;
  font-weight: 700;
}

.mobile-actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 920px) {
  .confirm-head {
    align-items: stretch;
    flex-direction: column;
  }

  .head-actions {
    justify-content: flex-start;
  }
}

@media (max-width: 760px) {
  .desktop-table {
    display: none;
  }

  .mobile-list {
    display: grid;
    gap: 14px;
  }

  .head-actions,
  .head-actions :deep(.el-button),
  .mobile-actions,
  .mobile-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }

  .mobile-fields {
    grid-template-columns: 1fr;
  }
}
</style>
