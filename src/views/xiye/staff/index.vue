<template>
  <div class="xiye-page xiye-staff-page">
    <XiyePageHeader title="员工管理" description="维护员工账号、角色和所属门店">
      <template #actions><el-button type="primary" icon="Plus" @click="openDrawer()">添加店员</el-button></template>
    </XiyePageHeader>
    <section class="xiye-filter">
      <el-input v-model="query.keyword" class="xiye-filter-keyword" clearable prefix-icon="Search" placeholder="姓名 / 手机号 / 登录账号" @keyup.enter="handleQuery" />
      <el-select v-model="query.storeId" clearable placeholder="门店"><el-option v-for="item in merchantContext.stores" :key="item.storeId" :label="item.storeName" :value="item.storeId" /></el-select>
      <el-select v-model="query.staffRole" clearable placeholder="角色"><el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" /></el-select>
      <el-select v-model="query.status" clearable placeholder="状态"><el-option label="正常" value="normal" /><el-option label="禁用" value="disabled" /></el-select>
      <div class="xiye-filter-actions"><el-button type="primary" icon="Search" @click="handleQuery">查询</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></div>
    </section>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="staffList" row-key="userId">
        <el-table-column label="员工" min-width="190" :fixed="primaryFixed">
          <template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.nickName || row.userName }}</strong><span>{{ row.userName }}</span></div></div></template>
        </el-table-column>
        <el-table-column label="手机号" width="150"><template #default="{ row }">{{ row.phoneNumber || '-' }}</template></el-table-column>
        <el-table-column label="所属门店" prop="storeName" min-width="150" />
        <el-table-column label="角色" width="110"><template #default="{ row }">{{ row.staffRoleName || roleName(row.staffRole) }}</template></el-table-column>
        <el-table-column label="最近登录" min-width="170"><template #default="{ row }">{{ row.lastLoginTime || '暂无登录' }}</template></el-table-column>
        <el-table-column label="状态" width="90" align="center"><template #default="{ row }"><el-tag :type="row.status === 'normal' ? 'success' : 'info'" effect="light">{{ row.status === 'normal' ? '正常' : '禁用' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="210" :fixed="actionFixed" align="right">
          <template #default="{ row }">
            <div class="xiye-row-actions">
              <el-button link type="primary" :disabled="row.isOwner === 'Y'" @click="openDrawer((row as MerchantStaffVO).userId)">编辑</el-button>
              <el-button link type="primary" :disabled="row.isOwner === 'Y'" @click="openResetPassword(row as MerchantStaffVO)">重置密码</el-button>
              <el-button link :type="row.status === 'normal' ? 'danger' : 'success'" :disabled="row.isOwner === 'Y'" @click="handleStatus(row as MerchantStaffVO)">{{ row.status === 'normal' ? '禁用' : '启用' }}</el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无员工账号" /></template>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="min(440px, 100vw)" append-to-body>
      <el-form ref="staffFormRef" :model="form" :rules="rules" label-position="top" class="xiye-dialog-form">
        <el-form-item label="所属门店" prop="storeId"><el-select v-model="form.storeId" placeholder="请选择门店"><el-option v-for="item in merchantContext.stores" :key="item.storeId" :label="item.storeName" :value="item.storeId" /></el-select></el-form-item>
        <el-form-item label="员工姓名" prop="nickName"><el-input v-model="form.nickName" maxlength="30" placeholder="员工姓名" /></el-form-item>
        <el-form-item label="手机号"><el-input v-model="form.phoneNumber" maxlength="20" placeholder="手机号" /></el-form-item>
        <el-form-item label="登录账号" prop="userName"><el-input v-model="form.userName" :disabled="Boolean(currentUserId)" maxlength="30" placeholder="登录账号" /></el-form-item>
        <el-form-item v-if="!currentUserId" label="初始密码" prop="password"><el-input v-model="form.password" show-password placeholder="初始密码" /></el-form-item>
        <el-form-item label="角色" prop="staffRole"><el-select v-model="form.staffRole" placeholder="请选择角色"><el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" /></el-select></el-form-item>
        <el-form-item label="状态"><el-radio-group v-model="form.status"><el-radio-button label="normal">正常</el-radio-button><el-radio-button label="disabled">禁用</el-radio-button></el-radio-group></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" maxlength="200" type="textarea" :rows="3" placeholder="内部备注，可为空" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="drawerVisible = false">取消</el-button><el-button :loading="buttonLoading" type="primary" @click="submitStaff">保存</el-button></template>
    </el-drawer>
    <el-dialog v-model="resetVisible" title="重置员工密码" width="min(380px, 92vw)" append-to-body>
      <el-form label-position="top"><el-form-item label="新密码"><el-input v-model="resetPassword" show-password placeholder="请输入新密码" /></el-form-item></el-form>
      <template #footer><el-button @click="resetVisible = false">取消</el-button><el-button :loading="buttonLoading" type="primary" @click="submitResetPassword">确认重置</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup name="XiyeStaff" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addMerchantStaff, changeMerchantStaffStatus, getMerchantStaff, listMerchantStaff, resetMerchantStaffPassword, updateMerchantStaff } from '@/api/xiye/merchant/staff';
import type { MerchantStaffForm, MerchantStaffQuery, MerchantStaffVO } from '@/api/xiye/merchant/staff/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const merchantContext = useMerchantContextStore();
const { primaryFixed, actionFixed } = useResponsiveTable();
const roleOptions = [{ label: '店长', value: 'manager' }, { label: '收银员', value: 'cashier' }, { label: '仓管', value: 'warehouse' }, { label: '店员', value: 'clerk' }];
const loading = ref(false);
const buttonLoading = ref(false);
const drawerVisible = ref(false);
const resetVisible = ref(false);
const drawerTitle = ref('添加店员');
const currentUserId = ref<string | number>();
const resetUserId = ref<string | number>();
const resetPassword = ref('Xiyo@123456');
const total = ref(0);
const staffList = ref<MerchantStaffVO[]>([]);
const staffFormRef = ref<FormInstance>();
const query = reactive<MerchantStaffQuery>({ pageNum: 1, pageSize: 10, keyword: '', storeId: undefined, staffRole: '', status: '' });
const form = reactive<MerchantStaffForm>({ storeId: undefined, nickName: '', phoneNumber: '', userName: '', password: 'Xiyo@123456', staffRole: 'clerk', status: 'normal', remark: '' });
const rules: FormRules = {
  storeId: [{ required: true, message: '请选择所属门店', trigger: 'change' }],
  nickName: [{ required: true, message: '请输入员工姓名', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }],
  staffRole: [{ required: true, message: '请选择角色', trigger: 'change' }]
};
const roleName = (value: string) => roleOptions.find(item => item.value === value)?.label || value || '-';
const resetForm = () => {
  currentUserId.value = undefined;
  Object.assign(form, { storeId: merchantContext.stores[0]?.storeId, nickName: '', phoneNumber: '', userName: '', password: 'Xiyo@123456', staffRole: 'clerk', status: 'normal', remark: '' });
  staffFormRef.value?.clearValidate();
};
const getList = async () => {
  loading.value = true;
  try {
    const res = await listMerchantStaff(query);
    staffList.value = res.data?.rows || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};
const handleQuery = () => {
  query.pageNum = 1;
  getList();
};
const resetQuery = () => {
  Object.assign(query, { pageNum: 1, keyword: '', storeId: undefined, staffRole: '', status: '' });
  getList();
};
const openDrawer = async (userId?: string | number) => {
  if (!merchantContext.stores.length) await merchantContext.refreshStores();
  resetForm();
  if (userId) {
    drawerTitle.value = '编辑店员';
    currentUserId.value = userId;
    const res = await getMerchantStaff(userId);
    Object.assign(form, { storeId: res.data?.storeId, nickName: res.data?.nickName || '', phoneNumber: res.data?.phoneNumber || '', userName: res.data?.userName || '', password: '', staffRole: res.data?.staffRole || 'clerk', status: res.data?.status || 'normal', remark: res.data?.remark || '' });
  } else {
    drawerTitle.value = '添加店员';
  }
  drawerVisible.value = true;
};
const submitStaff = async () => {
  await staffFormRef.value?.validate();
  buttonLoading.value = true;
  try {
    if (currentUserId.value) {
      await updateMerchantStaff(currentUserId.value, form);
      ElMessage.success('员工已更新');
    } else {
      await addMerchantStaff(form);
      ElMessage.success('员工已新增');
    }
    drawerVisible.value = false;
    await getList();
  } finally {
    buttonLoading.value = false;
  }
};
const handleStatus = async (staff: MerchantStaffVO) => {
  const nextStatus = staff.status === 'normal' ? 'disabled' : 'normal';
  await ElMessageBox.confirm(`确定${nextStatus === 'normal' ? '启用' : '禁用'}员工「${staff.nickName || staff.userName}」吗？`, '提示', { type: 'warning' });
  await changeMerchantStaffStatus(staff.userId, nextStatus);
  ElMessage.success('员工状态已更新');
  await getList();
};
const openResetPassword = (staff: MerchantStaffVO) => {
  resetUserId.value = staff.userId;
  resetPassword.value = 'Xiyo@123456';
  resetVisible.value = true;
};
const submitResetPassword = async () => {
  if (!resetUserId.value || !resetPassword.value) {
    ElMessage.warning('请输入新密码');
    return;
  }
  buttonLoading.value = true;
  try {
    await resetMerchantStaffPassword(resetUserId.value, resetPassword.value);
    ElMessage.success('密码已重置');
    resetVisible.value = false;
  } finally {
    buttonLoading.value = false;
  }
};
onMounted(async () => {
  if (!merchantContext.context) await merchantContext.loadContext().catch(() => undefined);
  getList();
});
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.xiye-row-actions { justify-content: flex-end; }
</style>
