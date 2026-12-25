<template>
  <el-dialog
    :model-value="modelValue"
    title="上传 / 替换素材文件"
    width="620px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <el-form label-position="top" class="upload-form">
      <el-form-item label="文件">
        <el-upload
          drag
          :auto-upload="false"
          :limit="1"
          :on-change="handleFile"
          :on-remove="() => (file = null)"
          accept=".jpg,.jpeg,.png,.webp,.json"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">拖入文件或点击选择</div>
          <template #tip>
            <div class="upload-tip">网站图片不搬运；素材须为自有、已获授权或平台 AI 原创。单文件不超过 30MB。</div>
          </template>
        </el-upload>
        <div v-if="file" class="picked-file">{{ file.name }} · {{ (file.size / 1024).toFixed(1) }} KB</div>
      </el-form-item>
      <div class="upload-row">
        <el-form-item label="文件类型">
          <el-select v-model="form.mediaType" style="width: 100%">
            <el-option
              v-for="option in mediaOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="性别版本">
          <el-select v-model="form.gender" style="width: 100%">
            <el-option label="不指定" value="UNSPECIFIED" />
            <el-option label="女" value="FEMALE" />
            <el-option label="男" value="MALE" />
            <el-option label="中性" value="NEUTRAL" />
          </el-select>
        </el-form-item>
      </div>
      <div class="upload-row">
        <el-form-item label="构图版本">
          <el-select v-model="form.framing" style="width: 100%">
            <el-option label="原始构图" value="ORIGINAL" />
            <el-option label="居中构图" value="CENTERED" />
            <el-option label="全身" value="FULL" />
            <el-option label="半身" value="HALF" />
            <el-option label="特写" value="CLOSEUP" />
            <el-option label="不指定" value="UNSPECIFIED" />
          </el-select>
        </el-form-item>
        <el-form-item label="视图序号">
          <el-input-number v-model="form.viewIndex" :min="0" :max="20" controls-position="right" style="width: 100%" />
        </el-form-item>
      </div>
      <el-form-item label="替换已有文件（可选，保留旧版本）">
        <el-select v-model="form.replaceAssetId" clearable placeholder="不替换，新增一个版本文件" style="width: 100%">
          <el-option
            v-for="asset in replaceableAssets"
            :key="asset.assetId"
            :label="`${mediaLabel(asset.mediaType)} · ${asset.originalName || asset.assetId} · ${asset.gender || ''}`"
            :value="asset.assetId"
          />
        </el-select>
      </el-form-item>
      <el-checkbox v-model="form.primary">设为主视图 / 封面</el-checkbox>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :loading="uploading" :disabled="!file" @click="submit">上传</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { uploadMaterialAsset } from '@/api/xiye/platform/material';
import type { MaterialDetail } from '@/api/xiye/platform/material/types';
import { kindLabels, mediaLabel } from '../utils';

const props = defineProps<{
  modelValue: boolean;
  materialId: string;
  detail?: MaterialDetail;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'uploaded', detail: MaterialDetail): void;
}>();

const file = ref<File | null>(null);
const uploading = ref(false);
const form = reactive({
  mediaType: props.detail?.summary.libraryKind === 'outfit' ? 'OUTFIT_VIEW' : 'WHITE_MODEL',
  gender: 'UNSPECIFIED',
  framing: 'ORIGINAL',
  viewIndex: 0,
  replaceAssetId: '',
  primary: true
});

const kind = computed(() => props.detail?.summary.libraryKind || 'pose');
const mediaOptions = computed(() =>
  kind.value === 'outfit'
    ? [
        { label: '整套视图', value: 'OUTFIT_VIEW' },
        { label: '其他', value: 'OTHER' }
      ]
    : [
        { label: '白模', value: 'WHITE_MODEL' },
        { label: '线稿', value: 'LINE_ART' },
        { label: '骨架', value: 'SKELETON' },
        { label: '关键点 JSON', value: 'KEYPOINTS' },
        { label: '原图', value: 'ORIGINAL' },
        { label: '其他', value: 'OTHER' }
      ]
);

const replaceableAssets = computed(() =>
  (props.detail?.currentAssets || []).filter((asset) => asset.mediaType === form.mediaType)
);

function handleFile(uploadFile: any) {
  file.value = uploadFile.raw || null;
}

async function submit() {
  if (!file.value) return;
  uploading.value = true;
  try {
    const res = await uploadMaterialAsset(props.materialId, file.value, {
      ...form,
      replaceAssetId: form.replaceAssetId || undefined
    });
    ElMessage.success(res.data?.message || '文件已上传');
    if (res.data?.detail) emit('uploaded', res.data.detail);
    emit('update:modelValue', false);
  } catch (error: any) {
    ElMessage.error(error?.message || '上传失败');
  } finally {
    uploading.value = false;
  }
}
</script>

<style scoped>
.upload-form {
  padding-top: 4px;
}
.upload-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.picked-file {
  margin-top: 8px;
  color: #3d4550;
  font-size: 13px;
}
.upload-tip {
  color: #8a9199;
  font-size: 12px;
  line-height: 1.6;
}
</style>
