<template>
  <span class="device-status-badge" :class="statusClass(status)">
    <i />
    {{ status }}
  </span>
</template>

<script setup lang="ts">
import { statusClass } from '../utils';

defineProps<{
  status: string;
}>();
</script>

<style scoped lang="scss">
.device-status-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  min-height: 28px;
  padding: 0 10px;
  color: #344054;
  font-size: 13px;
  font-weight: 700;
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

.is-online {
  color: #027a48;
  background: #ecfdf3;
  border-color: #abefc6;

  i {
    background: #12b76a;
  }
}

.is-warning {
  color: #b54708;
  background: #fffaeb;
  border-color: #fedf89;

  i {
    background: #f79009;
  }
}

.is-offline {
  color: #b42318;
  background: #fef3f2;
  border-color: #fecdca;

  i {
    background: #f04438;
  }
}
</style>
