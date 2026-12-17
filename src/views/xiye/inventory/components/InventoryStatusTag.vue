<template>
  <el-tag :type="inventoryStatusType(status)" effect="light">{{ status }}</el-tag>
</template>

<script setup lang="ts">
import type { InventoryStatus } from '../types';
import { inventoryStatusType } from '../utils';

defineProps<{
  status: InventoryStatus;
}>();
</script>
