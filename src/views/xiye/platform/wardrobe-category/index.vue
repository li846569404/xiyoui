<template>
  <div class="platform-page wardrobe-category-page">
    <PlatformPageHeader
      title="衣橱类目配置"
      description="配置用户私人衣橱与 AI 识图使用的一级大类与二级子类目，支持排序、搭配槽位映射与启停控制"
    >
      <template #actions>
        <el-button v-hasPermi="['xiye:wardrobeCategory:add']" type="primary" icon="Plus" @click="openAddDialog('0')">
          新增一级类目
        </el-button>
        <el-button icon="Refresh" :loading="loading" @click="loadTree">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card" aria-label="衣橱类目筛选">
      <el-input
        v-model="query.keyword"
        clearable
        prefix-icon="Search"
        placeholder="搜索类目名称 / 编码 / 备注"
        style="width: 240px"
        @keyup.enter="loadTree"
      />
      <el-select v-model="query.status" clearable placeholder="全部状态" style="width: 140px" @change="loadTree">
        <el-option label="启用" value="0" />
        <el-option label="停用" value="1" />
      </el-select>
      <div class="actions">
        <el-button type="primary" icon="Search" @click="loadTree">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </section>

    <section class="table-card">
      <div v-if="loadError" class="error-state" role="alert">
        <span>{{ loadError }}</span>
        <el-button size="small" @click="loadTree">重试</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="treeData"
        class="clean-table"
        row-key="categoryId"
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column label="类目名称" prop="categoryName" min-width="220">
          <template #default="{ row }">
            <span class="cat-name-cell">
              <strong>{{ row.categoryName }}</strong>
              <el-tag v-if="row.parentId === '0' || !row.parentId" size="small" effect="plain" type="info">一级</el-tag>
              <el-tag v-else size="small" effect="plain">二级</el-tag>
            </span>
          </template>
        </el-table-column>

        <el-table-column label="类目编码" prop="categoryCode" width="150">
          <template #default="{ row }">
            <code>{{ row.categoryCode || '-' }}</code>
          </template>
        </el-table-column>

        <el-table-column label="搭配槽位" width="130" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="slotTagType(row.outfitSlot)" effect="light">
              {{ slotLabel(row.outfitSlot) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="排序" prop="sortOrder" width="84" align="center" />

        <el-table-column label="状态" width="96" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '0' ? 'success' : 'info'">
              {{ row.status === '0' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="备注说明" prop="remark" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">{{ row.remark || '-' }}</template>
        </el-table-column>

        <el-table-column label="操作" width="240" align="right" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.parentId === '0' || !row.parentId"
              v-hasPermi="['xiye:wardrobeCategory:add']"
              link
              type="primary"
              @click="openAddDialog(row.categoryId, row.outfitSlot)"
            >
              加子类
            </el-button>
            <el-button
              v-hasPermi="['xiye:wardrobeCategory:edit']"
              link
              type="primary"
              @click="openEditDialog(row as WardrobeCategoryVO)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPermi="['xiye:wardrobeCategory:edit']"
              link
              :type="row.status === '0' ? 'warning' : 'success'"
              @click="toggleStatus(row as WardrobeCategoryVO)"
            >
              {{ row.status === '0' ? '停用' : '启用' }}
            </el-button>
            <el-button
              v-hasPermi="['xiye:wardrobeCategory:remove']"
              link
              type="danger"
              @click="handleDelete(row as WardrobeCategoryVO)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog
      v-model="dialogOpen"
      :title="form.categoryId ? '编辑衣橱类目' : form.parentId === '0' ? '新增一级类目' : '新增二级子类目'"
      width="500px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-form-item label="上级类目" prop="parentId">
          <el-select v-model="form.parentId" style="width: 100%" :disabled="Boolean(form.categoryId && hasChildren)">
            <el-option label="无（作为一级大类）" value="0" />
            <el-option
              v-for="top in topOptions"
              :key="top.categoryId"
              :label="top.categoryName"
              :value="top.categoryId"
              :disabled="top.categoryId === form.categoryId"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="类目名称" prop="categoryName">
          <el-input v-model.trim="form.categoryName" maxlength="20" placeholder="例如：连衣裙 / 吊带裙" />
        </el-form-item>

        <el-form-item label="类目编码" prop="categoryCode">
          <el-input v-model.trim="form.categoryCode" maxlength="32" placeholder="选填，例如：dress / slip_dress" />
        </el-form-item>

        <el-form-item label="搭配槽位" prop="outfitSlot">
          <el-select v-model="form.outfitSlot" style="width: 100%">
            <el-option v-for="opt in SLOT_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="显示排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="9999" controls-position="right" />
        </el-form-item>

        <el-form-item label="启用状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="0">启用</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="备注说明" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="255" placeholder="选填，说明类目适用范围" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogOpen = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  addWardrobeCategory,
  deleteWardrobeCategory,
  listWardrobeCategoryTree,
  updateWardrobeCategory
} from '@/api/xiye/platform/wardrobe-category';
import type { OutfitSlot, WardrobeCategoryForm, WardrobeCategoryQuery, WardrobeCategoryVO } from '@/api/xiye/platform/wardrobe-category/types';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

defineOptions({ name: 'PlatformWardrobeCategory' });

const SLOT_OPTIONS: Array<{ value: OutfitSlot; label: string; tag: 'primary' | 'success' | 'warning' | 'danger' | 'info' }> = [
  { value: 'top', label: '上装 (top)', tag: 'primary' },
  { value: 'bottom', label: '下装 (bottom)', tag: 'primary' },
  { value: 'outer', label: '外套 (outer)', tag: 'warning' },
  { value: 'dress', label: '连衣裙 (dress)', tag: 'danger' },
  { value: 'shoes', label: '鞋子 (shoes)', tag: 'success' },
  { value: 'bag', label: '包包 (bag)', tag: 'success' },
  { value: 'accessory', label: '配饰 (accessory)', tag: 'info' },
  { value: 'other', label: '其他 (other)', tag: 'info' }
];

const loading = ref(false);
const submitting = ref(false);
const loadError = ref('');
const treeData = ref<WardrobeCategoryVO[]>([]);
const query = reactive<WardrobeCategoryQuery>({ keyword: '', status: '' });

const dialogOpen = ref(false);
const hasChildren = ref(false);
const formRef = ref<FormInstance>();
const form = reactive<WardrobeCategoryForm>({
  parentId: '0',
  categoryName: '',
  categoryCode: '',
  outfitSlot: 'other',
  sortOrder: 0,
  status: '0',
  remark: ''
});

const rules: FormRules = {
  categoryName: [
    { required: true, message: '请输入类目名称', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (String(value || '').trim() === '全部') {
          callback(new Error('「全部」为保留词，不能作为类目名称'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ]
};

const topOptions = computed(() => treeData.value.filter((item) => item.parentId === '0' || !item.parentId));

function slotLabel(slot?: string) {
  return SLOT_OPTIONS.find((item) => item.value === slot)?.label || '其他 (other)';
}

function slotTagType(slot?: string) {
  return SLOT_OPTIONS.find((item) => item.value === slot)?.tag || 'info';
}

async function loadTree() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listWardrobeCategoryTree({
      keyword: query.keyword?.trim() || undefined,
      status: query.status || undefined
    });
    treeData.value = res.data || [];
  } catch (err: any) {
    loadError.value = err?.message || '加载衣橱类目失败';
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  query.keyword = '';
  query.status = '';
  void loadTree();
}

function openAddDialog(parentId: string, inheritSlot?: OutfitSlot) {
  hasChildren.value = false;
  form.categoryId = undefined;
  form.parentId = parentId || '0';
  form.categoryName = '';
  form.categoryCode = '';
  form.outfitSlot = inheritSlot || 'other';
  const siblings =
    parentId === '0'
      ? treeData.value
      : treeData.value.find((t) => t.categoryId === parentId)?.children || [];
  form.sortOrder = siblings.length + 1;
  form.status = '0';
  form.remark = '';
  dialogOpen.value = true;
}

function openEditDialog(row: WardrobeCategoryVO) {
  hasChildren.value = Boolean(row.children && row.children.length > 0);
  form.categoryId = row.categoryId;
  form.parentId = row.parentId || '0';
  form.categoryName = row.categoryName;
  form.categoryCode = row.categoryCode || '';
  form.outfitSlot = row.outfitSlot || 'other';
  form.sortOrder = row.sortOrder ?? 0;
  form.status = row.status || '0';
  form.remark = row.remark || '';
  dialogOpen.value = true;
}

async function submitForm() {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    const payload: WardrobeCategoryForm = {
      categoryId: form.categoryId,
      parentId: form.parentId || '0',
      categoryName: form.categoryName.trim(),
      categoryCode: form.categoryCode?.trim() || undefined,
      outfitSlot: form.outfitSlot,
      sortOrder: form.sortOrder,
      status: form.status,
      remark: form.remark?.trim() || undefined
    };
    if (form.categoryId) {
      await updateWardrobeCategory(payload);
      ElMessage.success('类目已更新');
    } else {
      await addWardrobeCategory(payload);
      ElMessage.success('类目已新增');
    }
    dialogOpen.value = false;
    await loadTree();
  } finally {
    submitting.value = false;
  }
}

async function toggleStatus(row: WardrobeCategoryVO) {
  const nextStatus = row.status === '0' ? '1' : '0';
  await updateWardrobeCategory({
    categoryId: row.categoryId,
    parentId: row.parentId || '0',
    categoryName: row.categoryName,
    categoryCode: row.categoryCode,
    outfitSlot: row.outfitSlot,
    sortOrder: row.sortOrder ?? 0,
    status: nextStatus,
    remark: row.remark
  });
  ElMessage.success(nextStatus === '0' ? '已启用' : '已停用');
  await loadTree();
}

async function handleDelete(row: WardrobeCategoryVO) {
  try {
    await ElMessageBox.confirm(`确认删除类目「${row.categoryName}」吗？已有历史单品不会丢失。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    });
  } catch {
    return;
  }
  await deleteWardrobeCategory(row.categoryId);
  ElMessage.success('已删除');
  await loadTree();
}

onMounted(() => {
  void loadTree();
});
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.cat-name-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
