<template>
  <div class="form-page">
    <section class="form-card" v-loading="loading">
      <div class="form-head">
        <div>
          <span class="eyebrow">{{ isEdit ? '编辑商品' : '新增商品' }}</span>
          <h1>{{ isEdit ? form.goodsName || '编辑商品' : '创建新的服装 SPU' }}</h1>
          <p>{{ isEdit ? '修改商品基础信息，SKU 规格和价格在下一步维护。' : '先保存商品基础信息，再进入 SKU 颜色尺码维护。' }}</p>
        </div>
        <el-button round icon="Back" @click="router.push('/xiye/goods')">返回列表</el-button>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="goods-form">
        <div class="form-grid">
          <el-form-item label="商品名称" prop="goodsName">
            <el-input v-model="form.goodsName" maxlength="80" show-word-limit />
          </el-form-item>
          <el-form-item label="款号 / 货号" prop="styleNo">
            <el-input v-model="form.styleNo" maxlength="40" />
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="form.categoryId" clearable placeholder="选择商品分类">
              <el-option v-for="item in categoryOptions" :key="item.categoryId" :label="item.categoryName" :value="item.categoryId" />
            </el-select>
          </el-form-item>
          <el-form-item label="品牌">
            <el-input v-model="form.brand" maxlength="40" />
          </el-form-item>
          <el-form-item label="季节">
            <el-select v-model="form.season" clearable placeholder="选择季节">
              <el-option v-for="item in seasons" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="年份">
            <el-input v-model="form.goodsYear" maxlength="10" placeholder="例如 2026" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.status">
              <el-option label="在售" value="on_sale" />
              <el-option label="停用" value="disabled" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="4" maxlength="200" show-word-limit />
        </el-form-item>

        <section class="image-panel">
          <div class="image-meta">
            <strong>商品主图</strong>
            <span>上传后会保存 OSS ID，当前阶段先用单图主图。</span>
          </div>
          <div class="image-body">
            <div class="image-preview">
              <template v-if="imagePreview">
                <img :src="imagePreview" alt="商品主图" />
              </template>
              <template v-else>
                <span>暂无商品图片</span>
              </template>
            </div>
            <div class="image-actions">
              <input ref="fileInputRef" class="file-input" type="file" accept="image/*" @change="handleFileChange" />
              <el-button round icon="Upload" :loading="uploading" @click="fileInputRef?.click()">选择图片</el-button>
              <el-button v-if="form.mainImage" round plain @click="clearImage">移除图片</el-button>
              <small v-if="form.mainImage">OSS ID：{{ form.mainImage }}</small>
            </div>
          </div>
        </section>
      </el-form>

      <div class="footer-actions">
        <el-button round @click="router.push('/xiye/goods')">取消</el-button>
        <el-button class="primary-action" type="primary" round :loading="submitting" @click="save">保存商品</el-button>
      </div>
    </section>
  </div>
</template>

<script setup name="XiyeGoodsForm" lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { addMerchantGoods, getMerchantGoods, listMerchantGoodsCategory, updateMerchantGoods } from '@/api/xiye/merchant/goods';
import type { MerchantGoodsCategoryVO, MerchantGoodsForm } from '@/api/xiye/merchant/goods/types';
import { uploadMerchantOss } from '@/api/xiye/merchant/oss';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();
const fileInputRef = ref<HTMLInputElement>();

const isEdit = computed(() => Boolean(route.params.goodsId));
const goodsId = computed(() => route.params.goodsId as string | undefined);
const loading = ref(false);
const submitting = ref(false);
const uploading = ref(false);
const categoryOptions = ref<MerchantGoodsCategoryVO[]>([]);
const imagePreview = ref('');

const seasons = ['春季', '夏季', '秋季', '冬季', '四季'];

const form = reactive<MerchantGoodsForm>({
  goodsName: '',
  styleNo: '',
  categoryId: undefined,
  brand: '',
  season: '',
  goodsYear: '',
  mainImage: undefined,
  status: 'on_sale',
  remark: ''
});

const rules: FormRules<MerchantGoodsForm> = {
  goodsName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  styleNo: [{ required: true, message: '请输入款号 / 货号', trigger: 'blur' }]
};

const loadCategories = async () => {
  const res = await listMerchantGoodsCategory();
  categoryOptions.value = res.data || [];
};

const loadDetail = async () => {
  if (!isEdit.value || !goodsId.value) {
    return;
  }
  const res = await getMerchantGoods(goodsId.value, {});
  const data = res.data;
  if (!data) {
    return;
  }
  Object.assign(form, {
    goodsName: data.goodsName || '',
    styleNo: data.styleNo || '',
    categoryId: data.categoryId,
    brand: data.brand || '',
    season: data.season || '',
    goodsYear: data.goodsYear || '',
    mainImage: data.mainImage,
    status: data.status || 'on_sale',
    remark: data.remark || ''
  });
};

const initPage = async () => {
  loading.value = true;
  try {
    await Promise.all([loadCategories(), loadDetail()]);
  } finally {
    loading.value = false;
  }
};

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) {
    return;
  }
  const formData = new FormData();
  formData.append('file', file);
  uploading.value = true;
  try {
    const res = await uploadMerchantOss(formData);
    form.mainImage = res.data?.ossId;
    imagePreview.value = res.data?.url || '';
    ElMessage.success('商品图片上传成功');
  } finally {
    uploading.value = false;
    target.value = '';
  }
};

const clearImage = () => {
  form.mainImage = undefined;
  imagePreview.value = '';
};

const save = async () => {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    if (isEdit.value && goodsId.value) {
      await updateMerchantGoods(goodsId.value, form);
      ElMessage.success('商品基础信息已保存');
      router.push(`/xiye/goods/detail/${goodsId.value}`);
      return;
    }
    const res = await addMerchantGoods(form);
    const spuId = res.data;
    ElMessage.success('商品已创建，请继续维护 SKU');
    router.push(`/xiye/goods/sku/${spuId}`);
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  initPage();
});
</script>

<style scoped lang="scss">
.form-page {
  display: grid;
}

.form-card {
  display: grid;
  gap: 20px;
  padding: 24px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.form-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 8px;
    color: #0f172a;
  }

  p,
  .eyebrow {
    color: #64748b;
  }
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 16px;
}

:deep(.el-select) {
  width: 100%;
}

.image-panel {
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: 22px;
  background: #f8fafc;
}

.image-meta {
  display: grid;
  gap: 4px;

  strong {
    color: #0f172a;
  }

  span {
    color: #64748b;
    font-size: 13px;
  }
}

.image-body {
  display: flex;
  align-items: center;
  gap: 18px;
}

.image-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 160px;
  height: 160px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px dashed rgba(148, 163, 184, 0.45);
  color: #94a3b8;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.image-actions {
  display: grid;
  gap: 10px;

  small {
    color: #64748b;
  }
}

.file-input {
  display: none;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
}

@media (max-width: 920px) {
  .form-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .form-card {
    padding: 18px;
    border-radius: 24px;
  }

  .form-head,
  .image-body,
  .footer-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .image-preview {
    width: 100%;
    height: 220px;
  }

  .footer-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>
