<template>
  <div class="xiye-page category-page">
    <XiyePageHeader title="商品分类" description="维护商品归类和显示顺序">
      <template #actions><el-button icon="ArrowLeft" @click="router.push('/xiye/goods')">返回商品</el-button><el-button type="primary" icon="Plus" @click="openDrawer()">新增分类</el-button></template>
    </XiyePageHeader>
    <section class="xiye-filter">
      <el-input v-model="query.keyword" clearable prefix-icon="Search" placeholder="分类名称" />
      <el-select v-model="query.status" clearable placeholder="状态"><el-option label="正常" value="normal" /><el-option label="停用" value="disabled" /></el-select>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </section>
    <section class="xiye-table-panel">
      <el-table v-loading="loading" :data="filteredList" row-key="categoryId">
        <el-table-column label="分类名称" min-width="200" :fixed="primaryFixed"><template #default="{ row }"><div class="xiye-primary-cell"><div><strong>{{ row.categoryName }}</strong><span>{{ parentName(row.parentId) }}</span></div></div></template></el-table-column>
        <el-table-column label="层级" width="80" align="center"><template #default="{ row }">L{{ levelOf(row as MerchantGoodsCategoryVO) }}</template></el-table-column>
        <el-table-column label="排序" prop="orderNum" width="90" align="right" />
        <el-table-column label="分类编号" prop="categoryId" min-width="170" />
        <el-table-column label="备注" prop="remark" min-width="220" show-overflow-tooltip><template #default="{ row }">{{ row.remark || '-' }}</template></el-table-column>
        <el-table-column label="状态" width="90" align="center"><template #default="{ row }"><el-tag :type="row.status === 'normal' ? 'success' : 'info'" effect="light">{{ row.status === 'normal' ? '正常' : '停用' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="170" :fixed="actionFixed" align="right"><template #default="{ row }"><div class="xiye-row-actions"><el-button link type="primary" @click="openDrawer((row as MerchantGoodsCategoryVO).categoryId)">编辑</el-button><el-button link :type="row.status === 'normal' ? 'warning' : 'success'" @click="handleStatus(row as MerchantGoodsCategoryVO)">{{ row.status === 'normal' ? '停用' : '启用' }}</el-button><el-button link type="danger" @click="handleDelete(row as MerchantGoodsCategoryVO)">删除</el-button></div></template></el-table-column>
        <template #empty><el-empty description="暂无分类，请先新增分类" /></template>
      </el-table>
    </section>
    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="min(440px, 100vw)" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="xiye-dialog-form">
        <el-form-item label="上级分类" prop="parentId"><el-select v-model="form.parentId" placeholder="选择上级分类"><el-option :value="0" label="顶级分类" /><el-option v-for="item in parentOptions" :key="item.categoryId" :value="item.categoryId" :label="`${'　'.repeat(Math.max(levelOf(item) - 1, 0))}${item.categoryName}`" /></el-select></el-form-item>
        <el-form-item label="分类名称" prop="categoryName"><el-input v-model="form.categoryName" maxlength="40" placeholder="例如：上衣 / 裤装 / 连衣裙" /></el-form-item>
        <el-form-item label="显示顺序"><el-input-number v-model="form.orderNum" :min="0" :max="999" controls-position="right" /></el-form-item>
        <el-form-item label="状态"><el-radio-group v-model="form.status"><el-radio-button label="normal">正常</el-radio-button><el-radio-button label="disabled">停用</el-radio-button></el-radio-group></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="3" maxlength="200" placeholder="分类补充说明，可为空" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="drawerVisible = false">取消</el-button><el-button :loading="buttonLoading" type="primary" @click="submitForm">保存</el-button></template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyeGoodsCategory" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { addMerchantGoodsCategory, changeMerchantGoodsCategoryStatus, delMerchantGoodsCategory, getMerchantGoodsCategory, listMerchantGoodsCategory, updateMerchantGoodsCategory } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsCategoryForm, MerchantGoodsCategoryVO } from '@/api/xiye/merchant/goods/types';
import XiyePageHeader from '../components/XiyePageHeader.vue';

import { useResponsiveTable } from '../composables/useResponsiveTable';

const router = useRouter();
const { primaryFixed, actionFixed } = useResponsiveTable();
const loading = ref(false);
const buttonLoading = ref(false);
const drawerVisible = ref(false);
const drawerTitle = ref('新增分类');
const currentCategoryId = ref<string | number>();
const categoryList = ref<MerchantGoodsCategoryVO[]>([]);
const formRef = ref<FormInstance>();
const query = reactive({ keyword: '', status: '' });
const form = reactive<MerchantGoodsCategoryForm>({ parentId: 0, categoryName: '', orderNum: 0, status: 'normal', remark: '' });
const rules: FormRules = { parentId: [{ required: true, message: '请选择上级分类', trigger: 'change' }], categoryName: [{ required: true, message: '请输入分类名称', trigger: 'blur' }] };
const parentOptions = computed(() => categoryList.value.filter(item => item.categoryId !== currentCategoryId.value));
const filteredList = computed(() => categoryList.value.filter(item => (!query.keyword || item.categoryName?.includes(query.keyword)) && (!query.status || item.status === query.status)));
const levelOf = (item: MerchantGoodsCategoryVO) => Math.max((item.ancestors || '0').split(',').filter(Boolean).length, 1);
const parentName = (parentId?: string | number) => {
  if (!parentId || String(parentId) === '0') return '顶级分类';
  return categoryList.value.find(item => String(item.categoryId) === String(parentId))?.categoryName || '上级分类已删除';
};
const sortList = (list: MerchantGoodsCategoryVO[]) => list.toSorted((a, b) => {
  const aAncestors = a.ancestors || '0';
  const bAncestors = b.ancestors || '0';
  if (aAncestors !== bAncestors) return aAncestors.localeCompare(bAncestors);
  if ((a.orderNum || 0) !== (b.orderNum || 0)) return (a.orderNum || 0) - (b.orderNum || 0);
  return Number(a.categoryId) - Number(b.categoryId);
});
const loadList = async () => {
  loading.value = true;
  try {
    const res = await listMerchantGoodsCategory();
    categoryList.value = sortList(res.data || []);
  } finally {
    loading.value = false;
  }
};
const resetQuery = () => Object.assign(query, { keyword: '', status: '' });
const resetForm = () => {
  currentCategoryId.value = undefined;
  Object.assign(form, { parentId: 0, categoryName: '', orderNum: 0, status: 'normal', remark: '' });
  formRef.value?.clearValidate();
};
const openDrawer = async (categoryId?: string | number) => {
  resetForm();
  if (categoryId) {
    drawerTitle.value = '编辑分类';
    currentCategoryId.value = categoryId;
    const res = await getMerchantGoodsCategory(categoryId);
    Object.assign(form, { parentId: res.data?.parentId ?? 0, categoryName: res.data?.categoryName || '', orderNum: res.data?.orderNum ?? 0, status: res.data?.status || 'normal', remark: res.data?.remark || '' });
  } else {
    drawerTitle.value = '新增分类';
  }
  drawerVisible.value = true;
};
const submitForm = async () => {
  await formRef.value?.validate();
  buttonLoading.value = true;
  try {
    if (currentCategoryId.value) {
      await updateMerchantGoodsCategory(currentCategoryId.value, form);
      ElMessage.success('分类已更新');
    } else {
      await addMerchantGoodsCategory(form);
      ElMessage.success('分类已新增');
    }
    drawerVisible.value = false;
    await loadList();
  } finally {
    buttonLoading.value = false;
  }
};
const handleStatus = async (item: MerchantGoodsCategoryVO) => {
  const nextStatus = item.status === 'normal' ? 'disabled' : 'normal';
  await ElMessageBox.confirm(`确认${nextStatus === 'normal' ? '启用' : '停用'}分类「${item.categoryName}」吗？`, '提示', { type: 'warning' });
  await changeMerchantGoodsCategoryStatus(item.categoryId, nextStatus);
  ElMessage.success('分类状态已更新');
  await loadList();
};
const handleDelete = async (item: MerchantGoodsCategoryVO) => {
  await ElMessageBox.confirm(`确认删除分类「${item.categoryName}」吗？如果分类下还有子分类或商品，系统会阻止删除。`, '删除分类', { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' });
  await delMerchantGoodsCategory(item.categoryId);
  ElMessage.success('分类已删除');
  await loadList();
};
onMounted(loadList);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.xiye-row-actions { justify-content: flex-end; }
</style>
