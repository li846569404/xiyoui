<template>
  <div class="xiye-staff-page">
    <section class="staff-hero">
      <div>
        <span>西野序 · 衣令</span>
        <h1>员工管理</h1>
        <p>老板可在商户端添加店员、绑定门店并管理账号状态。员工登录后只会看到自己绑定的门店范围。</p>
      </div>
      <el-button type="primary" size="large" round icon="Plus" @click="openDrawer()">添加店员</el-button>
    </section>

    <section class="staff-filter">
      <el-input v-model="query.keyword" clearable placeholder="员工姓名 / 手机号 / 登录账号" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.storeId" clearable placeholder="门店">
        <el-option v-for="item in merchantContext.stores" :key="item.storeId" :label="item.storeName" :value="item.storeId" />
      </el-select>
      <el-select v-model="query.staffRole" clearable placeholder="角色">
        <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="query.status" clearable placeholder="状态">
        <el-option label="正常" value="normal" />
        <el-option label="禁用" value="disabled" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="staff-grid">
      <article v-for="item in staffList" :key="item.userId" class="staff-card">
        <div class="staff-card-head">
          <div>
            <strong>{{ item.nickName || item.userName }}</strong>
            <span>{{ item.userName }} · {{ item.phoneNumber || '-' }}</span>
          </div>
          <el-tag :type="item.status === 'normal' ? 'success' : 'info'" effect="light" round>
            {{ item.status === 'normal' ? '正常' : '禁用' }}
          </el-tag>
        </div>
        <div class="staff-meta">
          <span>{{ item.storeName || '-' }}</span>
          <span>{{ item.staffRoleName || roleName(item.staffRole) }}</span>
          <span>{{ item.lastLoginTime || '暂无登录' }}</span>
        </div>
        <div class="actions">
          <el-button :disabled="item.isOwner === 'Y'" @click="openDrawer(item.userId)">编辑</el-button>
          <el-button :disabled="item.isOwner === 'Y'" @click="openResetPassword(item)">重置密码</el-button>
          <el-button :disabled="item.isOwner === 'Y'" :type="item.status === 'normal' ? 'danger' : 'success'" plain @click="handleStatus(item)">
            {{ item.status === 'normal' ? '禁用' : '启用' }}
          </el-button>
        </div>
      </article>

      <el-empty v-if="!loading && staffList.length === 0" class="empty-state" description="暂无员工账号" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="440px" append-to-body>
      <el-form ref="staffFormRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="所属门店" prop="storeId">
          <el-select v-model="form.storeId" placeholder="请选择门店">
            <el-option v-for="item in merchantContext.stores" :key="item.storeId" :label="item.storeName" :value="item.storeId" />
          </el-select>
        </el-form-item>
        <el-form-item label="员工姓名" prop="nickName">
          <el-input v-model="form.nickName" maxlength="30" placeholder="员工姓名" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phoneNumber" maxlength="20" placeholder="手机号" />
        </el-form-item>
        <el-form-item label="登录账号" prop="userName">
          <el-input v-model="form.userName" :disabled="Boolean(currentUserId)" maxlength="30" placeholder="登录账号" />
        </el-form-item>
        <el-form-item v-if="!currentUserId" label="初始密码" prop="password">
          <el-input v-model="form.password" show-password placeholder="初始密码" />
        </el-form-item>
        <el-form-item label="角色" prop="staffRole">
          <el-select v-model="form.staffRole" placeholder="请选择角色">
            <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio-button label="normal">正常</el-radio-button>
            <el-radio-button label="disabled">禁用</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" maxlength="200" type="textarea" :rows="3" placeholder="内部备注，可为空" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitStaff">保存</el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="resetVisible" title="重置员工密码" width="380px" append-to-body>
      <el-form label-position="top">
        <el-form-item label="新密码">
          <el-input v-model="resetPassword" show-password placeholder="请输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetVisible = false">取消</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitResetPassword">确认重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="XiyeStaff" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addMerchantStaff, changeMerchantStaffStatus, getMerchantStaff, listMerchantStaff, resetMerchantStaffPassword, updateMerchantStaff } from '@/api/xiye/merchant/staff';
import type { MerchantStaffForm, MerchantStaffQuery, MerchantStaffVO } from '@/api/xiye/merchant/staff/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const merchantContext = useMerchantContextStore();
const roleOptions = [
  { label: '店长', value: 'manager' },
  { label: '收银员', value: 'cashier' },
  { label: '仓管', value: 'warehouse' },
  { label: '店员', value: 'clerk' }
];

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

const query = reactive<MerchantStaffQuery>({
  pageNum: 1,
  pageSize: 10,
  keyword: '',
  storeId: undefined,
  staffRole: '',
  status: ''
});

const form = reactive<MerchantStaffForm>({
  storeId: undefined,
  nickName: '',
  phoneNumber: '',
  userName: '',
  password: 'Xiyo@123456',
  staffRole: 'clerk',
  status: 'normal',
  remark: ''
});

const rules: FormRules = {
  storeId: [{ required: true, message: '请选择所属门店', trigger: 'change' }],
  nickName: [{ required: true, message: '请输入员工姓名', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }],
  staffRole: [{ required: true, message: '请选择角色', trigger: 'change' }]
};

const roleName = (value: string) => roleOptions.find((item) => item.value === value)?.label || value || '-';

const resetForm = () => {
  currentUserId.value = undefined;
  Object.assign(form, {
    storeId: merchantContext.stores[0]?.storeId,
    nickName: '',
    phoneNumber: '',
    userName: '',
    password: 'Xiyo@123456',
    staffRole: 'clerk',
    status: 'normal',
    remark: ''
  });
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
  if (!merchantContext.stores.length) {
    await merchantContext.refreshStores();
  }
  resetForm();
  if (userId) {
    drawerTitle.value = '编辑店员';
    currentUserId.value = userId;
    const res = await getMerchantStaff(userId);
    Object.assign(form, {
      storeId: res.data?.storeId,
      nickName: res.data?.nickName || '',
      phoneNumber: res.data?.phoneNumber || '',
      userName: res.data?.userName || '',
      password: '',
      staffRole: res.data?.staffRole || 'clerk',
      status: res.data?.status || 'normal',
      remark: res.data?.remark || ''
    });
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
  if (!merchantContext.context) {
    await merchantContext.loadContext().catch(() => undefined);
  }
  getList();
});
</script>

<style scoped lang="scss">
.xiye-staff-page {
  min-height: calc(100vh - 84px);
  display: grid;
  align-content: start;
  gap: 20px;
  padding: 26px;
  background: linear-gradient(180deg, #f8fbff 0%, #f5f7fb 100%);
}

.staff-hero,
.staff-filter,
.staff-card {
  background: #fff;
  border: 1px solid rgb(226 232 240 / 86%);
  border-radius: 30px;
  box-shadow: 0 18px 44px rgb(15 23 42 / 7%);
}

.staff-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 30px;

  span,
  p {
    color: #667085;
  }

  h1 {
    margin: 8px 0;
    color: #101828;
  }

  p {
    max-width: 720px;
    margin: 0;
    line-height: 1.7;
  }
}

.staff-filter {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) 170px 150px 130px auto auto;
  gap: 12px;
  padding: 18px;
}

.staff-grid {
  min-height: 260px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 18px;
}

.staff-card {
  display: grid;
  gap: 14px;
  padding: 20px;
}

.staff-card-head {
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

.staff-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  span {
    min-width: 0;
    padding: 10px;
    overflow: hidden;
    color: #344054;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: #f8fafc;
    border-radius: 14px;
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-state {
  grid-column: 1 / -1;
  min-height: 260px;
  border: 1px dashed #cbd5e1;
  border-radius: 26px;
  background: rgb(255 255 255 / 72%);
}

@media (max-width: 920px) {
  .staff-filter {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 760px) {
  .xiye-staff-page {
    padding: 14px;
  }

  .staff-hero,
  .staff-filter,
  .staff-meta {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
