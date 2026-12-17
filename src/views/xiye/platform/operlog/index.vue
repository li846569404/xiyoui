<template>
  <div class="platform-page operlog-page">
    <PlatformPageHeader eyebrow="Audit Log" title="平台审计记录" description="跟踪套餐调整、额度变更、价格修改、停用商户和重置密码等关键操作。" />

    <section class="filter-card refined-filter">
      <el-input v-model="query.operator" clearable placeholder="操作人">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.type" clearable placeholder="操作类型">
        <el-option v-for="item in types" :key="item" :label="item" :value="item" />
      </el-select>
      <el-date-picker v-model="query.dateRange" type="daterange" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD" />
    </section>

    <section class="table-card desktop-table">
      <el-table :data="filteredLogs" class="clean-table" row-key="id">
        <el-table-column label="操作" min-width="240">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.type }}</strong>
              <span>{{ row.target }} · {{ row.operator }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="变更前" min-width="160" prop="before" />
        <el-table-column label="变更后" min-width="160" prop="after" />
        <el-table-column label="时间" width="170" prop="operatedAt" />
        <el-table-column label="IP 地址" width="130" prop="ip" />
        <el-table-column label="备注" min-width="160" prop="remark" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default>
            <el-button link type="primary" @click="ElMessage.info('操作详情 Mock')">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <PlatformEmptyState v-if="!filteredLogs.length" />
    </section>

    <section class="mobile-card-list">
      <article v-for="item in filteredLogs" :key="item.id" class="support-card">
        <div class="support-head">
          <div><strong>{{ item.type }}</strong><span>{{ item.operator }} · {{ item.operatedAt }}</span></div>
          <el-button link type="primary" @click="ElMessage.info('操作详情 Mock')">详情</el-button>
        </div>
        <p>{{ item.target }}：{{ item.before }} → {{ item.after }}</p>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyePlatformOperlog" lang="ts">
import { ElMessage } from 'element-plus';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import { operLogs } from '../mock';

const query = reactive({ operator: '', type: '', dateRange: [] as string[] });
const types = [...new Set(operLogs.map((item) => item.type))];
const filteredLogs = computed(() =>
  operLogs.filter((item) => {
    const date = item.operatedAt.slice(0, 10);
    return (!query.operator || item.operator.includes(query.operator)) && (!query.type || item.type === query.type) && (!query.dateRange.length || (date >= query.dateRange[0] && date <= query.dateRange[1]));
  })
);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: minmax(240px, 1fr) 220px 300px;
}

.support-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 24px;
  box-shadow: 0 14px 34px rgb(15 23 42 / 7%);

  p {
    margin: 0;
    color: #667085;
  }
}

.support-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #667085;
  }
}

@media (max-width: 980px) {
  .refined-filter {
    grid-template-columns: 1fr;
  }
}
</style>
