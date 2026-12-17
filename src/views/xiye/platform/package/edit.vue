<template>
  <div class="form-page">
    <section class="form-card wide">
      <p>{{ isCreate ? '新增套餐' : '编辑套餐' }}</p>
      <h1>{{ form.packageName || '西野序套餐' }}</h1>
      <el-alert title="套餐数据会保存到 xiyo_package，商户权益调整会引用这里的套餐编码与权益配置。" type="info" :closable="false" show-icon />
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="package-form">
        <section class="form-section">
          <div class="form-section-title">
            <h2>套餐基础</h2>
            <span>价格、有效期、排序和资源上限。</span>
          </div>
          <section class="grid">
            <el-form-item label="套餐编码" prop="packageCode"><el-input v-model="form.packageCode" /></el-form-item>
            <el-form-item label="套餐名称" prop="packageName"><el-input v-model="form.packageName" /></el-form-item>
            <el-form-item label="年费价格" prop="price"><el-input-number v-model="form.price" :min="0" :precision="2" /></el-form-item>
            <el-form-item label="有效天数" prop="durationDays"><el-input-number v-model="form.durationDays" :min="1" /></el-form-item>
            <el-form-item label="门店数量"><el-input-number v-model="form.storeLimit" :min="0" /></el-form-item>
            <el-form-item label="员工数量"><el-input-number v-model="form.staffLimit" :min="0" /></el-form-item>
            <el-form-item label="商品数量限制"><el-input-number v-model="form.goodsLimit" :min="-1" /></el-form-item>
            <el-form-item label="AI 识别次数"><el-input-number v-model="form.aiQuota" :min="0" /></el-form-item>
            <el-form-item label="标签打印任务数"><el-input-number v-model="form.labelPrintLimit" :min="-1" /></el-form-item>
            <el-form-item label="排序"><el-input-number v-model="form.sortOrder" :min="0" /></el-form-item>
            <el-form-item label="启用状态">
              <el-switch v-model="enabled" active-text="启用" inactive-text="停用" />
            </el-form-item>
            <el-form-item label="默认试用">
              <el-switch v-model="defaultTrial" active-text="是" inactive-text="否" />
            </el-form-item>
          </section>
          <el-form-item label="套餐说明">
            <el-input v-model="form.packageDesc" type="textarea" :rows="3" />
          </el-form-item>
        </section>

        <section class="form-section">
          <div class="form-section-title">
            <h2>核心权益</h2>
            <span>控制套餐开通的核心功能能力。</span>
          </div>
          <section class="switch-grid">
            <article v-for="(label, key) in featureLabels" :key="key" class="switch-card">
              <span>{{ label }}</span>
              <el-switch v-model="features[key]" />
            </article>
          </section>
        </section>

        <section class="form-section">
          <el-form-item label="备注">
            <el-input v-model="form.remark" type="textarea" :rows="3" />
          </el-form-item>
        </section>

        <div class="fixed-actions">
          <el-button @click="router.back()">取消</el-button>
          <el-button type="primary" size="large" :loading="saving" @click="submit">保存套餐</el-button>
        </div>
      </el-form>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { addPackage, getPackage, updatePackage } from '@/api/xiye/platform/package';
import type { PlatformPackageForm } from '@/api/xiye/platform/package/types';
import { featureLabels } from '../utils';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();
const saving = ref(false);
const packageId = computed(() => route.params.packageId as string);
const isCreate = computed(() => !packageId.value || packageId.value === 'new');
const enabled = ref(true);
const defaultTrial = ref(false);
const features = reactive<Record<string, boolean>>({
  aiInbound: true,
  profitRule: true,
  labelPrint: true,
  cashier: true,
  stockCheck: true,
  multiStore: false,
  staffPermission: true,
  advancedReport: false,
  dataExport: false,
  printHelper: true
});
const form = reactive<PlatformPackageForm>({
  packageCode: '',
  packageName: '',
  packageDesc: '',
  price: 0,
  durationDays: 365,
  storeLimit: 1,
  staffLimit: 2,
  goodsLimit: -1,
  aiQuota: 0,
  labelPrintLimit: -1,
  sortOrder: 0,
  status: 'normal',
  isDefaultTrial: 'N',
  featureConfig: '',
  remark: ''
});
const rules: FormRules<PlatformPackageForm> = {
  packageCode: [{ required: true, message: '请输入套餐编码', trigger: 'blur' }],
  packageName: [{ required: true, message: '请输入套餐名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  durationDays: [{ required: true, message: '请输入有效天数', trigger: 'blur' }]
};

const loadDetail = async () => {
  if (isCreate.value) return;
  const res = await getPackage(packageId.value);
  Object.assign(form, res.data);
  enabled.value = form.status !== 'disabled';
  defaultTrial.value = form.isDefaultTrial === 'Y';
  try {
    Object.assign(features, JSON.parse(form.featureConfig || '{}'));
  } catch {
    // ignore invalid legacy config
  }
};

const submit = async () => {
  await formRef.value?.validate();
  saving.value = true;
  try {
    form.status = enabled.value ? 'normal' : 'disabled';
    form.isDefaultTrial = defaultTrial.value ? 'Y' : 'N';
    form.featureConfig = JSON.stringify(features);
    if (isCreate.value) {
      await addPackage(form);
    } else {
      await updatePackage(packageId.value, form);
    }
    ElMessage.success('套餐已保存');
    router.push('/xiye-platform/package');
  } finally {
    saving.value = false;
  }
};

onMounted(loadDetail);
</script>

<style scoped lang="scss">
@use '../merchant/form-page.scss';

.wide {
  width: min(100%, 1080px);
}

.package-form {
  margin-top: 18px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.switch-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}

.switch-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  background: #fff;
  border: 1px solid #edf2f7;
  border-radius: 18px;

  span {
    color: #344054;
    font-weight: 600;
  }
}

@media (max-width: 900px) {
  .grid,
  .switch-grid {
    grid-template-columns: 1fr;
  }
}
</style>
