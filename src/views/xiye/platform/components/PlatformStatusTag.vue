<template>
  <span class="platform-status" :class="statusTone(status)">
    <i />
    {{ status }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  status: string;
}>();

const statusTone = (status: string) => {
  if (['正常', '在线', '已支付', '已开通', '启用', '营业中'].some((item) => status.includes(item))) return 'success';
  if (['试用中', '试用', '即将到期', '待支付', '待开通', '即将不足'].some((item) => status.includes(item))) return 'warning';
  if (['已到期', '离线', '已取消', '已关闭', '已停用', '额度不足', '已用尽', '禁用'].some((item) => status.includes(item))) return 'danger';
  return 'info';
};
</script>

<style scoped lang="scss">
.platform-status {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  min-height: 28px;
  padding: 0 10px;
  color: #344054;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  background: #f2f4f7;
  border: 1px solid #eaecf0;
  border-radius: 999px;

  i {
    width: 7px;
    height: 7px;
    margin-right: 7px;
    background: #98a2b3;
    border-radius: 999px;
  }
}

.success {
  color: #027a48;
  background: #ecfdf3;
  border-color: #abefc6;

  i {
    background: #12b76a;
  }
}

.warning {
  color: #b54708;
  background: #fffaeb;
  border-color: #fedf89;

  i {
    background: #f79009;
  }
}

.danger {
  color: #b42318;
  background: #fef3f2;
  border-color: #fecdca;

  i {
    background: #f04438;
  }
}
</style>
