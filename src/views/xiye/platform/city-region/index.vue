<template>
  <div class="platform-page city-region-page">
    <PlatformPageHeader title="地区配置" description="统一维护同城发布、城市筛选与平台审核使用的城市选项。">
      <template #actions>
        <el-button icon="Refresh" :loading="loading" @click="loadList">刷新</el-button>
        <el-button v-hasPermi="['xiye:cityRegion:add']" type="primary" icon="Plus" @click="openEdit()">新增城市</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card" aria-label="地区筛选">
      <el-input v-model="query.keyword" clearable prefix-icon="Search" placeholder="城市名称" @keyup.enter="handleQuery" />
      <el-select v-model="query.status" clearable placeholder="全部状态" @change="handleQuery">
        <el-option label="启用" value="0" /><el-option label="停用" value="1" />
      </el-select>
      <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </section>

    <section class="table-card">
      <div v-if="loadError" class="error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="loadList">重试</el-button></div>
      <el-table v-loading="loading" :data="rows" class="clean-table" row-key="regionId">
        <el-table-column label="城市" min-width="150">
          <template #default="{ row }"><div class="entity-cell"><strong>{{ row.cityName }}</strong><span v-if="row.isDefault === 'Y'">默认城市</span></div></template>
        </el-table-column>
        <el-table-column label="城市编码" prop="cityCode" min-width="150" />
        <el-table-column label="行政区划代码" prop="adcode" width="140"><template #default="{ row }">{{ row.adcode || '-' }}</template></el-table-column>
        <el-table-column label="排序" prop="sortOrder" width="80" align="right" />
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }"><el-tag size="small" :type="row.status === '0' ? 'success' : 'info'">{{ row.status === '0' ? '启用' : '停用' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="备注" prop="remark" min-width="180" show-overflow-tooltip><template #default="{ row }">{{ row.remark || '-' }}</template></el-table-column>
        <el-table-column label="操作" width="260" fixed="right" align="right">
          <template #default="{ row }">
            <el-button v-hasPermi="['xiye:cityRegion:edit']" link type="primary" @click="openEdit(row as CityRegionVO)">编辑</el-button>
            <el-button v-hasPermi="['xiye:cityRegion:edit']" link type="primary" :disabled="row.isDefault === 'Y' || row.status !== '0'" @click="makeDefault(row as CityRegionVO)">设为默认</el-button>
            <el-button v-hasPermi="['xiye:cityRegion:edit']" link :type="row.status === '0' ? 'warning' : 'success'" :disabled="row.isDefault === 'Y' && row.status === '0'" @click="toggleStatus(row as CityRegionVO)">
              {{ row.status === '0' ? '停用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无地区配置" /></template>
      </el-table>
    </section>

    <el-drawer v-model="drawerOpen" :title="form.regionId ? '编辑城市' : '新增城市'" size="460px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="城市名称" prop="cityName"><el-input v-model.trim="form.cityName" maxlength="32" placeholder="例如：苏州" /></el-form-item>
        <el-form-item label="城市编码" prop="cityCode"><el-input v-model.trim="form.cityCode" maxlength="32" placeholder="例如：suzhou" /></el-form-item>
        <el-form-item label="行政区划代码" prop="adcode"><el-input v-model.trim="form.adcode" maxlength="12" placeholder="例如：320500" /></el-form-item>
        <el-form-item label="显示排序" prop="sortOrder"><el-input-number v-model="form.sortOrder" :min="0" :max="9999" controls-position="right" /></el-form-item>
        <el-form-item label="启用状态" prop="status">
          <el-radio-group v-model="form.status"><el-radio-button value="0">启用</el-radio-button><el-radio-button value="1">停用</el-radio-button></el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark"><el-input v-model="form.remark" type="textarea" :rows="3" maxlength="255" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="drawerOpen = false">取消</el-button><el-button type="primary" :loading="saving" @click="submit">保存</el-button></template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyePlatformCityRegion" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addCityRegion, listCityRegions, setDefaultCityRegion, updateCityRegion } from '@/api/xiye/platform/city-region';
import type { CityRegionForm, CityRegionQuery, CityRegionVO } from '@/api/xiye/platform/city-region/types';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const loading = ref(false);
const saving = ref(false);
const loadError = ref('');
const rows = ref<CityRegionVO[]>([]);
const drawerOpen = ref(false);
const formRef = ref<FormInstance>();
const query = reactive<CityRegionQuery>({ keyword: '', status: '' });
const form = reactive<CityRegionForm>({ cityCode: '', cityName: '', adcode: '', sortOrder: 0, status: '0', remark: '' });
const rules: FormRules = {
  cityName: [{ required: true, message: '请输入城市名称', trigger: 'blur' }],
  cityCode: [
    { required: true, message: '请输入城市编码', trigger: 'blur' },
    { pattern: /^[a-z][a-z0-9-]*$/, message: '以小写字母开头，仅含小写字母、数字和连字符', trigger: 'blur' }
  ]
};

async function loadList() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listCityRegions(query);
    rows.value = res.data || [];
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '地区配置加载失败';
  } finally {
    loading.value = false;
  }
}

function handleQuery() { void loadList(); }
function resetQuery() { Object.assign(query, { keyword: '', status: '' }); void loadList(); }

function openEdit(row?: CityRegionVO) {
  Object.assign(form, row ? { ...row } : { regionId: undefined, cityCode: '', cityName: '', adcode: '', sortOrder: rows.value.length + 1, status: '0', remark: '' });
  drawerOpen.value = true;
  formRef.value?.clearValidate();
}

async function submit() {
  if (!(await formRef.value?.validate().catch(() => false))) return;
  saving.value = true;
  try {
    if (form.regionId) {
      await updateCityRegion({ ...form });
      ElMessage.success('城市已更新');
    } else {
      await addCityRegion({ ...form });
      ElMessage.success('城市已新增');
    }
    drawerOpen.value = false;
    await loadList();
  } finally {
    saving.value = false;
  }
}

async function makeDefault(row: CityRegionVO) {
  await ElMessageBox.confirm(`将${row.cityName}设为默认城市？客户端首次进入同城时使用该城市。`, '设置默认城市', { type: 'warning' });
  await setDefaultCityRegion(row.regionId);
  ElMessage.success('默认城市已更新');
  await loadList();
}

async function toggleStatus(row: CityRegionVO) {
  const status = row.status === '0' ? '1' : '0';
  await updateCityRegion({ ...row, status });
  ElMessage.success(status === '0' ? '已启用' : '已停用');
  await loadList();
}

onMounted(loadList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
</style>
