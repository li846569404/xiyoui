<template>
  <div class="xiye-store-page">
    <section class="page-hero">
      <div>
        <span class="eyebrow">Store Management</span>
        <h1>门店管理</h1>
        <p>管理当前商户下的门店资料、营业状态和默认门店。所有数据来自真实接口，并按当前商户隔离。</p>
      </div>
      <el-button type="primary" size="large" round icon="Plus" @click="openDrawer()">新增门店</el-button>
    </section>

    <section class="filter-card">
      <el-input v-model="query.storeName" clearable placeholder="门店名称" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-input v-model="query.contactPhone" clearable placeholder="联系电话" @keyup.enter="handleQuery" />
      <el-select v-model="query.status" clearable placeholder="状态">
        <el-option label="正常" value="normal" />
        <el-option label="停用" value="disabled" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="store-grid">
      <article v-for="store in storeList" :key="store.storeId" class="store-card" :class="{ disabled: store.status === 'disabled' }">
        <div class="store-card-head">
          <div>
            <div class="store-title">
              <strong>{{ store.storeName }}</strong>
              <span v-if="store.isDefault === 'Y'" class="default-tag">默认</span>
            </div>
            <p>{{ store.address || '暂无门店地址' }}</p>
          </div>
          <el-tag :type="store.status === 'normal' ? 'success' : 'info'" effect="light" round>
            {{ store.status === 'normal' ? '正常' : '停用' }}
          </el-tag>
        </div>
        <div class="store-meta">
          <div>
            <span>门店编码</span>
            <strong>{{ store.storeCode || '-' }}</strong>
          </div>
          <div>
            <span>联系人</span>
            <strong>{{ store.contactName || '-' }}</strong>
          </div>
          <div>
            <span>联系电话</span>
            <strong>{{ store.contactPhone || '-' }}</strong>
          </div>
        </div>
        <div class="store-actions">
          <el-button @click="openDrawer(store.storeId)">编辑</el-button>
          <el-button :disabled="store.isDefault === 'Y'" @click="handleSetDefault(store)">设为默认</el-button>
          <el-button :type="store.status === 'normal' ? 'danger' : 'success'" plain @click="handleStatus(store)">
            {{ store.status === 'normal' ? '停用' : '启用' }}
          </el-button>
        </div>
      </article>

      <el-empty v-if="!loading && storeList.length === 0" class="empty-state" description="暂无门店，请先新增门店" />
    </section>

    <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="440px" append-to-body>
      <el-form ref="storeFormRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="门店名称" prop="storeName">
          <el-input v-model="form.storeName" maxlength="60" placeholder="例如：总店" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="form.contactName" maxlength="30" placeholder="门店联系人" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.contactPhone" maxlength="20" placeholder="手机号或座机" />
        </el-form-item>
        <el-form-item label="门店地址">
          <el-input v-model="form.address" maxlength="200" type="textarea" :rows="3" placeholder="门店详细地址" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio-button label="normal">正常</el-radio-button>
            <el-radio-button label="disabled">停用</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" maxlength="200" type="textarea" :rows="3" placeholder="内部备注，可为空" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyeStore" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addMerchantStore, changeMerchantStoreStatus, getMerchantStore, listMerchantStore, setDefaultMerchantStore, updateMerchantStore } from '@/api/xiye/merchant/store';
import type { MerchantStoreForm, MerchantStoreQuery, MerchantStoreVO } from '@/api/xiye/merchant/store/types';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const merchantContext = useMerchantContextStore();
const loading = ref(false);
const buttonLoading = ref(false);
const drawerVisible = ref(false);
const drawerTitle = ref('新增门店');
const currentStoreId = ref<string | number>();
const total = ref(0);
const storeList = ref<MerchantStoreVO[]>([]);
const storeFormRef = ref<FormInstance>();

const query = reactive<MerchantStoreQuery>({
  pageNum: 1,
  pageSize: 10,
  storeName: '',
  contactPhone: '',
  status: ''
});

const form = reactive<MerchantStoreForm>({
  storeName: '',
  contactName: '',
  contactPhone: '',
  address: '',
  status: 'normal',
  remark: ''
});

const rules: FormRules = {
  storeName: [{ required: true, message: '请输入门店名称', trigger: 'blur' }]
};

const resetForm = () => {
  currentStoreId.value = undefined;
  Object.assign(form, {
    storeName: '',
    contactName: '',
    contactPhone: '',
    address: '',
    status: 'normal',
    remark: ''
  });
  storeFormRef.value?.clearValidate();
};

const getList = async () => {
  loading.value = true;
  try {
    const res = await listMerchantStore(query);
    storeList.value = res.data?.rows || [];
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

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.xiye-store-page {
  min-height: calc(100vh - 84px);
  display: grid;
  align-content: start;
  gap: 22px;
  padding: 26px;
  color: #101828;
  background: linear-gradient(180deg, #f8fbff 0%, #f5f7fb 100%);
}

.page-hero,
.filter-card,
.store-card {
  border: 1px solid rgba(226, 232, 240, 0.86);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.065);
}

.page-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 30px;
  border-radius: 30px;

  .eyebrow,
  p {
    color: #667085;
  }

  h1 {
    margin: 8px 0;
    font-size: 30px;
  }

  p {
    max-width: 700px;
    margin: 0;
    line-height: 1.7;
  }
}

.filter-card {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 180px 160px auto auto;
  gap: 12px;
  padding: 18px;
  border-radius: 24px;
}

.store-grid {
  min-height: 260px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
  gap: 18px;
}

.store-card {
  display: grid;
  gap: 18px;
  padding: 22px;
  border-radius: 26px;

  &.disabled {
    background: rgba(248, 250, 252, 0.9);
  }
}

.store-card-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;
}

.store-title {
  display: flex;
  align-items: center;
  gap: 8px;

  strong {
    font-size: 18px;
  }
}

.default-tag {
  padding: 3px 8px;
  color: #175cd3;
  font-size: 12px;
  border-radius: 999px;
  background: #eff8ff;
}

.store-card p {
  margin: 8px 0 0;
  color: #667085;
}

.store-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;

  div {
    min-width: 0;
    padding: 12px;
    border-radius: 16px;
    background: #f8fafc;
  }

  span,
  strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    color: #667085;
    font-size: 12px;
  }

  strong {
    margin-top: 6px;
    color: #344054;
  }
}

.store-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-state {
  grid-column: 1 / -1;
  min-height: 260px;
  border: 1px dashed #cbd5e1;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.7);
}

@media (max-width: 860px) {
  .xiye-store-page {
    padding: 14px;
  }

  .page-hero,
  .filter-card,
  .store-meta {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
