<template>
  <div class="upload-page">
    <section class="flow-card">
      <div class="flow-head">
        <div>
          <span class="eyebrow">步骤 1 / 3</span>
          <h2>上传图片 / 拍照识别</h2>
          <p>上传进货单、聊天截图、Excel 截图、吊牌或纸质清单，系统会调用平台已配置的 AI 视觉模型识别。</p>
        </div>
        <el-button round icon="Back" @click="$emit('back')">返回</el-button>
      </div>

      <div class="store-row">
        <div>
          <strong>当前门店</strong>
          <span>用于记录本次 AI 入库任务归属，请在顶部门店选择器中切换。</span>
        </div>
        <el-tag effect="light" round>{{ merchantContext.currentStoreName || '未选择门店' }}</el-tag>
      </div>

      <el-upload
        v-model:file-list="fileList"
        class="upload-box"
        drag
        multiple
        accept="image/*"
        :http-request="uploadImage"
        :before-upload="beforeUpload"
        :on-remove="removeImage"
      >
        <el-icon class="upload-icon"><UploadFilled /></el-icon>
        <div class="el-upload__text">拖拽图片到这里，或点击选择图片</div>
        <template #tip>
          <div class="upload-tip">图片会先上传到系统 OSS，再由后端把可访问 URL 发送给 AI 模型识别。</div>
        </template>
      </el-upload>

      <div class="camera-card">
        <div>
          <strong>手机拍照识别</strong>
          <span>适合老板在门店直接拍进货单；当前请使用手机浏览器的相册/拍照上传能力。</span>
        </div>
        <el-button icon="Camera" round @click="showCameraTip">拍照说明</el-button>
      </div>

      <div class="footer-actions">
        <el-button size="large" round @click="$emit('back')">取消</el-button>
        <el-button class="primary-action" type="primary" size="large" icon="MagicStick" round :disabled="uploadedImages.length === 0" @click="recognize">
          开始识别
        </el-button>
      </div>
    </section>
  </div>
</template>

<script setup name="UploadRecognizer" lang="ts">
import { UploadFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { uploadMerchantOss } from '@/api/xiye/merchant/oss';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import type { UploadRequestOptions, UploadUserFile } from 'element-plus';

interface UploadedImage {
  uid: number;
  name: string;
  url: string;
  ossId: string | number;
}

const emit = defineEmits<{
  back: [];
  recognize: [payload: { storeId: string | number; sourceType: string; imageOssIds: Array<string | number>; imageUrls: string[]; remark: string }];
}>();

const merchantContext = useMerchantContextStore();
const fileList = ref<UploadUserFile[]>([]);
const uploadedImages = ref<UploadedImage[]>([]);

const beforeUpload = (file: File) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片文件');
    return false;
  }
  if (file.size / 1024 / 1024 > 10) {
    ElMessage.warning('单张图片不能超过 10MB');
    return false;
  }
  return true;
};

const uploadImage = async (options: UploadRequestOptions) => {
  const formData = new FormData();
  formData.append('file', options.file);
  try {
    const res = await uploadMerchantOss(formData);
    const data = res.data;
    uploadedImages.value.push({
      uid: options.file.uid,
      name: data.fileName,
      url: data.url,
      ossId: data.ossId
    });
    options.onSuccess?.(data);
  } catch (error) {
    options.onError?.(error as Error);
  }
};

const removeImage = (file: UploadUserFile) => {
  uploadedImages.value = uploadedImages.value.filter((item) => item.uid !== file.uid);
};

const recognize = () => {
  const currentStoreId = merchantContext.currentStoreId;
  if (!currentStoreId) {
    ElMessage.warning('请先选择当前门店');
    return;
  }
  emit('recognize', {
    storeId: currentStoreId,
    sourceType: 'image',
    imageOssIds: uploadedImages.value.map((item) => item.ossId),
    imageUrls: [],
    remark: uploadedImages.value.map((item) => item.name).join('、')
  });
};

const showCameraTip = () => {
  ElMessage.info('在手机或平板浏览器中点击上传区域，可选择拍照或从相册上传。');
};

onMounted(() => {
  if (!merchantContext.context) {
    merchantContext.loadContext().catch(() => undefined);
  }
});
</script>

<style scoped lang="scss">
.upload-page {
  display: grid;
}

.flow-card {
  padding: 26px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
}

.flow-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 22px;

  h2,
  p {
    margin: 0;
  }

  h2 {
    margin-top: 8px;
    color: #0f172a;
    font-size: 24px;
  }

  p {
    margin-top: 8px;
    color: #64748b;
  }
}

.eyebrow,
.upload-tip,
.camera-card span {
  color: #64748b;
}

.upload-box :deep(.el-upload-dragger) {
  padding: 46px 18px;
  border-radius: 24px;
  background: #f8fafc;
}

.upload-icon {
  color: #2563eb;
  font-size: 42px;
}

.camera-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 18px;
  padding: 18px;
  border-radius: 22px;
  background: #f8fafc;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
  }
}

.store-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
  padding: 16px 18px;
  border-radius: 22px;
  background: #f8fafc;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 6px;
    color: #64748b;
  }
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.primary-action {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #0ea5e9);
  box-shadow: 0 14px 26px rgba(37, 99, 235, 0.2);
}

@media (max-width: 680px) {
  .flow-card {
    padding: 18px;
    border-radius: 24px;
  }

  .flow-head,
  .store-row,
  .camera-card,
  .footer-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .footer-actions :deep(.el-button) {
    width: 100%;
    min-height: 48px;
    margin-left: 0;
  }
}
</style>
