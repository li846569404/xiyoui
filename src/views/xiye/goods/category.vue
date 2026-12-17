<template>
  <div class="category-page">
    <section class="page-hero">
      <div>
        <span class="eyebrow">Category Setup</span>
        <h1>商品分类</h1>
        <p>这里就是商户端维护商品分类的地方。分类会直接用于商品新增、编辑、AI 入库后的商品归类筛选。</p>
      </div>
      <div class="hero-actions">
        <el-button round icon="ArrowLeft" @click="router.push('/xiye/goods')">返回商品</el-button>
        <el-button type="primary" size="large" round icon="Plus" @click="openDrawer()">新增分类</el-button>
      </div>
    </section>

    <section class="filter-card">
      <el-input v-model="query.keyword" clearable placeholder="搜索分类名称" @keyup.enter="handleQuery">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.status" clearable placeholder="状态">
        <el-option label="正常" value="normal" />
        <el-option label="停用" value="disabled" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </section>

    <section v-loading="loading" class="category-grid">
      <article v-for="item in filteredList" :key="item.categoryId" class="category-card" :class="{ disabled: item.status === 'disabled' }">
        <div class="category-head">
          <div>
            <div class="title-row">
              <strong>{{ item.categoryName }}</strong>
              <el-tag size="small" round effect="light" :type="item.status === 'normal' ? 'success' : 'info'">
                {{ item.status === 'normal' ? '正常' : '停用' }}
              </el-tag>
            </div>
            <p>{{ parentName(item.parentId) }}</p>
          </div>
          <span class="level-badge">L{{ levelOf(item) }}</span>
        </div>

        <div class="category-meta">
          <div>
            <span>排序</span>
            <strong>{{ item.orderNum ?? 0 }}</strong>
          </div>
          <div>
            <span>分类编号</span>
            <strong>{{ item.categoryId }}</strong>
          </div>
        </div>

        <p class="remark">{{ item.remark || '暂无备注' }}</p>

        <div class="category-actions">
          <el-button round @click="openDrawer(item.categoryId)">编辑</el-button>
          <el-button round :type="item.status === 'normal' ? 'warning' : 'success'" plain @click="handleStatus(item)">
            {{ item.status === 'normal' ? '停用' : '启用' }}
          </el-button>
          <el-button round type="danger" plain @click="handleDelete(item)">删除</el-button>
        </div>
      </article>

      <el-empty v-if="!loading && filteredList.length === 0" description="暂无分类，先新增一个商品分类吧" />
    </section>

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="440px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="上级分类" prop="parentId">
          <el-select v-model="form.parentId" placeholder="选择上级分类">
            <el-option :value="0" label="顶级分类" />
            <el-option
              v-for="item in parentOptions"
              :key="item.categoryId"
              :value="item.categoryId"
              :label="`${'　'.repeat(Math.max(levelOf(item) - 1, 0))}${item.categoryName}`"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="分类名称" prop="categoryName">
          <el-input v-model="form.categoryName" maxlength="40" placeholder="例如：上衣 / 裤装 / 连衣裙" />
        </el-form-item>
        <el-form-item label="显示顺序">
          <el-input-number v-model="form.orderNum" :min="0" :max="999" controls-position="right" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio-button label="normal">正常</el-radio-button>
            <el-radio-button label="disabled">停用</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" maxlength="200" placeholder="分类补充说明，可为空" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyeGoodsCategory" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import {
  addMerchantGoodsCategory,
  changeMerchantGoodsCategoryStatus,
  delMerchantGoodsCategory,
  getMerchantGoodsCategory,
  listMerchantGoodsCategory,
  updateMerchantGoodsCategory
} from '@/api/xiye/merchant/goods';
import type { MerchantGoodsCategoryForm, MerchantGoodsCategoryVO } from '@/api/xiye/merchant/goods/types';

const router = useRouter();
const loading = ref(false);
const buttonLoading = ref(false);
const drawerVisible = ref(false);
const drawerTitle = ref('新增分类');
const currentCategoryId = ref<string | number>();
const categoryList = ref<MerchantGoodsCategoryVO[]>([]);
const formRef = ref<FormInstance>();

const query = reactive({
  keyword: '',
  status: ''
});

const form = reactive<MerchantGoodsCategoryForm>({
  parentId: 0,
  categoryName: '',
  orderNum: 0,
  status: 'normal',
  remark: ''
});

const rules: FormRules = {
  parentId: [{ required: true, message: '请选择上级分类', trigger: 'change' }],
  categoryName: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
};

const parentOptions = computed(() => categoryList.value.filter((item) => item.categoryId !== currentCategoryId.value));

const filteredList = computed(() =>
  categoryList.value.filter((item) => {
    const keywordOk = !query.keyword || item.categoryName?.includes(query.keyword);
    const statusOk = !query.status || item.status === query.status;
    return keywordOk && statusOk;
  })
);

const levelOf = (item: MerchantGoodsCategoryVO) => {
  const ancestors = (item.ancestors || '0').split(',').filter(Boolean);
  return Math.max(ancestors.length, 1);
};

const parentName = (parentId?: string | number) => {
  if (!parentId || String(parentId) === '0') {
    return '顶级分类';
  }
  return categoryList.value.find((item) => String(item.categoryId) === String(parentId))?.categoryName || '上级分类已删除';
};

const sortList = (list: MerchantGoodsCategoryVO[]) =>
  [...list].sort((a, b) => {
    const aAncestors = a.ancestors || '0';
    const bAncestors = b.ancestors || '0';
    if (aAncestors !== bAncestors) {
      return aAncestors.localeCompare(bAncestors);
    }
    if ((a.orderNum || 0) !== (b.orderNum || 0)) {
      return (a.orderNum || 0) - (b.orderNum || 0);
    }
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

const handleQuery = () => {
  // 当前接口一次性取全量分类，查询走前端过滤即可。
};

const resetQuery = () => {
  query.keyword = '';
  query.status = '';
};

const resetForm = () => {
  currentCategoryId.value = undefined;
  Object.assign(form, {
    parentId: 0,
    categoryName: '',
    orderNum: 0,
    status: 'normal',
    remark: ''
  });
  formRef.value?.clearValidate();
};

const openDrawer = async (categoryId?: string | number) => {
  resetForm();
  if (categoryId) {
    drawerTitle.value = '编辑分类';
    currentCategoryId.value = categoryId;
    const res = await getMerchantGoodsCategory(categoryId);
    Object.assign(form, {
      parentId: res.data?.parentId ?? 0,
      categoryName: res.data?.categoryName || '',
      orderNum: res.data?.orderNum ?? 0,
      status: res.data?.status || 'normal',
      remark: res.data?.remark || ''
    });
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
  await ElMessageBox.confirm(`确认删除分类「${item.categoryName}」吗？如果分类下还有子分类或商品，系统会阻止删除。`, '删除分类', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  });
  await delMerchantGoodsCategory(item.categoryId);
  ElMessage.success('分类已删除');
  await loadList();
};

onMounted(() => {
  loadList();
});
</script>

<style scoped lang="scss">
.category-page {
  display: grid;
  gap: 18px;
}

.page-hero,
.filter-card,
.category-card {
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.055);
}

.page-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 24px;
  border-radius: 30px;

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    font-size: 28px;
    color: #0f172a;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.hero-actions,
.category-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-card {
  display: grid;
  grid-template-columns: minmax(220px, 1.6fr) minmax(180px, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  padding: 18px 20px;
  border-radius: 24px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.category-card {
  display: grid;
  gap: 14px;
  padding: 20px;
  border-radius: 24px;

  &.disabled {
    background: rgba(248, 250, 252, 0.96);
  }
}

.category-head,
.category-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.category-head p,
.remark,
.category-meta span,
.level-badge {
  color: #64748b;
}

.category-head strong,
.category-meta strong {
  color: #0f172a;
}

.category-head p,
.remark {
  margin: 0;
  line-height: 1.6;
}

.category-meta {
  gap: 16px;

  div {
    display: grid;
    gap: 4px;
  }
}

.level-badge {
  align-self: flex-start;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.12);
  font-size: 12px;
}

@media (max-width: 960px) {
  .page-hero,
  .filter-card {
    grid-template-columns: 1fr;
  }

  .page-hero,
  .category-head,
  .category-meta {
    display: grid;
  }
}
</style>
