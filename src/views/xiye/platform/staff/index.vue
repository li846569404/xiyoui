<template>
  <div class="platform-page">
    <PlatformPageHeader v-if="!embedded" title="员工查询" description="跨商户查看和维护真实员工账号及门店绑定。">
      <template #actions>
        <el-button type="primary" @click="openDrawer()">新增员工</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card staff-filter">
      <el-input v-model="query.keyword" clearable placeholder="商户名称 / 员工姓名 / 手机号 / 登录账号" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-if="!embedded" v-model="query.tenantId" clearable placeholder="商户">
        <el-option v-for="item in merchantOptions" :key="item.tenantId" :label="item.label" :value="item.tenantId" />
      </el-select>
      <el-select v-model="query.storeId" clearable placeholder="门店">
        <el-option v-for="item in filteredStoreOptions" :key="item.storeId" :label="item.storeName" :value="item.storeId" />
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

    <section v-loading="loading" class="table-card desktop-table">
      <el-table :data="staffList" class="clean-table" row-key="userId">
        <el-table-column label="商户 / 门店" min-width="220">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.merchantName }}</strong>
              <span>{{ row.storeName || '-' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="员工" min-width="220">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.nickName || row.userName }}</strong>
              <span>{{ row.phoneNumber || '-' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="登录账号" width="150" prop="userName" />
        <el-table-column label="角色" width="110">
          <template #default="{ row }">{{ row.staffRoleName || roleName(row.staffRole) }}</template>
        </el-table-column>
        <el-table-column label="最近登录" width="170">
          <template #default="{ row }">{{ formatDateTime(row.lastLoginTime) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }"><PlatformStatusTag :status="statusLabel(row.status)" /></template>
        </el-table-column>
        <el-table-column label="操作" width="220">
          <template #default="{ row }">
            <PlatformActionMenu
              primary-text="编辑"
              :items="staffActions(row as PlatformStaffVO)"
              @primary="openDrawer(row.userId)"
              @command="(command) => handleAction(command, row as PlatformStaffVO)"
            />
          </template>
        </el-table-column>
      </el-table>
      <PlatformEmptyState v-if="!loading && !staffList.length" title="暂无员工账号" description="当前筛选条件下没有员工账号记录。" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />

    <section class="mobile-card-list">
      <article v-for="item in staffList" :key="item.userId" class="support-card">
        <div class="support-head">
          <div>
            <strong>{{ item.nickName || item.userName }}</strong>
            <span>{{ item.merchantName }} · {{ item.storeName || '-' }}</span>
          </div>
          <PlatformStatusTag :status="statusLabel(item.status)" />
        </div>
        <p>{{ item.userName }} · {{ item.staffRoleName || roleName(item.staffRole) }} · {{ item.phoneNumber || '-' }}</p>
        <PlatformActionMenu
          primary-text="编辑"
          :items="staffActions(item)"
          @primary="openDrawer(item.userId)"
          @command="(command) => handleAction(command, item)"
        />
      </article>
    </section>

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="440px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="所属商户" prop="tenantId">
          <el-select v-model="form.tenantId" :disabled="Boolean(currentUserId) || embedded" @change="handleMerchantChange">
            <el-option v-for="item in merchantOptions" :key="item.tenantId" :label="item.label" :value="item.tenantId" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属门店" prop="storeId">
          <el-select v-model="form.storeId">
            <el-option v-for="item in currentStoreOptions" :key="item.storeId" :label="item.storeName" :value="item.storeId" />
          </el-select>
        </el-form-item>
        <el-form-item label="员工姓名" prop="nickName"><el-input v-model="form.nickName" /></el-form-item>
        <el-form-item label="手机号"><el-input v-model="form.phoneNumber" /></el-form-item>
        <el-form-item label="登录账号" prop="userName"><el-input v-model="form.userName" :disabled="Boolean(currentUserId)" /></el-form-item>
        <el-form-item v-if="!currentUserId" label="初始密码" prop="password"><el-input v-model="form.password" show-password /></el-form-item>
        <el-form-item label="角色" prop="staffRole">
          <el-select v-model="form.staffRole">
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
          <el-input v-model="form.remark" type="textarea" :rows="3" />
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

<script setup name="XiyePlatformStaff" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { listMerchant } from '@/api/xiye/platform/merchant';
import { addPlatformStaff, changePlatformStaffStatus, getPlatformStaff, listPlatformStaff, resetPlatformStaffPassword, updatePlatformStaff } from '@/api/xiye/platform/staff';
import type { PlatformStaffForm, PlatformStaffQuery, PlatformStaffVO } from '@/api/xiye/platform/staff/types';
import { listPlatformStore } from '@/api/xiye/platform/store';
import PlatformActionMenu from '../components/PlatformActionMenu.vue';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';

const props = withDefaults(defineProps<{ embedded?: boolean; tenantId?: string }>(), { embedded: false, tenantId: '' });

const roleOptions = [
  { label: '店长', value: 'manager' },
  { label: '收银员', value: 'cashier' },
  { label: '仓管', value: 'warehouse' },
  { label: '店员', value: 'clerk' }
];
const roleLabelMap: Record<string, string> = {
  owner: '老板',
  manager: '店长',
  cashier: '收银员',
  warehouse: '仓管',
  clerk: '店员'
};

const loading = ref(false);
const buttonLoading = ref(false);
const drawerVisible = ref(false);
const resetVisible = ref(false);
const drawerTitle = ref('新增员工');
const currentUserId = ref<string | number>();
const resetUserId = ref<string | number>();
const resetPassword = ref('Xiyo@123456');
const total = ref(0);
const formRef = ref<FormInstance>();
const staffList = ref<PlatformStaffVO[]>([]);
const merchantOptions = ref<Array<{ tenantId: string; label: string }>>([]);
const allStores = ref<Array<{ storeId: string | number; tenantId: string; storeName: string }>>([]);

const query = reactive<PlatformStaffQuery>({
  pageNum: 1,
  pageSize: 10,
  tenantId: props.tenantId,
  keyword: '',
  storeId: undefined,
  staffRole: '',
  status: ''
});

const form = reactive<PlatformStaffForm>({
  tenantId: '',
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
  tenantId: [{ required: true, message: '请选择所属商户', trigger: 'change' }],
  storeId: [{ required: true, message: '请选择所属门店', trigger: 'change' }],
  nickName: [{ required: true, message: '请输入员工姓名', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }],
  staffRole: [{ required: true, message: '请选择角色', trigger: 'change' }]
};

const filteredStoreOptions = computed(() =>
  query.tenantId ? allStores.value.filter((item) => item.tenantId === query.tenantId) : allStores.value
);
const currentStoreOptions = computed(() => allStores.value.filter((item) => item.tenantId === form.tenantId));

const roleName = (role?: string) => roleLabelMap[role || ''] || role || '-';
const statusLabel = (status?: string) => (status === 'disabled' ? '禁用' : '正常');

const staffActions = (row: PlatformStaffVO) => [
  { label: '重置密码', command: 'reset' },
  { label: row.status === 'normal' ? '禁用' : '启用', command: row.status === 'normal' ? 'disable' : 'enable' }
];

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '暂无登录');

const resetForm = () => {
  currentUserId.value = undefined;
  Object.assign(form, {
    tenantId: props.tenantId || merchantOptions.value[0]?.tenantId || '',
    storeId: undefined,
    nickName: '',
    phoneNumber: '',
    userName: '',
    password: 'Xiyo@123456',
    staffRole: 'clerk',
    status: 'normal',
    remark: ''
  });
  form.storeId = currentStoreOptions.value[0]?.storeId;
  formRef.value?.clearValidate();
};

const loadOptions = async () => {
  const [merchantRes, storeRes] = await Promise.all([
    listMerchant({ pageNum: 1, pageSize: 500 }),
    listPlatformStore({ pageNum: 1, pageSize: 1000 })
  ]);
  merchantOptions.value = (merchantRes.data?.rows || []).map((item) => ({
    tenantId: item.tenantId,
    label: item.merchantName
  }));
  allStores.value = (storeRes.data?.rows || []).map((item) => ({
    storeId: item.storeId,
    tenantId: item.tenantId,
    storeName: item.storeName
  }));
  if (!form.tenantId) {
    form.tenantId = props.tenantId || merchantOptions.value[0]?.tenantId || '';
    form.storeId = currentStoreOptions.value[0]?.storeId;
  }
};

const getList = async () => {
  loading.value = true;
  try {
    const res = await listPlatformStaff(query);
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
  Object.assign(query, {
    pageNum: 1,
    pageSize: 10,
    tenantId: props.tenantId,
    keyword: '',
    storeId: undefined,
    staffRole: '',
    status: ''
  });
  getList();
};

const handleMerchantChange = () => {
  form.storeId = currentStoreOptions.value[0]?.storeId;
};

const openDrawer = async (userId?: string | number) => {
  resetForm();
  if (userId) {
    drawerTitle.value = '编辑员工';
    currentUserId.value = userId;
    const res = await getPlatformStaff(userId);
    Object.assign(form, {
      tenantId: res.data?.tenantId || '',
      storeId: res.data?.storeId,
      nickName: res.data?.nickName || '',
      phoneNumber: res.data?.phoneNumber || '',
      userName: res.data?.userName || '',
      password: 'Xiyo@123456',
      staffRole: res.data?.staffRole || 'clerk',
      status: res.data?.status || 'normal',
      remark: res.data?.remark || ''
    });
  } else {
    drawerTitle.value = '新增员工';
  }
  drawerVisible.value = true;
};

const submitStaff = async () => {
  await formRef.value?.validate();
  buttonLoading.value = true;
  try {
    if (currentUserId.value) {
      await updatePlatformStaff(currentUserId.value, form);
      ElMessage.success('员工账号已更新');
    } else {
      await addPlatformStaff(form);
      ElMessage.success('员工账号已创建');
    }
    drawerVisible.value = false;
    await getList();
  } finally {
    buttonLoading.value = false;
  }
};

const handleAction = async (command: string, row: PlatformStaffVO) => {
  if (command === 'reset') {
    resetUserId.value = row.userId;
    resetPassword.value = 'Xiyo@123456';
    resetVisible.value = true;
    return;
  }
  const nextStatus = command === 'disable' ? 'disabled' : 'normal';
  await ElMessageBox.confirm(`确认${nextStatus === 'disabled' ? '禁用' : '启用'} ${row.nickName || row.userName} 吗？`, '提示', { type: 'warning' });
  await changePlatformStaffStatus(row.userId, nextStatus);
  ElMessage.success(`${nextStatus === 'disabled' ? '禁用' : '启用'}成功`);
  await getList();
};

const submitResetPassword = async () => {
  if (!resetUserId.value) return;
  buttonLoading.value = true;
  try {
    await resetPlatformStaffPassword(resetUserId.value, resetPassword.value);
    ElMessage.success('密码已重置');
    resetVisible.value = false;
  } finally {
    buttonLoading.value = false;
  }
};

watch(() => props.tenantId, value => {
  query.tenantId = value;
  handleQuery();
});
onMounted(async () => {
  await loadOptions();
  await getList();
});
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.staff-filter {
  grid-template-columns: minmax(240px, 1fr) 220px 220px 160px 160px auto auto;
}

.support-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 8px;
  box-shadow: none;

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
  .staff-filter {
    grid-template-columns: 1fr;
  }
}
</style>
