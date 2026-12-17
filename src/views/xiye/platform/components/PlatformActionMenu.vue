<template>
  <div class="platform-action-menu">
    <el-button v-if="primaryText" type="primary" @click="$emit('primary')">{{ primaryText }}</el-button>
    <el-dropdown v-if="items.length" trigger="click" @command="(command) => $emit('command', command)">
      <el-button>
        更多
        <el-icon class="el-icon--right"><ArrowDown /></el-icon>
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-for="item in items" :key="item.command" :command="item.command" :disabled="item.disabled" :divided="item.divided">
            {{ item.label }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  primaryText?: string;
  items: Array<{
    label: string;
    command: string;
    disabled?: boolean;
    divided?: boolean;
  }>;
}>();

defineEmits<{
  primary: [];
  command: [command: string];
}>();
</script>

<style scoped lang="scss">
.platform-action-menu {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 640px) {
  .platform-action-menu {
    width: 100%;

    :deep(.el-button),
    :deep(.el-dropdown) {
      flex: 1;
    }
  }
}
</style>
