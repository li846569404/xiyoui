<template>
  <div class="platform-page">
    <PlatformPageHeader v-if="!embedded" title="门店查询" description="跨商户查看真实门店档案，支持编辑基础信息和启用停用。" />

    <section class="filter-card refined-filter">
      <el-input v-if="!embedded" v-model="query.merchantName" clearable placeholder="商户名称" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-input v-model="query.storeName" clearable placeholder="门店名称" @keyup.enter="handleQuery" />
      <el-input v-model="query.contactPhone" clearable placeholder="联系电话" @keyup.enter="handleQuery" />
      <el-select v-model="query.status" clearable placeholder="状态">
        <el-option label="正常" value="normal" />
        <el-option label="停用" value="disabled" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section class="table-card desktop-table">
      <el-table v-loading="loading" :data="rows" class="clean-table" row-key="storeId">
        <el-table-column label="门店" min-width="280">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.merchantName }} · {{ row.storeName }}</strong>
              <span>{{ row.storeCode }} · {{ row.address || '未填写地址' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="tenantId" min-width="180" prop="tenantId" />
        <el-table-column label="联系人" width="120" prop="contactName" />
        <el-table-column label="手机号" width="140" prop="contactPhone" />
        <el-table-column label="默认门店" width="100">
          <template #default="{ row }"><el-tag effect="light" :type="row.isDefault === 'Y' ? 'success' : 'info'">{{ row.isDefault === 'Y' ? '是' : '否' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="门店状态" width="130">
          <template #default="{ row }"><PlatformStatusTag :status="statusLabel(row.status)" /></template>
        </el-table-column>
        <el-table-column label="创建时间" width="180" prop="createTime" />
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row as PlatformStoreVO)">编辑</el-button>
            <el-button link :type="row.status === 'normal' ? 'warning' : 'success'" @click="changeStatus(row as PlatformStoreVO)">
              {{ row.status === 'normal' ? '停用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>

    <section class="mobile-card-list">
      <article v-for="item in rows" :key="item.storeId" class="support-card">
        <div class="support-head">
          <div><strong>{{ item.merchantName }} · {{ item.storeName }}</strong><span>{{ item.address }}</span></div>
          <PlatformStatusTag :status="statusLabel(item.status)" />
        </div>
        <p>{{ item.contactName }} · {{ item.contactPhone }} · {{ item.isDefault === 'Y' ? '默认门店' : '普通门店' }}</p>
        <div class="actions">
          <el-button type="primary" plain @click="openEdit(item)">编辑</el-button>
          <el-button plain @click="changeStatus(item)">{{ item.status === 'normal' ? '停用' : '启用' }}</el-button>
        </div>
      </article>
    </section>

    <el-drawer v-model="drawerVisible" title="编辑门店" size="520px" append-to-body>
      <el-form label-position="top">
        <el-form-item label="商户">
          <el-input :model-value="selected?.merchantName" disabled />
        </el-form-item>
        <el-form-item label="门店名称">
          <el-input v-model="form.storeName" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="form.contactName" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.contactPhone" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="form.address" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" class="wide-input">
            <el-option label="正常" value="normal" />
            <el-option label="停用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitEdit">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyePlatformStore" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { changePlatformStoreStatus, listPlatformStore, updatePlatformStore } from '@/api/xiye/platform/store';
import type { PlatformStoreForm, PlatformStoreQuery, PlatformStoreVO } from '@/api/xiye/platform/store/types';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';

const props = withDefaults(defineProps<{ embedded?: boolean; merchantName?: string }>(), { embedded: false, merchantName: '' });
const loading = ref(false);
const saving = ref(false);
const total = ref(0);
const rows = ref<PlatformStoreVO[]>([]);
const drawerVisible = ref(false);
const selected = ref<PlatformStoreVO>();
const query = reactive<PlatformStoreQuery>({ pageNum: 1, pageSize: 10, merchantName: props.merchantName, storeName: '', contactPhone: '', status: '' });
const form = reactive<PlatformStoreForm>({ storeName: '', contactName: '', contactPhone: '', address: '', status: 'normal', remark: '' });

const getList = async () => {
  loading.value = true;
  try {
    const res = await listPlatformStore(query);
    rows.value = res.data?.rows || [];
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
  query.merchantName = props.merchantName;
  query.storeName = '';
  query.contactPhone = '';
  query.status = '';
  handleQuery();
};
const statusLabel = (status?: string) => (status === 'disabled' ? '已停用' : '正常');
const openEdit = (row: PlatformStoreVO) => {
  selected.value = row;
  Object.assign(form, {
    storeName: row.storeName,
    contactName: row.contactName,
    contactPhone: row.contactPhone,
    address: row.address,
    status: row.status,
    remark: row.remark
  });
  drawerVisible.value = true;
};
const submitEdit = async () => {
  if (!selected.value) return;
  saving.value = true;
  try {
    await updatePlatformStore(selected.value.storeId, form);
    ElMessage.success('门店已保存');
    drawerVisible.value = false;
    getList();
  } finally {
    saving.value = false;
  }
};
const changeStatus = async (row: PlatformStoreVO) => {
  const nextStatus = row.status === 'normal' ? 'disabled' : 'normal';
  await ElMessageBox.confirm(`确认${nextStatus === 'normal' ? '启用' : '停用'}门店「${row.storeName}」吗？默认门店停用会被后端拦截。`, '门店状态');
  await changePlatformStoreStatus(row.storeId, nextStatus);
  ElMessage.success('门店状态已更新');
  getList();
};

watch(() => props.merchantName, value => {
  query.merchantName = value;
  handleQuery();
});
onMounted(getList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: minmax(220px, 1fr) 180px 180px 140px auto auto;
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

.support-head,
.actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.support-head strong,
.support-head span {
  display: block;
}

.support-head span {
  margin-top: 5px;
  color: #667085;
}

.wide-input {
  width: 100%;
}

@media (max-width: 900px) {
  .refined-filter {
    grid-template-columns: 1fr;
  }
}
</style>
