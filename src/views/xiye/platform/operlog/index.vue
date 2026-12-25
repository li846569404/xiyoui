<template>
  <div class="platform-page operlog-page">
    <PlatformPageHeader title="操作日志" description="查询系统真实记录的操作模块、操作人、请求结果和耗时。">
      <template #actions><el-button icon="Refresh" :loading="loading" @click="getList">刷新</el-button></template>
    </PlatformPageHeader>

    <section class="filter-card" aria-label="操作日志筛选">
      <el-input v-model="query.title" clearable placeholder="系统模块" @keyup.enter="handleQuery" />
      <el-input v-model="query.operName" clearable placeholder="操作人员" @keyup.enter="handleQuery" />
      <el-input v-model="query.operIp" clearable placeholder="操作地址" @keyup.enter="handleQuery" />
      <el-select v-model="query.businessType" clearable placeholder="操作类型">
        <el-option v-for="item in sys_oper_type" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="操作状态">
        <el-option label="正常" value="0" /><el-option label="失败" value="1" />
      </el-select>
      <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </section>

    <section class="table-card">
      <div v-if="loadError" class="error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="getList">重试</el-button></div>
      <el-table v-loading="loading" :data="rows" class="clean-table" row-key="operId">
        <el-table-column label="日志编号" prop="operId" width="110" />
        <el-table-column label="系统模块" prop="title" min-width="180" show-overflow-tooltip />
        <el-table-column label="操作类型" width="110" align="center">
          <template #default="{ row }"><dict-tag :options="sys_oper_type" :value="row.businessType" /></template>
        </el-table-column>
        <el-table-column label="操作人员" prop="operName" width="120" />
        <el-table-column label="请求" width="90" align="center" prop="requestMethod" />
        <el-table-column label="操作地址" prop="operIp" width="130" />
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }"><el-tag size="small" :type="row.status === 0 ? 'success' : 'danger'">{{ row.status === 0 ? '正常' : '失败' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作时间" prop="operTime" width="170" />
        <el-table-column label="耗时" width="100" align="right"><template #default="{ row }">{{ row.costTime }} ms</template></el-table-column>
        <el-table-column label="操作" width="80" fixed="right" align="right">
          <template #default="{ row }"><el-button v-hasPermi="['monitor:operlog:query']" link type="primary" @click="detailRef?.openDialog(row as OperLogVO)">详情</el-button></template>
        </el-table-column>
        <template #empty><el-empty description="暂无操作日志" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>
    <OperInfoDialog ref="detailRef" />
  </div>
</template>

<script setup name="XiyePlatformOperlog" lang="ts">
import { list } from '@/api/monitor/operlog';
import type { OperLogQuery, OperLogVO } from '@/api/monitor/operlog/types';
import OperInfoDialog from '@/views/monitor/operlog/operInfoDialog.vue';
import { useDateRangeQuery } from '@/hooks/form/useDateRangeQuery';
import { useDict } from '@/utils/dict';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const { sys_oper_type } = toRefs<any>(useDict('sys_oper_type'));
const { applyDateRange } = useDateRangeQuery();
const loading = ref(false);
const loadError = ref('');
const total = ref(0);
const rows = ref<OperLogVO[]>([]);
const detailRef = ref<InstanceType<typeof OperInfoDialog>>();
const query = reactive<OperLogQuery>({
  pageNum: 1,
  pageSize: 10,
  operIp: '',
  title: '',
  operName: '',
  userId: '',
  deptId: '',
  clientKey: '',
  deviceType: '',
  browser: '',
  os: '',
  businessType: '',
  status: '',
  orderByColumn: 'operTime',
  isAsc: 'descending'
});

async function getList() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await list(applyDateRange(query));
    rows.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    rows.value = [];
    loadError.value = error instanceof Error ? error.message : '操作日志加载失败';
  } finally {
    loading.value = false;
  }
}

function handleQuery() {
  query.pageNum = 1;
  void getList();
}

function resetQuery() {
  Object.assign(query, { pageNum: 1, operIp: '', title: '', operName: '', businessType: '', status: '' });
  void getList();
}

onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
</style>
