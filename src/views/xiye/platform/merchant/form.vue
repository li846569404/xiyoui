<template>
  <div v-loading="initializing" class="form-page">
    <section class="form-card">
      <p>{{ isEdit ? '编辑商户' : '新增商户' }}</p>
      <h1>{{ isEdit ? form.merchantName || '编辑商户资料' : '开通西野序商户' }}</h1>
      <el-alert
        :title="isEdit ? '编辑商户只会更新商户档案和套餐权益，不会修改 tenantId、老板账号、默认门店或老板密码。' : '平台开通商户会创建老板登录账号、默认门店和初始权益。请妥善保存初始密码，并通过安全渠道交给商户。'"
        type="info"
        :closable="false"
        show-icon
      />

      <el-form ref="merchantFormRef" :model="form" :rules="rules" label-position="top" class="merchant-form">
        <section class="form-section">
          <div class="form-section-title">
            <h2>商户资料</h2>
            <span>用于平台运营、客服和销售跟进。</span>
          </div>
          <el-form-item label="商户名称" prop="merchantName"><el-input v-model="form.merchantName" /></el-form-item>
          <el-form-item label="联系人" prop="contactName"><el-input v-model="form.contactName" /></el-form-item>
          <el-form-item label="手机号" prop="contactPhone"><el-input v-model="form.contactPhone" /></el-form-item>
        </section>

        <section v-if="!isEdit" class="form-section">
          <div class="form-section-title">
            <h2>老板账号</h2>
            <span>老板账号会绑定到本商户和默认门店。</span>
          </div>
          <el-form-item label="老板登录账号" prop="ownerUsername"><el-input v-model="form.ownerUsername" /></el-form-item>
          <el-form-item label="初始密码" prop="ownerPassword"><el-input v-model="form.ownerPassword" type="password" show-password /></el-form-item>
        </section>

        <section v-if="!isEdit" class="form-section">
          <div class="form-section-title">
            <h2>默认门店</h2>
            <span>开通时自动创建第一个门店。</span>
          </div>
          <el-form-item label="默认门店名称" prop="defaultStoreName"><el-input v-model="form.defaultStoreName" /></el-form-item>
          <el-form-item label="默认门店地址"><el-input v-model="form.defaultStoreAddress" /></el-form-item>
        </section>

        <section v-else-if="currentMerchant" class="form-section locked-section">
          <div class="form-section-title">
            <h2>不可直接修改</h2>
            <span>这些字段用于商户身份和账号绑定，后续走专项流程。</span>
          </div>
          <div class="locked-grid">
            <div><span>tenantId</span><strong>{{ currentMerchant.tenantId }}</strong></div>
            <div><span>老板账号</span><strong>{{ currentMerchant.ownerUsername || '-' }}</strong></div>
            <div><span>默认门店</span><strong>{{ currentMerchant.defaultStoreName || '-' }}</strong></div>
          </div>
        </section>

        <section class="form-section">
          <div class="form-section-title">
            <h2>套餐权益</h2>
            <span>当前先写入权益快照，后续接套餐管理和续费记录。</span>
          </div>
          <el-form-item label="套餐版本" prop="packageCode">
            <el-select v-model="form.packageCode" @change="selectPackage">
              <el-option v-for="item in packageOptions" :key="item.packageCode" :label="item.packageName" :value="item.packageCode" />
            </el-select>
            <el-alert v-if="!packageOptions.length" title="暂无可用套餐，请先在套餐管理中新增或执行默认套餐初始化 SQL。" type="warning" :closable="false" show-icon />
          </el-form-item>
          <el-form-item label="到期时间" prop="expireTime">
            <el-date-picker v-model="form.expireTime" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" placeholder="选择到期时间" />
          </el-form-item>
          <el-form-item label="门店上限" prop="storeLimit"><el-input-number v-model="form.storeLimit" :min="1" /></el-form-item>
          <el-form-item label="员工上限" prop="staffLimit"><el-input-number v-model="form.staffLimit" :min="1" /></el-form-item>
          <el-form-item label="AI 额度" prop="aiQuota"><el-input-number v-model="form.aiQuota" :min="0" /></el-form-item>
          <el-form-item label="启用状态">
            <el-radio-group v-model="form.status">
              <el-radio-button label="normal">正常</el-radio-button>
              <el-radio-button label="trial">试用</el-radio-button>
              <el-radio-button label="disabled">停用</el-radio-button>
              <el-radio-button label="expired">到期</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="3" /></el-form-item>
        </section>

        <div class="fixed-actions">
          <el-button @click="router.back()">取消</el-button>
          <el-button type="primary" size="large" :loading="submitting" @click="submit">{{ isEdit ? '保存修改' : '注册开通' }}</el-button>
        </div>
      </el-form>
    </section>

    <el-dialog v-model="successVisible" title="商户开通成功" width="560px" class="merchant-success-dialog">
      <div v-if="registerResult" class="success-content">
        <el-alert title="请将老板账号和初始密码通过安全渠道发送给商户。此弹窗关闭后不会再次展示初始密码。" type="success" :closable="false" show-icon />
        <dl>
          <div><dt>商户名称</dt><dd>{{ registerResult.merchantName }}</dd></div>
          <div><dt>tenantId</dt><dd>{{ registerResult.tenantId }}</dd></div>
          <div><dt>老板账号</dt><dd>{{ registerResult.ownerUsername }}</dd></div>
          <div><dt>初始密码</dt><dd>{{ submittedPassword }}</dd></div>
          <div><dt>默认门店</dt><dd>{{ registerResult.defaultStoreName }}</dd></div>
          <div><dt>到期时间</dt><dd>{{ registerResult.expireTime }}</dd></div>
        </dl>
      </div>
      <template #footer>
        <el-button @click="successVisible = false">继续查看</el-button>
        <el-button type="primary" @click="goBack">返回商户列表</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { getMerchant, registerMerchant, updateMerchant } from '@/api/xiye/platform/merchant';
import type { PlatformMerchantRegisterForm, PlatformMerchantRegisterVO, PlatformMerchantVO } from '@/api/xiye/platform/merchant/types';
import { listPackage } from '@/api/xiye/platform/package';
import type { PlatformPackageVO } from '@/api/xiye/platform/package/types';

const route = useRoute();
const router = useRouter();
const merchantFormRef = ref<FormInstance>();
const submitting = ref(false);
const initializing = ref(false);
const successVisible = ref(false);
const submittedPassword = ref('');
const registerResult = ref<PlatformMerchantRegisterVO>();
const currentMerchant = ref<PlatformMerchantVO>();
const isEdit = computed(() => !!route.params.merchantId);

const packageOptions = ref<PlatformPackageVO[]>([]);

const form = reactive<PlatformMerchantRegisterForm>({
  merchantName: '',
  contactName: '',
  contactPhone: '',
  ownerUsername: '',
  ownerPassword: '',
  defaultStoreName: '总店',
  defaultStoreAddress: '',
  packageCode: 'professional',
  packageName: '专业版',
  expireTime: '2027-06-15T23:59:59',
  storeLimit: 5,
  staffLimit: 10,
  aiQuota: 1000,
  status: 'normal',
  remark: ''
});

const rules = computed<FormRules<PlatformMerchantRegisterForm>>(() => ({
  merchantName: [{ required: true, message: '请输入商户名称', trigger: 'blur' }],
  contactName: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  contactPhone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  ownerUsername: isEdit.value ? [] : [{ required: true, message: '请输入老板登录账号', trigger: 'blur' }],
  ownerPassword: isEdit.value ? [] : [{ required: true, min: 6, message: '请输入至少 6 位初始密码', trigger: 'blur' }],
  defaultStoreName: isEdit.value ? [] : [{ required: true, message: '请输入默认门店名称', trigger: 'blur' }],
  packageCode: [{ required: true, message: '请选择套餐版本', trigger: 'change' }],
  expireTime: [{ required: true, message: '请选择到期时间', trigger: 'change' }]
}));

const selectPackage = (code: string) => {
  const current = packageOptions.value.find((item) => item.packageCode === code);
  if (!current) return;
  form.packageName = current.packageName;
  form.storeLimit = current.storeLimit;
  form.staffLimit = current.staffLimit;
  form.aiQuota = current.aiQuota;
};

const loadPackages = async () => {
  const res = await listPackage({ pageNum: 1, pageSize: 100, status: 'normal' });
  packageOptions.value = res.data?.rows || [];
  if (packageOptions.value.length && !packageOptions.value.some((item) => item.packageCode === form.packageCode)) {
    form.packageCode = packageOptions.value[0].packageCode;
    selectPackage(form.packageCode);
  }
};

const loadMerchant = async () => {
  if (!isEdit.value) return;
  const merchantId = route.params.merchantId as string;
  initializing.value = true;
  try {
    const res = await getMerchant(merchantId);
    currentMerchant.value = res.data;
    form.merchantName = res.data.merchantName;
    form.contactName = res.data.contactName;
    form.contactPhone = res.data.contactPhone;
    form.packageCode = res.data.packageCode || 'professional';
    form.packageName = res.data.packageName || '专业版';
    form.expireTime = (res.data.expireTime || '').replace(' ', 'T');
    form.storeLimit = res.data.storeLimit || 1;
    form.staffLimit = res.data.staffLimit || 1;
    form.aiQuota = res.data.aiQuota || 0;
    form.status = res.data.status || 'normal';
    form.remark = res.data.remark || '';
  } finally {
    initializing.value = false;
  }
};

const submit = async () => {
  await merchantFormRef.value?.validate();
  submitting.value = true;
  try {
    if (isEdit.value) {
      await updateMerchant(route.params.merchantId as string, {
        merchantName: form.merchantName,
        contactName: form.contactName,
        contactPhone: form.contactPhone,
        packageCode: form.packageCode,
        packageName: form.packageName,
        expireTime: form.expireTime,
        storeLimit: form.storeLimit,
        staffLimit: form.staffLimit,
        aiQuota: form.aiQuota,
        status: form.status,
        remark: form.remark
      });
      ElMessage.success('商户信息已保存');
      router.push('/xiye-platform/merchant');
      return;
    }
    const res = await registerMerchant({ ...form });
    submittedPassword.value = form.ownerPassword;
    registerResult.value = res.data;
    successVisible.value = true;
    ElMessage.success('商户已注册开通');
  } finally {
    submitting.value = false;
  }
};

const goBack = () => {
  successVisible.value = false;
  router.push('/xiye-platform/merchant');
};

onMounted(async () => {
  initializing.value = true;
  try {
    await loadPackages();
    await loadMerchant();
  } finally {
    initializing.value = false;
  }
});
</script>

<style scoped lang="scss">
@use './form-page.scss';

.merchant-form {
  margin-top: 18px;
}

.locked-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  div {
    padding: 14px;
    background: #f8fafc;
    border: 1px solid #eaecf0;
    border-radius: 16px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #667085;
    font-size: 13px;
  }

  strong {
    margin-top: 6px;
    color: #101828;
    word-break: break-all;
  }
}

.success-content {
  display: grid;
  gap: 18px;

  dl {
    display: grid;
    gap: 12px;
    margin: 0;
  }

  div {
    display: flex;
    justify-content: space-between;
    gap: 18px;
    padding: 12px 0;
    border-bottom: 1px solid #eef1f6;
  }

  dt {
    color: #7b8496;
  }

  dd {
    margin: 0;
    color: #1f2937;
    font-weight: 700;
    word-break: break-all;
  }
}

@media (max-width: 760px) {
  .locked-grid {
    grid-template-columns: 1fr;
  }
}
</style>
