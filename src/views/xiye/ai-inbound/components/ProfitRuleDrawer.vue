<template>
  <el-dialog v-model="visible" class="profit-dialog" title="批量设置利润" width="620px" append-to-body>
    <el-form label-position="top" class="rule-form">
      <el-form-item label="售价计算方式">
        <el-radio-group v-model="form.priceMode">
          <el-radio-button label="fixed">固定加价</el-radio-button>
          <el-radio-button label="rate">目标利润率</el-radio-button>
          <el-radio-button label="multiple">倍率</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <div class="form-grid">
        <el-form-item v-if="form.priceMode === 'fixed'" label="固定加价金额">
          <el-input-number v-model="form.fixedAmount" :min="0" :step="5" controls-position="right" />
        </el-form-item>
        <el-form-item v-if="form.priceMode === 'rate'" label="目标利润率">
          <el-input-number v-model="form.targetRate" :min="1" :max="90" :step="5" controls-position="right" />
        </el-form-item>
        <el-form-item v-if="form.priceMode === 'multiple'" label="成本倍率">
          <el-input-number v-model="form.multiple" :min="1" :step="0.1" controls-position="right" />
        </el-form-item>
        <el-form-item label="尾数规则">
          <el-select v-model="form.tailRule">
            <el-option label="不处理" value="none" />
            <el-option label="取整到 9" value="to9" />
            <el-option label="取整到 99" value="to99" />
            <el-option label="四舍五入到整十" value="round10" />
          </el-select>
        </el-form-item>
        <el-form-item label="吊牌价规则">
          <el-select v-model="form.tagRule">
            <el-option label="等于零售价" value="same" />
            <el-option label="零售价上浮 20%" value="up20" />
            <el-option label="自定义倍率" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.tagRule === 'custom'" label="吊牌价倍率">
          <el-input-number v-model="form.tagMultiple" :min="1" :step="0.1" controls-position="right" />
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <el-button round @click="visible = false">取消</el-button>
      <el-button type="primary" round @click="$emit('apply', { ...form })">应用规则</el-button>
    </template>
  </el-dialog>
</template>

<script setup name="ProfitRuleDrawer" lang="ts">
import type { ProfitRule } from '../types';

const visible = defineModel<boolean>({ required: true });

defineEmits<{
  apply: [rule: ProfitRule];
}>();

const form = reactive<ProfitRule>({
  priceMode: 'fixed',
  fixedAmount: 80,
  targetRate: 55,
  multiple: 2.2,
  tailRule: 'to9',
  tagRule: 'up20',
  tagMultiple: 1.3
});
</script>

<style scoped lang="scss">
.rule-form {
  padding-top: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 16px;
}

:deep(.el-input-number),
:deep(.el-select) {
  width: 100%;
}

@media (max-width: 680px) {
  :global(.profit-dialog) {
    width: 100% !important;
    max-width: none;
    margin: 0 !important;
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: 24px 24px 0 0;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
