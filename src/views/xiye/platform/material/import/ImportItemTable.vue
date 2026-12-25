<template>
  <el-table v-loading="loading" :data="items" size="small" class="compact-table" row-key="itemId" max-height="340">
    <el-table-column label="库" width="78">
      <template #default="{ row }">{{ row.libraryKind === 'pose' ? '姿势' : '服装' }}</template>
    </el-table-column>
    <el-table-column label="外部编号" prop="externalId" min-width="140">
      <template #default="{ row }"><span class="mono">{{ row.externalId }}</span></template>
    </el-table-column>
    <el-table-column label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="statusType(row.status)" size="small" effect="plain">{{ label(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column label="动作" prop="action" width="100" />
    <el-table-column label="文件" prop="assetCount" width="66" align="right" />
    <el-table-column label="结果 / 错误" min-width="260">
      <template #default="{ row }">
        <span :title="row.errorDetail || row.message">{{ row.errorDetail || row.message || (row.status === 'PENDING' ? '等待执行' : '') }}</span>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import type { MaterialImportItem } from '@/api/xiye/platform/material/types';
import { label, statusType } from '../utils';

defineProps<{
  items: MaterialImportItem[];
  loading?: boolean;
}>();
</script>

<style scoped>
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}
</style>
