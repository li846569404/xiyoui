<template>
  <el-dialog v-model="visible" title="确认收款" width="520px" append-to-body class="xiye-checkout-dialog">
    <div class="checkout-panel">
      <div class="amount-card">
        <span>应收金额</span>
        <strong>{{ formatMoney(summary.receivableAmount) }}</strong>
        <small>共 {{ summary.totalQty }} 件，优惠 {{ formatMoney(summary.itemDiscountAmount + summary.orderDiscountAmount + summary.roundingAmount) }}</small>
      </div>

      <el-form label-position="top">
        <el-form-item label="收款方式">
          <el-segmented v-model="form.paymentMethod" :options="paymentMethods" />
        </el-form-item>
        <el-form-item label="实收金额">
          <el-input-number v-model="form.paidAmount" :min="0" :precision="2" :step="10" controls-position="right" class="wide-input" />
        </el-form-item>
        <div class="change-line">
          <span>找零金额</span>
          <strong>{{ formatMoney(changeAmount) }}</strong>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="80" show-word-limit placeholder="可选，例如会员备注、瑕疵说明" />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" size="large" :loading="props.loading" @click="confirm">确认已收款</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { PaymentMethod, SaleTotals } from '../types';
import { formatMoney, paymentMethods } from '../utils';

const props = defineProps<{
  summary: SaleTotals;
  loading?: boolean;
}>();

const emit = defineEmits<{
  confirm: [payload: { paymentMethod: PaymentMethod; paidAmount: number; remark: string }];
}>();

const visible = defineModel<boolean>({ default: false });

const form = reactive({
  paymentMethod: '微信' as PaymentMethod,
  paidAmount: 0,
  remark: ''
});

watch(
  () => [visible.value, props.summary.receivableAmount],
  () => {
    if (visible.value) form.paidAmount = props.summary.receivableAmount;
  },
  { immediate: true }
);

const changeAmount = computed(() => Math.max(0, Math.round((form.paidAmount - props.summary.receivableAmount) * 100) / 100));

const confirm = () => {
  emit('confirm', { paymentMethod: form.paymentMethod, paidAmount: form.paidAmount, remark: form.remark });
};
</script>

<style scoped lang="scss">
.checkout-panel {
  display: grid;
  gap: 18px;
}

.amount-card {
  display: grid;
  gap: 6px;
  padding: 22px;
  color: #667085;
  background: linear-gradient(135deg, #f8fbff, #fff);
  border: 1px solid #edf2f7;
  border-radius: 22px;

  strong {
    font-size: 34px;
    line-height: 1;
    color: #111827;
  }

  small {
    color: #98a2b3;
  }
}

.wide-input {
  width: 100%;
}

.change-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  margin: -2px 0 18px;
  color: #667085;
  background: #f8fafc;
  border-radius: 14px;

  strong {
    color: #101828;
  }
}
</style>
