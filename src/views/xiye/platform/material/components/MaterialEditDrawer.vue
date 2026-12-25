<template>
  <el-drawer
    :model-value="modelValue"
    :title="materialId ? '编辑素材' : '新增素材'"
    size="680px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
    @open="load"
  >
    <div v-loading="loading" class="edit-drawer">
      <el-alert
        v-if="isImportSource"
        type="info"
        :closable="false"
        show-icon
        title="开源包来源素材保留原始编号、授权与来源顺序；此处修改标题/描述后将被标记为人工编辑，后续导入不会覆盖。"
        class="source-alert"
      />
      <el-form label-position="top">
        <div class="form-grid">
          <el-form-item label="中文标题" required>
            <el-input v-model="form.title" maxlength="255" show-word-limit placeholder="用一句话描述这组姿势或整套服装" />
          </el-form-item>
          <el-form-item label="英文标题">
            <el-input v-model="form.titleEn" maxlength="255" placeholder="English title" />
          </el-form-item>
        </div>
        <el-form-item label="中文描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="描述姿态、服装构成和可见细节" />
        </el-form-item>
        <el-form-item label="英文描述">
          <el-input v-model="form.descriptionEn" type="textarea" :rows="3" placeholder="English description" />
        </el-form-item>
        <div class="form-grid">
          <el-form-item label="中文提示词 / 生成说明">
            <el-input v-model="form.prompt" type="textarea" :rows="4" placeholder="可复制的提示词或说明；开源包缺失时保持为空" />
          </el-form-item>
          <el-form-item label="英文提示词">
            <el-input v-model="form.promptEn" type="textarea" :rows="4" placeholder="English prompt" />
          </el-form-item>
        </div>
        <div class="form-grid">
          <el-form-item label="标签">
            <MaterialTagSelect v-model="form.tags" :dimensions="dimensions" placeholder="选择分类、场景、风格等标签" />
          </el-form-item>
          <el-form-item label="运营排序">
            <el-input-number v-model="form.sortOrder" :min="0" :max="99999" controls-position="right" style="width: 100%" />
          </el-form-item>
        </div>
        <div v-if="!materialId" class="form-grid">
          <el-form-item label="来源类型">
            <el-select v-model="form.sourceType" style="width: 100%">
              <el-option label="自有 / 已获授权上传" value="OWN_AUTHORIZED" />
              <el-option label="AI 原创素材" value="AI_ORIGINAL" />
            </el-select>
          </el-form-item>
          <el-form-item label="素材编号（留空自动生成）">
            <el-input v-model="form.externalId" maxlength="100" placeholder="例如 OWN-P-0001" />
          </el-form-item>
        </div>
        <div v-if="recommendations.length" class="recommend-box">
          <div class="recommend-title">相似素材推荐标签</div>
          <div class="recommend-tags">
            <el-check-tag
              v-for="tag in recommendations"
              :key="tag.code"
              :checked="form.tags.includes(tag.code)"
              @change="toggleRecommend(tag.code)"
            >
              {{ tag.dimensionName ? `${tag.dimensionName} · ` : '' }}{{ tag.label }}
            </el-check-tag>
          </div>
        </div>
        <div class="recommend-actions">
          <el-button v-if="materialId" size="small" :loading="recommendLoading" @click="loadRecommendations">
            从相似素材推荐标签
          </el-button>
        </div>
      </el-form>
    </div>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import MaterialTagSelect from './MaterialTagSelect.vue';
import {
  createMaterial,
  getDictionary,
  getMaterialDetail,
  recommendMaterialTags,
  updateMaterial
} from '@/api/xiye/platform/material';
import type { MaterialDetail, MaterialDictionary, MaterialKind, MaterialTag } from '@/api/xiye/platform/material/types';

const props = defineProps<{
  modelValue: boolean;
  materialId?: string;
  kind: MaterialKind;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'saved', detail: MaterialDetail): void;
}>();

const loading = ref(false);
const saving = ref(false);
const recommendLoading = ref(false);
const dictionary = ref<MaterialDictionary | null>(null);
const recommendations = ref<MaterialTag[]>([]);
const detail = ref<MaterialDetail | null>(null);
const form = reactive({
  title: '',
  titleEn: '',
  description: '',
  descriptionEn: '',
  prompt: '',
  promptEn: '',
  sortOrder: 0,
  sourceType: 'OWN_AUTHORIZED',
  externalId: '',
  tags: [] as string[]
});

const dimensions = computed(() => dictionary.value?.dimensions || []);
const isImportSource = computed(() => detail.value?.summary?.sourceType === 'OPEN_PACK');

async function load() {
  recommendations.value = [];
  loading.value = true;
  try {
    if (!dictionary.value || dictionary.value.kind !== props.kind) {
      const dict = await getDictionary(props.kind, true);
      dictionary.value = dict.data;
    }
    if (props.materialId) {
      const res = await getMaterialDetail(props.materialId);
      detail.value = res.data;
      const s = res.data.summary;
      form.title = s.title || '';
      form.titleEn = s.titleEn || '';
      form.description = s.description || '';
      form.descriptionEn = s.descriptionEn || '';
      form.prompt = res.data.prompt || '';
      form.promptEn = res.data.promptEn || '';
      form.sortOrder = s.sortOrder || 0;
      form.tags = (res.data.tags || []).map((tag) => tag.code);
    } else {
      detail.value = null;
      form.title = '';
      form.titleEn = '';
      form.description = '';
      form.descriptionEn = '';
      form.prompt = '';
      form.promptEn = '';
      form.sortOrder = 0;
      form.sourceType = 'OWN_AUTHORIZED';
      form.externalId = '';
      form.tags = [];
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '加载素材失败');
  } finally {
    loading.value = false;
  }
}

async function submit() {
  if (!form.title.trim()) {
    ElMessage.warning('请填写中文标题');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      libraryKind: props.kind,
      title: form.title.trim(),
      titleEn: form.titleEn,
      description: form.description,
      descriptionEn: form.descriptionEn,
      prompt: form.prompt,
      promptEn: form.promptEn,
      sortOrder: form.sortOrder,
      sourceType: form.sourceType,
      externalId: form.externalId,
      tags: form.tags
    };
    const res = props.materialId
      ? await updateMaterial(props.materialId, payload)
      : await createMaterial(payload);
    ElMessage.success(props.materialId ? '素材已更新' : '素材已创建，可继续上传文件');
    emit('saved', res.data);
    emit('update:modelValue', false);
  } catch (error: any) {
    ElMessage.error(error?.message || '保存失败');
  } finally {
    saving.value = false;
  }
}

async function loadRecommendations() {
  if (!props.materialId) return;
  recommendLoading.value = true;
  try {
    const res = await recommendMaterialTags(props.materialId);
    recommendations.value = res.data || [];
    if (!recommendations.value.length) ElMessage.info('相似素材暂无可推荐标签');
  } catch (error: any) {
    ElMessage.error(error?.message || '推荐标签加载失败');
  } finally {
    recommendLoading.value = false;
  }
}

function toggleRecommend(code: string) {
  const index = form.tags.indexOf(code);
  if (index >= 0) form.tags.splice(index, 1);
  else form.tags.push(code);
}
</script>

<style scoped>
.edit-drawer {
  min-height: 240px;
}
.source-alert {
  margin-bottom: 14px;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.recommend-box {
  margin: 4px 0 8px;
  padding: 12px;
  background: #f7f8fa;
  border: 1px solid #e8ecf0;
  border-radius: 6px;
}
.recommend-title {
  margin-bottom: 8px;
  color: #3d4550;
  font-size: 13px;
}
.recommend-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.recommend-actions {
  margin-top: 4px;
}
@media (max-width: 760px) {
  .form-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
