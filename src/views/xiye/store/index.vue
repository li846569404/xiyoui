<template>
  <div class="xiye-page xiye-store-page">
    <XiyePageHeader title="门店管理" description="维护门店资料、营业状态和默认门店">
      <template #actions><el-button type="primary" icon="Plus" @click="openDrawer()">新增门店</el-button></template>
    </XiyePageHeader>

    <section class="xiye-filter" aria-label="门店筛选">
      <el-input v-model="query.storeName" clearable prefix-icon="Search" placeholder="门店名称" @keyup.enter="handleQuery" />
      <el-input v-model="query.contactPhone" clearable placeholder="联系电话" @keyup.enter="handleQuery" />
      <el-select v-model="query.status" clearable placeholder="状态">
        <el-option label="正常" value="normal" />
        <el-option label="停用" value="disabled" />
      </el-select>
      <div class="xiye-filter-actions">
        <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </section>

    <section class="xiye-table-panel">
      <div v-if="loadError" class="xiye-error-state" role="alert"><span>{{ loadError }}</span><el-button size="small" @click="getList">重试</el-button></div>
      <el-table v-loading="loading" :data="storeList" row-key="storeId">
        <el-table-column label="门店名称" min-width="190" :fixed="primaryFixed">
          <template #default="{ row }">
            <div class="xiye-primary-cell">
              <div><strong>{{ row.storeName }}</strong><span v-if="row.isDefault === 'Y'">默认门店</span></div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="门店编码" prop="storeCode" min-width="140" />
        <el-table-column label="联系人" prop="contactName" width="120"><template #default="{ row }">{{ row.contactName || '-' }}</template></el-table-column>
        <el-table-column label="联系电话" prop="contactPhone" width="150"><template #default="{ row }">{{ row.contactPhone || '-' }}</template></el-table-column>
        <el-table-column label="地址" min-width="240" show-overflow-tooltip><template #default="{ row }">{{ row.address || '未填写地址' }}</template></el-table-column>
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }"><el-tag :type="row.status === 'normal' ? 'success' : 'info'" effect="light">{{ row.status === 'normal' ? '正常' : '停用' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="210" :fixed="actionFixed" align="right">
          <template #default="{ row }">
            <div class="xiye-row-actions">
              <el-button link type="primary" @click="openDrawer((row as MerchantStoreVO).storeId)">编辑</el-button>
              <el-button link type="primary" :disabled="row.isDefault === 'Y'" @click="handleSetDefault(row as MerchantStoreVO)">设为默认</el-button>
              <el-button link :type="row.status === 'normal' ? 'danger' : 'success'" @click="handleStatus(row as MerchantStoreVO)">{{ row.status === 'normal' ? '停用' : '启用' }}</el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无门店，请先新增门店" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="min(440px, 100vw)" append-to-body>
      <el-form ref="storeFormRef" :model="form" :rules="rules" label-position="top" class="xiye-dialog-form">
        <el-form-item label="门店名称" prop="storeName"><el-input v-model="form.storeName" maxlength="60" placeholder="例如：总店" /></el-form-item>
        <el-form-item label="联系人"><el-input v-model="form.contactName" maxlength="30" placeholder="门店联系人" /></el-form-item>
        <el-form-item label="联系电话"><el-input v-model="form.contactPhone" maxlength="20" placeholder="手机号或座机" /></el-form-item>
        <el-form-item label="门店地址"><el-input v-model="form.address" maxlength="200" type="textarea" :rows="3" show-word-limit placeholder="门店详细地址" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status"><el-radio-button label="normal">正常</el-radio-button><el-radio-button label="disabled">停用</el-radio-button></el-radio-group>
        </el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" maxlength="200" type="textarea" :rows="3" placeholder="内部备注，可为空" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="drawerVisible = false">取消</el-button><el-button :loading="buttonLoading" type="primary" @click="submitForm">保存</el-button></template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyeStore" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addMerchantStore, changeMerchantStoreStatus, getMerchantStore, listMerchantStore, setDefaultMerchantStore, updateMerchantStore } from '@/api/xiye/merchant/store';
import type { MerchantStoreForm, MerchantStoreQuery, MerchantStoreVO } from '@/api/xiye/merchant/store/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const merchantContext = useMerchantContextStore();
const { primaryFixed, actionFixed } = useResponsiveTable();
const loading = ref(false);
const loadError = ref('');
const buttonLoading = ref(false);
const drawerVisible = ref(false);
const drawerTitle = ref('新增门店');
const currentStoreId = ref<string | number>();
const total = ref(0);
const storeList = ref<MerchantStoreVO[]>([]);
const storeFormRef = ref<FormInstance>();
const query = reactive<MerchantStoreQuery>({ pageNum: 1, pageSize: 10, storeName: '', contactPhone: '', status: '' });
const form = reactive<MerchantStoreForm>({ storeName: '', contactName: '', contactPhone: '', address: '', status: 'normal', remark: '' });
const rules: FormRules = { storeName: [{ required: true, message: '请输入门店名称', trigger: 'blur' }] };

const resetForm = () => {
  currentStoreId.value = undefined;
  Object.assign(form, { storeName: '', contactName: '', contactPhone: '', address: '', status: 'normal', remark: '' });
  storeFormRef.value?.clearValidate();
};
const getList = async () => {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listMerchantStore(query);
    storeList.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '门店加载失败，请重试';
  } finally {
    loading.value = false;
  }
};
const handleQuery = () => {
  query.pageNum = 1;
  getList();
};
const resetQuery = () => {
  Object.assign(query, { pageNum: 1, storeName: '', contactPhone: '', status: '' });
  getList();
};
const openDrawer = async (storeId?: string | number) => {
  resetForm();
  if (storeId) {
    drawerTitle.value = '编辑门店';
    currentStoreId.value = storeId;
    const res = await getMerchantStore(storeId);
    Object.assign(form, {
      storeName: res.data?.storeName || '',
      contactName: res.data?.contactName || '',
      contactPhone: res.data?.contactPhone || '',
      address: res.data?.address || '',
      status: res.data?.status || 'normal',
      remark: res.data?.remark || ''
    });
  } else {
    drawerTitle.value = '新增门店';
  }
  drawerVisible.value = true;
};
const submitForm = async () => {
  await storeFormRef.value?.validate();
  buttonLoading.value = true;
  try {
    if (currentStoreId.value) {
      await updateMerchantStore(currentStoreId.value, form);
      ElMessage.success('门店已更新');
    } else {
      await addMerchantStore(form);
      ElMessage.success('门店已新增');
    }
    drawerVisible.value = false;
    await getList();
    await merchantContext.refreshStores();
  } finally {
    buttonLoading.value = false;
  }
};
const handleStatus = async (store: MerchantStoreVO) => {
  const nextStatus = store.status === 'normal' ? 'disabled' : 'normal';
  await ElMessageBox.confirm(`确定${nextStatus === 'normal' ? '启用' : '停用'}门店「${store.storeName}」吗？`, '提示', { type: 'warning' });
  await changeMerchantStoreStatus(store.storeId, nextStatus);
  ElMessage.success('门店状态已更新');
  await getList();
  await merchantContext.refreshStores();
};
const handleSetDefault = async (store: MerchantStoreVO) => {
  await setDefaultMerchantStore(store.storeId);
  ElMessage.success('默认门店已更新');
  await getList();
  await merchantContext.refreshStores();
};
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.xiye-row-actions {
  justify-content: flex-end;

  .el-button + .el-button {
    margin-left: 0;
  }
}
</style>
