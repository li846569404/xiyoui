<template>
  <el-drawer
    :model-value="modelValue"
    :size="drawerSize"
    :before-close="handleBeforeClose"
    :show-close="false"
    destroy-on-close
    class="styling-edit-drawer"
  >
    <template #header>
      <div class="drawer-top">
        <div class="drawer-heading">
          <span class="drawer-title">{{ drawerTitle }}</span>
          <span v-if="form.externalId" class="drawer-code">{{ form.externalId }}</span>
          <el-tag v-if="pendingVersionNo" size="small" type="warning" class="ml-2">
            线上 v{{ currentVersion }} · 待审 v{{ pendingVersionNo }}
          </el-tag>
        </div>
        <button type="button" class="drawer-close-btn" aria-label="关闭" @click="requestClose">
          <el-icon><Close /></el-icon>
        </button>
      </div>
    </template>

    <div v-loading="loading" class="drawer-body">
      <!-- 分组页签：基础信息 / 生成设置 / 版本记录 -->
      <div class="sub-tabs" role="tablist">
        <button
          v-for="tab in DRAWER_TABS"
          :key="tab.key"
          type="button"
          class="sub-tab"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Tab 1: 基础信息（左图右表单，对齐原型 04-后台妆容编辑） -->
      <div v-show="activeTab === 'basic'" class="basic-grid">
        <!-- 左侧图片区 -->
        <div class="media-col">
          <div class="media-label">效果图</div>
          <div class="hero-box">
            <img v-if="coverPreviewUrl" :src="coverPreviewUrl" class="hero-img" alt="效果图预览" />
            <div v-else class="hero-empty">
              <el-icon :size="28"><Picture /></el-icon>
              <span>{{ materialId ? '点击右上角上传效果图' : '保存素材后可上传主图，或先选择本地图片' }}</span>
            </div>
            <button
              v-if="!readonly"
              type="button"
              class="replace-img-btn"
              :disabled="uploading"
              @click="triggerUpload('PREVIEW', true)"
            >
              <el-icon><Picture /></el-icon>
              {{ uploading ? '上传中...' : '更换图片' }}
            </button>
          </div>

          <div class="detail-section">
            <div class="media-label">{{ detailSectionTitle }}</div>
            <div class="detail-tiles">
              <div
                v-for="slot in detailSlots"
                :key="slot.mediaType"
                class="detail-tile"
                @click="!readonly && triggerUpload(slot.mediaType, false)"
              >
                <div class="tile-frame">
                  <img v-if="detailAssetUrl(slot.mediaType)" :src="detailAssetUrl(slot.mediaType)" class="tile-img" :alt="slot.label" />
                  <div v-else class="tile-empty">
                    <el-icon><Plus /></el-icon>
                  </div>
                </div>
                <div class="tile-label">{{ slot.label }}</div>
              </div>
            </div>
          </div>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style="display: none"
            @change="onFilePicked"
          />
        </div>

        <!-- 右侧表单区 -->
        <div class="form-col">
          <el-form ref="formRef" :model="form" :rules="rules" label-position="left" label-width="92px" :disabled="readonly">
            <el-form-item label="素材名称" prop="title">
              <el-input v-model.trim="form.title" maxlength="100" placeholder="例如：红茶玫瑰" @input="markDirty" />
            </el-form-item>

            <el-form-item label="英文名" prop="titleEn">
              <el-input v-model.trim="form.titleEn" maxlength="120" placeholder="选填，例如：ROSE TEA" @input="markDirty" />
            </el-form-item>

            <el-form-item label="分类" prop="stylingType">
              <div class="paired-select">
                <el-select v-model="form.stylingType" style="width: 100%" :disabled="!!materialId" @change="onStylingTypeChange">
                  <el-option label="妆容" value="makeup" />
                  <el-option label="发型" value="hair" />
                  <el-option label="发色" value="hair_color" />
                  <el-option label="配饰" value="accessory" />
                </el-select>
                <el-select v-if="subTypeOptions.length > 0" v-model="form.subType" style="width: 100%" @change="markDirty">
                  <el-option v-for="opt in subTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </div>
            </el-form-item>

            <el-form-item label="风格标签">
              <el-select
                v-model="form.styleTags"
                multiple
                filterable
                placeholder="选择风格标签"
                style="width: 100%"
                @change="markDirty"
              >
                <el-option v-for="opt in styleOptions" :key="opt.code" :label="opt.label" :value="opt.code" />
              </el-select>
            </el-form-item>

            <el-form-item label="适用场合">
              <el-select
                v-model="form.occasionTags"
                multiple
                filterable
                placeholder="选择适用场合"
                style="width: 100%"
                @change="markDirty"
              >
                <el-option v-for="opt in occasionOptions" :key="opt.code" :label="opt.label" :value="opt.code" />
              </el-select>
            </el-form-item>

            <!-- 妆容专属字段 -->
            <template v-if="form.stylingType === 'makeup'">
              <el-form-item label="主唇色" prop="lipColorHex">
                <div class="color-row">
                  <el-color-picker v-model="form.lipColorHex" @change="markDirty" />
                  <el-input
                    v-model.trim="form.lipColorHex"
                    placeholder="#984C50"
                    style="width: 124px"
                    @input="markDirty"
                  />
                  <el-input
                    v-model.trim="form.lipColorName"
                    placeholder="色号名（如：红茶玫瑰）"
                    style="flex: 1"
                    @input="markDirty"
                  />
                </div>
              </el-form-item>

              <el-form-item label="默认浓度" prop="defaultIntensity">
                <div class="segment-group">
                  <button
                    v-for="seg in INTENSITY_OPTIONS"
                    :key="seg.value"
                    type="button"
                    class="segment-btn"
                    :class="{ active: form.defaultIntensity === seg.value }"
                    @click="selectIntensity(seg.value)"
                  >
                    {{ seg.label }}
                  </button>
                </div>
              </el-form-item>

              <el-form-item label="妆容描述">
                <el-input
                  v-model="form.description"
                  type="textarea"
                  :rows="3"
                  placeholder="柔雾玫瑰唇，暖棕眼影，低饱和腮红。"
                  @input="markDirty"
                />
              </el-form-item>
            </template>

            <!-- 发型专属字段 -->
            <template v-else-if="form.stylingType === 'hair'">
              <el-form-item label="发长">
                <el-select v-model="form.hairLength" placeholder="选择发长" style="width: 100%" @change="markDirty">
                  <el-option label="短发" value="short" />
                  <el-option label="中长发" value="medium" />
                  <el-option label="长发" value="long" />
                  <el-option label="盘发 / 低挽发" value="updo" />
                </el-select>
              </el-form-item>
              <el-form-item label="刘海与卷度">
                <div class="paired-select">
                  <el-input v-model.trim="form.hairBangs" placeholder="刘海（如：八字刘海/无刘海）" @input="markDirty" />
                  <el-input v-model.trim="form.hairCurl" placeholder="卷度（如：法式大波浪/自然直发）" @input="markDirty" />
                </div>
              </el-form-item>
              <el-form-item label="发型描述">
                <el-input v-model="form.description" type="textarea" :rows="3" placeholder="描述轮廓、蓬松度、碎发与层次" @input="markDirty" />
              </el-form-item>
            </template>

            <!-- 发色专属字段 -->
            <template v-else-if="form.stylingType === 'hair_color'">
              <el-form-item label="发色色值" prop="hairColorHex">
                <div class="color-row">
                  <el-color-picker v-model="form.hairColorHex" @change="markDirty" />
                  <el-input v-model.trim="form.hairColorHex" placeholder="#3B2822" style="width: 124px" @input="markDirty" />
                  <el-input v-model.trim="form.hairColorName" placeholder="色名（如：黑茶棕）" style="flex: 1" @input="markDirty" />
                </div>
              </el-form-item>
              <el-form-item label="发色描述">
                <el-input v-model="form.description" type="textarea" :rows="3" placeholder="冷暖调、显白度与光泽感说明" @input="markDirty" />
              </el-form-item>
            </template>

            <!-- 配饰专属字段 -->
            <template v-else-if="form.stylingType === 'accessory'">
              <el-form-item label="材质与颜色">
                <div class="paired-select">
                  <el-input v-model.trim="form.accMaterial" placeholder="材质（如：淡水珍珠/925银/牛皮）" @input="markDirty" />
                  <el-input v-model.trim="form.accColor" placeholder="颜色（如：珍珠白/黑色）" @input="markDirty" />
                </div>
              </el-form-item>
              <el-form-item label="互斥部位组">
                <el-input v-model.trim="form.mutexGroup" placeholder="默认同配饰部位（如 earring / bag）" @input="markDirty" />
              </el-form-item>
              <el-form-item label="配饰描述">
                <el-input v-model="form.description" type="textarea" :rows="3" placeholder="尺寸比例、佩戴位置与五金细节" @input="markDirty" />
              </el-form-item>
            </template>

            <el-form-item label="素材编号">
              <el-input v-model.trim="form.externalId" maxlength="64" placeholder="留空自动生成（如 MU-001）" :disabled="!!materialId" @input="markDirty" />
            </el-form-item>

            <el-form-item label="素材来源" prop="sourceType">
              <el-select v-model="form.sourceType" style="width: 100%" @change="markDirty">
                <el-option label="平台自制" value="OWN_AUTHORIZED" />
                <el-option label="商家授权" value="MERCHANT_AUTHORIZED" />
              </el-select>
            </el-form-item>

            <el-form-item label="允许商用">
              <el-switch v-model="form.allowCommercial" active-color="#de4934" @change="markDirty" />
            </el-form-item>

            <el-form-item label="展示与参考">
              <div class="perm-switches">
                <el-checkbox v-model="form.allowPublicPreview" @change="markDirty">允许公开预览</el-checkbox>
                <el-checkbox v-model="form.allowModelRef" @change="markDirty">允许模型参考</el-checkbox>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- Tab 2: 生成设置 -->
      <div v-show="activeTab === 'generation'" class="gen-tab">
        <el-alert
          type="info"
          :closable="false"
          show-icon
          title="展示用模特样图默认仅用于客户端预览，绝不作为试穿人物身份参考图传给 AI 模型。配饰需上传「纯商品参考图」才可作为静物图入模。"
          class="mb-4"
        />
        <el-form label-position="top" :disabled="readonly">
          <el-form-item label="正向生成描述（参与试穿结构化提示词）">
            <el-input
              v-model="form.positivePrompt"
              type="textarea"
              :rows="4"
              placeholder="例如：柔和哑光红茶玫瑰唇色，低饱和暖棕晕染眼影，自然微醺蜜桃腮红"
              @input="markDirty"
            />
          </el-form-item>
          <el-form-item label="限制描述（负向约束）">
            <el-input
              v-model="form.negativePrompt"
              type="textarea"
              :rows="3"
              placeholder="例如：不要改变本人眼型和鼻梁结构，避免过重修容与浓重眼线"
              @input="markDirty"
            />
          </el-form-item>
          <div class="gen-row">
            <el-form-item label="参考图用途">
              <el-radio-group v-model="form.refUsage" @change="markDirty">
                <el-radio label="text_only">仅结构化描述</el-radio>
                <el-radio label="product_ref">纯商品静物入模</el-radio>
                <el-radio label="preview_only">仅展示预览</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="参考图优先级（越小越靠前）">
              <el-input-number v-model="form.refPriority" :min="1" :max="999" @change="markDirty" />
            </el-form-item>
          </div>
          <el-form-item v-if="form.stylingType === 'makeup'" label="可选唇色色卡（HEX 与色名，用于 A2 色卡选择）">
            <div class="palette-editor">
              <div v-for="(sw, idx) in form.lipPalette" :key="idx" class="palette-row">
                <el-color-picker v-model="sw.hex" size="small" @change="markDirty" />
                <el-input v-model.trim="sw.hex" size="small" style="width: 110px" placeholder="#984C50" @input="markDirty" />
                <el-input v-model.trim="sw.name" size="small" style="width: 150px" placeholder="色号名" @input="markDirty" />
                <el-checkbox v-model="sw.disabled" @change="markDirty">禁用</el-checkbox>
                <el-button link type="danger" size="small" @click="form.lipPalette.splice(idx, 1)">删除</el-button>
              </div>
              <el-button size="small" plain @click="addPaletteSwatch">+ 添加色卡</el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <!-- Tab 3: 版本记录 -->
      <div v-show="activeTab === 'versions'" class="ver-tab">
        <el-alert
          v-if="pendingVersionNo"
          type="warning"
          :closable="false"
          show-icon
          :title="`当前线上版本 v${currentVersion} 保持对外可用；新版本 v${pendingVersionNo}（${pendingStatus}）待审核通过后将显式切换上线。`"
          class="mb-3"
        />
        <el-table :data="versionLogs" size="small" class="clean-table">
          <el-table-column label="版本" width="76">
            <template #default="{ row }">v{{ row.versionNo }}</template>
          </el-table-column>
          <el-table-column label="操作" width="130" prop="action" />
          <el-table-column label="变更说明" min-width="200" prop="summary" />
          <el-table-column label="审核状态/意见" min-width="160">
            <template #default="{ row }">
              <span>{{ row.reviewStatus || '-' }}</span>
              <span v-if="row.reviewNote"> · {{ row.reviewNote }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作人" width="110" prop="actorName" />
          <el-table-column label="时间" width="160" prop="createTime" />
        </el-table>
        <el-empty v-if="!loading && versionLogs.length === 0" description="暂无版本变更记录" />
      </div>
    </div>

    <!-- 底部固定操作栏 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="requestClose">取消</el-button>
        <el-button v-if="!readonly" :loading="saving" @click="save(false)">保存草稿</el-button>
        <el-button v-if="!readonly" type="primary" class="ootd-primary-btn" :loading="saving" @click="save(true)">
          提交审核
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Close, Picture, Plus } from '@element-plus/icons-vue';
import {
  createMaterial,
  getDictionary,
  getMaterialDetail,
  updateMaterial,
  uploadMaterialAsset
} from '@/api/xiye/platform/material';
import type {
  MaterialAsset,
  MaterialTerm,
  MaterialVersionLog,
  StylingIntensity,
  StylingLipSwatch,
  StylingType
} from '@/api/xiye/platform/material/types';

const props = defineProps<{
  modelValue: boolean;
  materialId: string | null;
  defaultType?: StylingType;
  readonly?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'saved'): void;
}>();

const DRAWER_TABS = [
  { key: 'basic', label: '基础信息' },
  { key: 'generation', label: '生成设置' },
  { key: 'versions', label: '版本记录' }
] as const;

const INTENSITY_OPTIONS: Array<{ value: StylingIntensity; label: string }> = [
  { value: 'natural', label: '自然' },
  { value: 'standard', label: '标准' },
  { value: 'bold', label: '浓郁' }
];

const activeTab = ref<'basic' | 'generation' | 'versions'>('basic');
const loading = ref(false);
const saving = ref(false);
const uploading = ref(false);
const dirty = ref(false);
const formRef = ref<FormInstance>();
const fileInputRef = ref<HTMLInputElement | null>(null);
const uploadMediaType = ref('PREVIEW');
const uploadIsPrimary = ref(true);

const currentVersion = ref(1);
const pendingVersionNo = ref<number | null>(null);
const pendingStatus = ref<string | null>(null);
const optimisticLock = ref<number | undefined>(undefined);
const assets = ref<MaterialAsset[]>([]);
const versionLogs = ref<MaterialVersionLog[]>([]);
const styleOptions = ref<MaterialTerm[]>([]);
const occasionOptions = ref<MaterialTerm[]>([]);
const localPendingFiles = ref<Array<{ file: File; mediaType: string; primary: boolean; previewUrl: string }>>([]);

const form = reactive({
  externalId: '',
  title: '',
  titleEn: '',
  stylingType: 'makeup' as StylingType,
  subType: 'full_makeup',
  styleTags: [] as string[],
  occasionTags: [] as string[],
  lipColorHex: '#984C50',
  lipColorName: '',
  lipPalette: [] as StylingLipSwatch[],
  defaultIntensity: 'standard' as StylingIntensity,
  hairLength: 'updo',
  hairBangs: '',
  hairCurl: '',
  hairColorHex: '#3B2822',
  hairColorName: '',
  accMaterial: '',
  accColor: '',
  mutexGroup: '',
  description: '',
  sourceType: 'OWN_AUTHORIZED',
  allowCommercial: true,
  allowPublicPreview: true,
  allowModelRef: true,
  positivePrompt: '',
  negativePrompt: '',
  refUsage: 'text_only' as 'text_only' | 'product_ref' | 'preview_only',
  refPriority: 10
});

const drawerSize = computed(() => (typeof window !== 'undefined' && window.innerWidth < 1100 ? '92%' : '70%'));

const drawerTitle = computed(() => {
  const map: Record<StylingType, string> = {
    makeup: '妆容',
    hair: '发型',
    hair_color: '发色',
    accessory: '配饰'
  };
  return `${props.materialId ? '编辑' : '新增'}${map[form.stylingType] || '素材'}`;
});

const subTypeOptions = computed(() => {
  if (form.stylingType === 'makeup') {
    return [
      { value: 'full_makeup', label: '全妆' },
      { value: 'lip', label: '唇色' },
      { value: 'eye', label: '眼妆' },
      { value: 'blush', label: '腮红' }
    ];
  }
  if (form.stylingType === 'accessory') {
    return [
      { value: 'earring', label: '耳饰' },
      { value: 'necklace', label: '项链' },
      { value: 'glasses', label: '眼镜' },
      { value: 'hair_accessory', label: '发饰' },
      { value: 'hat', label: '帽子' },
      { value: 'hand_jewelry', label: '手饰' },
      { value: 'bag', label: '包袋' }
    ];
  }
  return [];
});

const detailSectionTitle = computed(() => {
  if (form.stylingType === 'makeup') return '局部细节';
  if (form.stylingType === 'accessory') return '参考图与佩戴图';
  if (form.stylingType === 'hair') return '多视角样图';
  return '发束色样';
});

const detailSlots = computed(() => {
  if (form.stylingType === 'makeup') {
    return [
      { mediaType: 'DETAIL_EYE', label: '眼影' },
      { mediaType: 'DETAIL_LIP', label: '唇妆' },
      { mediaType: 'DETAIL_BLUSH', label: '腮红' }
    ];
  }
  if (form.stylingType === 'accessory') {
    return [
      { mediaType: 'PRODUCT_REF', label: '纯商品参考图' },
      { mediaType: 'WEAR_PREVIEW', label: '佩戴样图' }
    ];
  }
  if (form.stylingType === 'hair') {
    return [
      { mediaType: 'HAIR_SIDE', label: '侧面图' },
      { mediaType: 'HAIR_BACK', label: '背面图' }
    ];
  }
  return [{ mediaType: 'HAIR_SWATCH', label: '发束预览' }];
});

const coverPreviewUrl = computed(() => {
  const local = localPendingFiles.value.find(f => f.primary);
  if (local) return local.previewUrl;
  const primary = assets.value.find(a => a.isPrimary) || assets.value.find(a => a.mediaType === 'PREVIEW') || assets.value[0];
  return primary?.url || primary?.thumbUrl || '';
});

function detailAssetUrl(mediaType: string) {
  const local = localPendingFiles.value.find(f => f.mediaType === mediaType);
  if (local) return local.previewUrl;
  const matched = assets.value.find(a => a.mediaType === mediaType);
  return matched?.thumbUrl || matched?.url || '';
}

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const rules: FormRules = {
  title: [{ required: true, message: '请输入素材名称', trigger: 'blur' }],
  stylingType: [{ required: true, message: '请选择分类', trigger: 'change' }],
  sourceType: [{ required: true, message: '请选择素材来源', trigger: 'change' }],
  lipColorHex: [
    {
      validator: (_r, val, cb) => {
        if (form.stylingType === 'makeup' && form.subType === 'full_makeup' && (!val || !HEX_RE.test(val))) {
          cb(new Error('全妆必填主唇色 HEX（#RRGGBB）'));
          return;
        }
        if (val && !HEX_RE.test(val)) {
          cb(new Error('色值格式须为 #RRGGBB'));
          return;
        }
        cb();
      },
      trigger: 'blur'
    }
  ],
  hairColorHex: [
    {
      validator: (_r, val, cb) => {
        if (form.stylingType === 'hair_color' && (!val || !HEX_RE.test(val))) {
          cb(new Error('发色必填 HEX 色值（#RRGGBB）'));
          return;
        }
        cb();
      },
      trigger: 'blur'
    }
  ]
};

function markDirty() {
  dirty.value = true;
}

function selectIntensity(v: StylingIntensity) {
  if (props.readonly) return;
  form.defaultIntensity = v;
  markDirty();
}

function onStylingTypeChange(val: StylingType) {
  if (val === 'makeup') {
    form.subType = 'full_makeup';
    form.refUsage = 'text_only';
  } else if (val === 'accessory') {
    form.subType = 'earring';
    form.refUsage = 'product_ref';
  } else if (val === 'hair') {
    form.subType = 'hair_style';
    form.refUsage = 'text_only';
  } else {
    form.subType = 'hair_color';
    form.refUsage = 'text_only';
  }
  markDirty();
}

function addPaletteSwatch() {
  form.lipPalette.push({ hex: '#B96F70', name: '', disabled: false });
  markDirty();
}

async function loadDictionaryOptions() {
  try {
    const res = await getDictionary('styling', false);
    const dims = res.data?.dimensions || [];
    styleOptions.value = dims.find(d => d.key === 'style')?.terms || [];
    occasionOptions.value = dims.find(d => d.key === 'occasion')?.terms || [];
  } catch {
    // ignore
  }
}

function resetForm() {
  activeTab.value = 'basic';
  dirty.value = false;
  currentVersion.value = 1;
  pendingVersionNo.value = null;
  pendingStatus.value = null;
  optimisticLock.value = undefined;
  assets.value = [];
  versionLogs.value = [];
  localPendingFiles.value.forEach(f => URL.revokeObjectURL(f.previewUrl));
  localPendingFiles.value = [];

  const t = props.defaultType || 'makeup';
  form.externalId = '';
  form.title = '';
  form.titleEn = '';
  form.stylingType = t;
  form.subType = t === 'makeup' ? 'full_makeup' : t === 'accessory' ? 'earring' : t;
  form.styleTags = [];
  form.occasionTags = [];
  form.lipColorHex = '#984C50';
  form.lipColorName = '';
  form.lipPalette = [];
  form.defaultIntensity = 'standard';
  form.hairLength = 'updo';
  form.hairBangs = '';
  form.hairCurl = '';
  form.hairColorHex = '#3B2822';
  form.hairColorName = '';
  form.accMaterial = '';
  form.accColor = '';
  form.mutexGroup = '';
  form.description = '';
  form.sourceType = 'OWN_AUTHORIZED';
  form.allowCommercial = true;
  form.allowPublicPreview = true;
  form.allowModelRef = true;
  form.positivePrompt = '';
  form.negativePrompt = '';
  form.refUsage = t === 'accessory' ? 'product_ref' : 'text_only';
  form.refPriority = 10;
}

async function loadDetail(id: string) {
  loading.value = true;
  try {
    const res = await getMaterialDetail(id);
    const d = res.data;
    const sum = d.summary;
    const ext = d.stylingExt;
    currentVersion.value = sum.version || 1;
    pendingVersionNo.value = ext?.pendingVersionNo ?? null;
    pendingStatus.value = ext?.pendingStatus ?? null;
    optimisticLock.value = ext?.optimisticLock;
    assets.value = d.currentAssets || [];
    versionLogs.value = d.versionLogs || [];

    form.externalId = sum.externalId || '';
    form.title = sum.title || '';
    form.titleEn = sum.titleEn || '';
    form.description = sum.description || '';
    form.sourceType = sum.sourceType || 'OWN_AUTHORIZED';
    const tags = d.tags || [];
    form.styleTags = tags.filter(t => t.dimensionKey === 'style').map(t => t.code);
    form.occasionTags = tags.filter(t => t.dimensionKey === 'occasion').map(t => t.code);

    if (ext) {
      form.stylingType = ext.stylingType || 'makeup';
      form.subType = ext.subType || 'full_makeup';
      form.lipColorHex = ext.lipColorHex || '#984C50';
      form.lipColorName = ext.lipColorName || '';
      form.lipPalette = ext.lipPalette ? ext.lipPalette.map(x => ({ ...x })) : [];
      form.defaultIntensity = ext.defaultIntensity || 'standard';
      form.hairLength = ext.hairDetail?.length || 'updo';
      form.hairBangs = ext.hairDetail?.bangs || '';
      form.hairCurl = ext.hairDetail?.curl || '';
      form.hairColorHex = ext.hairColorHex || '#3B2822';
      form.hairColorName = ext.hairColorName || '';
      form.accMaterial = ext.accessoryDetail?.material || '';
      form.accColor = ext.accessoryDetail?.color || '';
      form.mutexGroup = ext.mutexGroup || '';
      form.positivePrompt = ext.positivePrompt || '';
      form.negativePrompt = ext.negativePrompt || '';
      form.refUsage = ext.refUsage || 'text_only';
      form.refPriority = ext.refPriority ?? 10;
      form.allowPublicPreview = ext.allowPublicPreview ?? true;
      form.allowModelRef = ext.allowModelRef ?? true;
      form.allowCommercial = ext.allowCommercial ?? false;
    }
    dirty.value = false;
  } finally {
    loading.value = false;
  }
}

function triggerUpload(mediaType: string, primary: boolean) {
  uploadMediaType.value = mediaType;
  uploadIsPrimary.value = primary;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
    fileInputRef.value.click();
  }
}

async function onFilePicked(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    ElMessage.error('仅支持 JPG / PNG / WebP 图片');
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    ElMessage.error('图片不能超过 15MB');
    return;
  }
  if (!props.materialId) {
    // 新建素材尚未落库时先暂存本地预览，保存时自动逐个上传
    localPendingFiles.value = localPendingFiles.value.filter(
      f => !(f.mediaType === uploadMediaType.value && f.primary === uploadIsPrimary.value)
    );
    localPendingFiles.value.push({
      file,
      mediaType: uploadMediaType.value,
      primary: uploadIsPrimary.value,
      previewUrl: URL.createObjectURL(file)
    });
    markDirty();
    return;
  }
  uploading.value = true;
  try {
    const existing = assets.value.find(a => a.mediaType === uploadMediaType.value);
    const res = await uploadMaterialAsset(props.materialId, file, {
      mediaType: uploadMediaType.value,
      replaceAssetId: existing?.assetId,
      primary: uploadIsPrimary.value
    });
    assets.value = res.data?.detail?.currentAssets || assets.value;
    ElMessage.success('图片已上传并更新');
    emit('saved');
  } catch (err: any) {
    ElMessage.error(err?.message || '上传失败，请重试');
  } finally {
    uploading.value = false;
  }
}

async function save(submitReview: boolean) {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) {
    activeTab.value = 'basic';
    return;
  }
  saving.value = true;
  try {
    const payload = {
      libraryKind: 'styling',
      externalId: form.externalId || undefined,
      title: form.title,
      titleEn: form.titleEn || undefined,
      description: form.description || undefined,
      prompt: form.positivePrompt || undefined,
      sourceType: form.sourceType,
      tags: [...form.styleTags, ...form.occasionTags],
      stylingExt: {
        stylingType: form.stylingType,
        subType: form.subType,
        mutexGroup: form.mutexGroup || undefined,
        lipColorHex: form.stylingType === 'makeup' ? form.lipColorHex : undefined,
        lipColorName: form.stylingType === 'makeup' ? form.lipColorName || form.title : undefined,
        lipPalette: form.stylingType === 'makeup' ? form.lipPalette.filter(s => s.hex) : undefined,
        defaultIntensity: form.defaultIntensity,
        hairDetail:
          form.stylingType === 'hair'
            ? { length: form.hairLength, bangs: form.hairBangs, curl: form.hairCurl }
            : undefined,
        hairColorHex: form.stylingType === 'hair_color' ? form.hairColorHex : undefined,
        hairColorName: form.stylingType === 'hair_color' ? form.hairColorName || form.title : undefined,
        accessoryDetail:
          form.stylingType === 'accessory'
            ? { material: form.accMaterial, color: form.accColor, pairUnit: form.subType === 'earring' ? 'pair' : 'single' }
            : undefined,
        positivePrompt: form.positivePrompt || undefined,
        negativePrompt: form.negativePrompt || undefined,
        refUsage: form.refUsage,
        refPriority: form.refPriority,
        allowPublicPreview: form.allowPublicPreview,
        allowModelRef: form.allowModelRef,
        allowCommercial: form.allowCommercial,
        optimisticLock: optimisticLock.value,
        submitReview
      }
    };

    if (props.materialId) {
      await updateMaterial(props.materialId, payload);
      ElMessage.success(submitReview ? '已保存并提交审核' : '草稿已保存');
    } else {
      const created = await createMaterial(payload);
      const newId = created.data?.summary?.materialId;
      if (newId && localPendingFiles.value.length > 0) {
        for (const item of localPendingFiles.value) {
          await uploadMaterialAsset(newId, item.file, {
            mediaType: item.mediaType,
            primary: item.primary
          });
        }
      }
      ElMessage.success(submitReview ? '素材已创建并提交审核' : '素材草稿已创建');
    }
    dirty.value = false;
    emit('saved');
    emit('update:modelValue', false);
  } catch (err: any) {
    ElMessage.error(err?.message || '保存失败，请检查表单');
  } finally {
    saving.value = false;
  }
}

async function requestClose() {
  if (dirty.value && !props.readonly) {
    try {
      await ElMessageBox.confirm('当前有未保存的修改，确认放弃并关闭吗？', '放弃修改', {
        type: 'warning',
        confirmButtonText: '放弃并关闭',
        cancelButtonText: '继续编辑'
      });
    } catch {
      return;
    }
  }
  emit('update:modelValue', false);
}

function handleBeforeClose(done: () => void) {
  void requestClose().then(() => {
    if (!props.modelValue) done();
  });
}

watch(
  () => [props.modelValue, props.materialId],
  async ([open, id]) => {
    if (!open) return;
    resetForm();
    await loadDictionaryOptions();
    if (id) {
      await loadDetail(String(id));
    }
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.drawer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.drawer-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.drawer-title {
  font-size: 18px;
  font-weight: 700;
  color: #18181b;
}

.drawer-code {
  font-size: 14px;
  color: #71717a;
  font-weight: 500;
}

.drawer-close-btn {
  border: none;
  background: transparent;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #52525b;
  cursor: pointer;

  &:hover {
    background: #f4f4f5;
  }
}

.drawer-body {
  padding: 0 4px 12px;
}

.sub-tabs {
  display: flex;
  gap: 24px;
  border-bottom: 1px solid #e6e8ec;
  margin-bottom: 18px;
}

.sub-tab {
  border: none;
  background: transparent;
  padding: 8px 2px 10px;
  font-size: 14px;
  font-weight: 500;
  color: #71717a;
  cursor: pointer;
  position: relative;

  &.active {
    color: #18181b;
    font-weight: 700;

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 2px;
      background: #de4934;
    }
  }
}

.basic-grid {
  display: grid;
  grid-template-columns: 42% 1fr;
  gap: 24px;
  align-items: start;
}

.media-label {
  font-size: 14px;
  font-weight: 600;
  color: #18181b;
  margin-bottom: 10px;
}

.hero-box {
  position: relative;
  aspect-ratio: 1 / 1.05;
  border-radius: 8px;
  overflow: hidden;
  background: #f2efea;
  border: 1px solid #e6e8ec;
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.hero-empty {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #8c8c94;
  font-size: 12px;
  padding: 16px;
  text-align: center;
}

.replace-img-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #e4e4e7;
  background: rgba(255, 255, 255, 0.94);
  color: #18181b;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    border-color: #de4934;
    color: #de4934;
  }
}

.detail-section {
  margin-top: 18px;
}

.detail-tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.detail-tile {
  cursor: pointer;
  text-align: center;
}

.tile-frame {
  aspect-ratio: 1 / 0.95;
  border-radius: 8px;
  overflow: hidden;
  background: #f4f4f5;
  border: 1px dashed #d4d4d8;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    border-color: #de4934;
  }
}

.tile-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tile-empty {
  color: #a1a1aa;
}

.tile-label {
  margin-top: 6px;
  font-size: 12px;
  color: #52525b;
}

.paired-select {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
}

.color-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.segment-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  width: 100%;
  border: 1px solid #e4e4e7;
  border-radius: 6px;
  overflow: hidden;
}

.segment-btn {
  border: none;
  background: #fff;
  padding: 7px 0;
  font-size: 13px;
  color: #3f3f46;
  cursor: pointer;
  border-right: 1px solid #e4e4e7;

  &:last-child {
    border-right: none;
  }

  &.active {
    background: #fff5f3;
    color: #de4934;
    font-weight: 600;
    box-shadow: inset 0 0 0 1px #de4934;
  }
}

.perm-switches {
  display: flex;
  gap: 18px;
}

.gen-row {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 16px;
}

.palette-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.palette-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

.ootd-primary-btn {
  --el-button-bg-color: #de4934;
  --el-button-border-color: #de4934;
  --el-button-hover-bg-color: #c93d29;
  --el-button-hover-border-color: #c93d29;
}

@media (max-width: 900px) {
  .basic-grid {
    grid-template-columns: 1fr;
  }
}
</style>
