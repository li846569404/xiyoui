<template>
  <el-dialog v-model="visible" :title="copy.title" width="480px" append-to-body>
    <div class="reminder-body">
      <div class="reminder-icon">
        <el-icon><Bell /></el-icon>
      </div>
      <p>{{ copy.content }}</p>
      <el-alert title="当前为前端 Mock 提醒，不会创建订单，也不会触发真实支付。" type="info" :closable="false" />
    </div>
    <template #footer>
      <el-button @click="visible = false">稍后处理</el-button>
      <el-button type="primary" @click="visible = false">我知道了</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { ReminderType } from '../types';
import { reminderCopy } from '../utils';

const props = defineProps<{
  type: ReminderType;
}>();

const visible = defineModel<boolean>({ default: false });
const copy = computed(() => reminderCopy(props.type));
</script>

<style scoped lang="scss">
.reminder-body {
  display: grid;
  gap: 16px;

  p {
    margin: 0;
    color: #475467;
    line-height: 1.8;
  }
}

.reminder-icon {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  font-size: 24px;
  color: #1570ef;
  background: #eff8ff;
  border-radius: 20px;
}
</style>
