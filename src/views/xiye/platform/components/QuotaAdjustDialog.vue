<template>
  <el-dialog v-model="visible" :title="`${mode} AI 额度`" width="520px" append-to-body class="quota-dialog">
    <div class="quota-dialog-head">
      <strong>{{ merchantName }}</strong>
      <span>本次只记录前端 Mock，不会写入真实额度账户。</span>
    </div>
    <el-form label-position="top">
      <el-form-item label="商户">
        <el-input :model-value="merchantName" disabled />
      </el-form-item>
      <el-form-item label="调整数量">
        <el-input-number v-model="amount" :min="1" :step="10" controls-position="right" class="wide-input" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="remark" type="textarea" :rows="3" placeholder="填写调整原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submit">提交 Mock</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';

const props = defineProps<{
  merchantName: string;
  mode: '赠送' | '扣减';
}>();

const visible = defineModel<boolean>({ default: false });
const amount = ref(100);
const remark = ref('');

const submit = () => {
  ElMessage.success(`${props.merchantName} 已模拟${props.mode} ${amount.value} 次 AI 额度`);
  visible.value = false;
};
</script>

<style scoped lang="scss">
.quota-dialog-head {
  display: grid;
  gap: 6px;
  padding: 16px;
  margin-bottom: 16px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 18px;

  strong {
    color: #101828;
  }

  span {
    color: #667085;
    font-size: 13px;
  }
}

.wide-input {
  width: 100%;
}
</style>
