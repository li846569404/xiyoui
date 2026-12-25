<template>
  <div class="publish-page">
    <div class="publish-head">
      <div class="head-title">预览与发布</div>
      <div class="head-actions">
        <el-button @click="$emit('back-edit')">← 返回编辑</el-button>
        <el-button v-if="canSubmitAndNotApproved" :loading="busy" @click="saveAndSubmitReview">
          保存并提交审核
        </el-button>
        <el-button
          v-if="canPublishPerm"
          type="primary"
          class="ootd-primary-btn"
          :disabled="!canExecutePublish"
          :loading="busy"
          @click="executePublish"
        >
          {{ form.publishMode === 'SCHEDULED' ? '确认定时发布' : '确认发布' }}
        </el-button>
      </div>
    </div>

    <div class="publish-columns">
      <!-- 左侧：发布设置 + 发布检查（对齐原型 06-后台预览与发布） -->
      <section class="settings-card">
        <div class="section-title">发布设置</div>

        <el-form :model="form" label-position="left" label-width="96px" class="publish-form">
          <el-form-item label="造型名称" required>
            <el-input v-model.trim="form.title" maxlength="60" placeholder="例如：冬日红茶" />
          </el-form-item>

          <el-form-item label="英文副标题" required>
            <el-input v-model.trim="form.titleEn" maxlength="100" placeholder="例如：WINTER ROSE" />
          </el-form-item>

          <el-form-item label="画报封面" required>
            <div class="upload-inline">
              <img v-if="coverUrl" :src="coverUrl" class="cover-preview-thumb" alt="封面" />
              <div v-else class="cover-preview-thumb empty">未上传</div>
              <el-button size="small" plain :loading="uploading === 'cover'" @click="coverInputRef?.click()">
                {{ form.coverOssId ? '更换封面' : '上传封面' }}
              </el-button>
              <input ref="coverInputRef" type="file" accept="image/jpeg,image/png,image/webp" style="display: none" @change="e => uploadImage(e, 'cover')" />
            </div>
          </el-form-item>

          <el-form-item label="展示位置" required>
            <el-checkbox-group v-model="form.placements" class="ootd-checks">
              <el-checkbox label="inspiration">造型灵感</el-checkbox>
              <el-checkbox label="home_recommend">首页推荐</el-checkbox>
              <el-checkbox label="home_banner">首页轮播</el-checkbox>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item v-if="form.placements.includes('home_banner')" label="轮播横版图">
            <div class="upload-inline">
              <img v-if="bannerUrl" :src="bannerUrl" class="banner-preview-thumb" alt="横幅" />
              <div v-else class="banner-preview-thumb empty">选填（默认复用封面）</div>
              <el-button size="small" plain :loading="uploading === 'banner'" @click="bannerInputRef?.click()">
                上传横幅
              </el-button>
              <input ref="bannerInputRef" type="file" accept="image/jpeg,image/png,image/webp" style="display: none" @change="e => uploadImage(e, 'banner')" />
            </div>
          </el-form-item>

          <el-form-item label="用户操作" required>
            <el-checkbox-group v-model="form.actions" class="ootd-checks">
              <el-checkbox label="beautyOnly" :disabled="!hasBeautyItem">
                只用妆发
                <span v-if="!hasBeautyItem" class="disabled-hint">（需先选妆发）</span>
              </el-checkbox>
              <el-checkbox label="fullLook" :disabled="!hasGarmentItem">
                一键试同款
                <span v-if="!hasGarmentItem" class="disabled-hint">（需先选服装）</span>
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item label="发布时间" required>
            <div class="time-row">
              <el-radio-group v-model="form.publishMode" class="ootd-radios">
                <el-radio label="IMMEDIATE">立即发布</el-radio>
                <el-radio label="SCHEDULED">定时发布</el-radio>
              </el-radio-group>
              <el-date-picker
                v-if="form.publishMode === 'SCHEDULED'"
                v-model="form.scheduledPublishTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="选择北京时间（Asia/Shanghai）"
                class="mt-2"
                style="width: 260px"
              />
            </div>
          </el-form-item>
        </el-form>

        <div class="section-divider" />

        <div class="section-title">发布检查</div>
        <div class="check-list">
          <div v-for="chk in liveChecks" :key="chk.key" class="check-item" :class="chk.passed ? 'ok' : chk.level">
            <el-icon class="check-icon">
              <CircleCheckFilled v-if="chk.passed" />
              <WarningFilled v-else />
            </el-icon>
            <div class="check-copy">
              <div class="check-label">{{ chk.label }}</div>
              <div v-if="!chk.passed" class="check-msg">{{ chk.message }}</div>
            </div>
            <el-button
              v-if="!chk.passed && chk.fixTarget === 'editor'"
              link
              type="primary"
              size="small"
              @click="$emit('back-edit')"
            >
              去编排修复
            </el-button>
          </div>
        </div>
      </section>

      <!-- 右侧：客户端实时排版预览（绝不使用原型截图，实时渲染 A4 造型灵感） -->
      <section class="preview-card">
        <div class="section-title">客户端预览</div>
        <div class="phone-stage">
          <div class="phone-frame">
            <div class="phone-topbar">
              <span class="phone-icon">←</span>
              <span class="phone-title">造型灵感</span>
              <span class="phone-icon">↗</span>
            </div>

            <div class="phone-poster">
              <img v-if="coverUrl" :src="coverUrl" class="poster-img" alt="方案封面预览" />
              <div v-else class="poster-placeholder">请上传造型画报封面</div>
              <div class="poster-grad-top" />
              <div class="poster-grad-bottom" />
              <div class="poster-brand">
                <div class="brand-ootd">OOTD</div>
                <div class="brand-look">{{ plan.planCode || 'LOOK 01' }}</div>
              </div>
              <div class="poster-caption">
                <div>
                  <div class="cap-cn">{{ form.title || '未命名造型' }}</div>
                  <div class="cap-en">{{ (form.titleEn || 'STYLING LOOK').toUpperCase() }}</div>
                </div>
                <span class="poster-heart">♡</span>
              </div>
            </div>

            <div class="phone-items-panel">
              <div class="items-head">
                <span class="items-title">本套造型</span>
                <span class="items-count">全部 {{ previewItems.length }} 项 ›</span>
              </div>
              <div class="items-strip">
                <div v-for="(it, idx) in previewItems" :key="idx" class="strip-thumb" :title="it.title">
                  <img v-if="it.imageUrl" :src="it.imageUrl" :alt="it.title" />
                  <span v-else>{{ it.title.slice(0, 2) }}</span>
                </div>
              </div>
              <div class="phone-cta-row">
                <button
                  v-if="form.actions.includes('beautyOnly')"
                  type="button"
                  class="cta-outline"
                  @click="previewClickHint('只用妆发')"
                >
                  只用妆发
                </button>
                <button
                  v-if="form.actions.includes('fullLook')"
                  type="button"
                  class="cta-solid"
                  @click="previewClickHint('一键试同款')"
                >
                  一键试同款
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { CircleCheckFilled, WarningFilled } from '@element-plus/icons-vue';
import auth from '@/plugins/auth';
import {
  publishStylingPlan,
  submitStylingPlanReview,
  updateStylingPlan,
  uploadStylingPlanImage
} from '@/api/xiye/platform/styling';
import type {
  StylingPlanAction,
  StylingPlanVo,
  StylingPlacement
} from '@/api/xiye/platform/styling/types';

const props = defineProps<{
  plan: StylingPlanVo;
}>();

const emit = defineEmits<{
  (e: 'back-edit'): void;
  (e: 'updated', plan: StylingPlanVo): void;
  (e: 'published', plan: StylingPlanVo): void;
}>();

const canPublishPerm = computed(() => auth.hasPermi('xiye:stylingPlan:publish'));
const busy = ref(false);
const uploading = ref<'cover' | 'banner' | null>(null);
const coverInputRef = ref<HTMLInputElement | null>(null);
const bannerInputRef = ref<HTMLInputElement | null>(null);

const coverUrl = ref('');
const bannerUrl = ref('');

const form = reactive({
  title: '',
  titleEn: '',
  coverOssId: null as string | null,
  bannerOssId: null as string | null,
  placements: ['inspiration', 'home_recommend'] as StylingPlacement[],
  actions: ['beautyOnly', 'fullLook'] as StylingPlanAction[],
  publishMode: 'IMMEDIATE' as 'IMMEDIATE' | 'SCHEDULED',
  scheduledPublishTime: '' as string | null
});

const previewItems = computed(() => props.plan.items || []);
const hasGarmentItem = computed(() => previewItems.value.some(i => i.itemRole === 'garment'));
const hasBeautyItem = computed(() => previewItems.value.some(i => i.itemRole === 'styling'));

const liveChecks = computed(() => {
  const itemsOk = previewItems.value.length > 0 && previewItems.value.every(i => i.available !== false);
  const coverOk = !!form.coverOssId;
  const actionsOk =
    form.actions.length > 0 &&
    (!form.actions.includes('fullLook') || hasGarmentItem.value) &&
    (!form.actions.includes('beautyOnly') || hasBeautyItem.value);
  const placementsOk = form.placements.length > 0;
  const auditOk = props.plan.auditStatus === 'APPROVED';

  return [
    {
      key: 'items',
      label: itemsOk ? `${previewItems.value.length} 项素材均已上架` : '素材状态检查未通过',
      passed: itemsOk,
      level: 'error' as const,
      message: previewItems.value.length === 0 ? '请先在编排页添加素材' : '存在已下架或版本过期素材',
      fixTarget: 'editor'
    },
    {
      key: 'cover',
      label: '封面及授权已确认',
      passed: coverOk,
      level: 'error' as const,
      message: '请上传方案画报封面图'
    },
    {
      key: 'config',
      label: '展示位置与用户操作有效',
      passed: actionsOk && placementsOk,
      level: 'error' as const,
      message: !placementsOk ? '至少勾选一个展示位置' : '至少勾选一项有效用户操作'
    },
    {
      key: 'audit',
      label: '内容审核已通过',
      passed: auditOk,
      level: 'warning' as const,
      message: props.plan.auditStatus === 'PENDING_REVIEW' ? '方案正在审核中心等待审核' : '请先点击「保存并提交审核」，审核通过后即可发布'
    }
  ];
});

const canSubmitAndNotApproved = computed(() => props.plan.auditStatus !== 'APPROVED');
const canExecutePublish = computed(() => liveChecks.value.every(c => c.passed));

function hydrate(plan: StylingPlanVo) {
  form.title = plan.title || '';
  form.titleEn = plan.titleEn || '';
  form.coverOssId = plan.coverOssId || null;
  form.bannerOssId = plan.bannerOssId || null;
  coverUrl.value = plan.coverUrl || '';
  bannerUrl.value = plan.bannerUrl || '';
  form.placements = plan.placements?.length ? [...plan.placements] : ['inspiration'];
  form.actions = plan.actions?.length ? [...plan.actions] : [];
  if (!hasGarmentItem.value) form.actions = form.actions.filter(a => a !== 'fullLook');
  if (!hasBeautyItem.value) form.actions = form.actions.filter(a => a !== 'beautyOnly');
  form.publishMode = plan.publishMode || 'IMMEDIATE';
  form.scheduledPublishTime = plan.scheduledPublishTime || null;
}

async function uploadImage(e: Event, kind: 'cover' | 'banner') {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  uploading.value = kind;
  try {
    const res = await uploadStylingPlanImage(file);
    if (kind === 'cover') {
      form.coverOssId = res.data.ossId;
      coverUrl.value = res.data.previewUrl;
    } else {
      form.bannerOssId = res.data.ossId;
      bannerUrl.value = res.data.previewUrl;
    }
    ElMessage.success(kind === 'cover' ? '封面上传成功' : '横幅上传成功');
  } catch (err: any) {
    ElMessage.error(err?.message || '上传失败');
  } finally {
    uploading.value = null;
  }
}

async function saveSettingsFirst() {
  const res = await updateStylingPlan(props.plan.planId, {
    title: form.title.trim(),
    titleEn: form.titleEn.trim(),
    coverOssId: form.coverOssId,
    bannerOssId: form.bannerOssId,
    placements: form.placements,
    actions: form.actions,
    publishMode: form.publishMode,
    scheduledPublishTime: form.publishMode === 'SCHEDULED' ? form.scheduledPublishTime : null,
    optimisticLock: props.plan.optimisticLock
  });
  emit('updated', res.data);
  return res.data;
}

async function saveAndSubmitReview() {
  if (!form.title.trim()) {
    ElMessage.warning('请填写造型名称');
    return;
  }
  busy.value = true;
  try {
    await saveSettingsFirst();
    const res = await submitStylingPlanReview(props.plan.planId);
    ElMessage.success('已保存并提交审核中心审核');
    emit('updated', res.data);
  } catch (err: any) {
    ElMessage.error(err?.message || '提交审核失败');
  } finally {
    busy.value = false;
  }
}

async function executePublish() {
  if (form.publishMode === 'SCHEDULED' && !form.scheduledPublishTime) {
    ElMessage.warning('请选择定时发布时间');
    return;
  }
  busy.value = true;
  try {
    const res = await publishStylingPlan(props.plan.planId, {
      title: form.title.trim(),
      titleEn: form.titleEn.trim(),
      coverOssId: form.coverOssId,
      bannerOssId: form.bannerOssId,
      placements: form.placements,
      actions: form.actions,
      publishMode: form.publishMode,
      scheduledPublishTime: form.publishMode === 'SCHEDULED' ? form.scheduledPublishTime : null,
      optimisticLock: props.plan.optimisticLock
    });
    ElMessage.success(form.publishMode === 'SCHEDULED' ? '定时发布排期已生效' : '造型方案已发布上线');
    emit('published', res.data);
  } catch (err: any) {
    ElMessage.error(err?.message || '发布失败');
  } finally {
    busy.value = false;
  }
}

function previewClickHint(actionName: string) {
  ElMessage.info(`预览交互演示：「${actionName}」不会触发真实用户生图或扣费`);
}

watch(
  () => props.plan,
  val => hydrate(val),
  { immediate: true }
);
</script>

<style scoped lang="scss">
.publish-page {
  padding: 16px 20px 24px;
  background: #f6f7f9;
  min-height: calc(100vh - 112px);
}

.publish-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.head-title {
  font-size: 20px;
  font-weight: 700;
  color: #18181b;
}

.head-actions {
  display: flex;
  gap: 10px;
}

.ootd-primary-btn {
  --el-button-bg-color: #de4934;
  --el-button-border-color: #de4934;
  --el-button-hover-bg-color: #c93d29;
  --el-button-hover-border-color: #c93d29;
}

.publish-columns {
  display: grid;
  grid-template-columns: 56% 1fr;
  gap: 16px;
  align-items: start;
}

.settings-card,
.preview-card {
  background: #fff;
  border: 1px solid #e6e8ec;
  border-radius: 8px;
  padding: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #18181b;
  margin-bottom: 16px;
}

.section-divider {
  height: 1px;
  background: #eceef2;
  margin: 20px 0;
}

.upload-inline {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cover-preview-thumb {
  width: 56px;
  height: 74px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid #e4e4e7;

  &.empty {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: #a1a1aa;
    background: #fafafa;
  }
}

.banner-preview-thumb {
  width: 120px;
  height: 36px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid #e4e4e7;

  &.empty {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: #a1a1aa;
    background: #fafafa;
  }
}

.ootd-checks,
.ootd-radios {
  --el-color-primary: #de4934;
}

.disabled-hint {
  font-size: 11px;
  color: #a1a1aa;
}

.time-row {
  display: flex;
  flex-direction: column;
}

.check-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.check-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;

  &.ok .check-icon {
    color: #22c55e;
  }

  &.warning .check-icon {
    color: #f59e0b;
  }

  &.error .check-icon {
    color: #ef4444;
  }
}

.check-icon {
  font-size: 18px;
  margin-top: 2px;
  flex-shrink: 0;
}

.check-copy {
  flex: 1;
}

.check-label {
  color: #18181b;
  font-weight: 500;
}

.check-msg {
  font-size: 12px;
  color: #71717a;
  margin-top: 2px;
}

/* 右侧实时客户端预览（A4 高保真暗色画报） */
.phone-stage {
  display: flex;
  justify-content: center;
  padding: 6px 0;
}

.phone-frame {
  width: 312px;
  background: #101012;
  color: #f6f2eb;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
  border: 1px solid #26262a;
}

.phone-topbar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
  background: #101012;
}

.phone-icon {
  font-size: 15px;
  color: #e4e0d8;
}

.phone-title {
  font-family: 'Songti SC', 'STSong', Georgia, serif;
  font-size: 16px;
  letter-spacing: 0.8px;
  color: #f6f2eb;
}

.phone-poster {
  position: relative;
  height: 368px;
  background: #222226;
  overflow: hidden;
}

.poster-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.poster-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #71717a;
  font-size: 13px;
}

.poster-grad-top {
  position: absolute;
  inset: 0 0 auto 0;
  height: 90px;
  background: linear-gradient(180deg, rgba(16, 16, 18, 0.52), transparent);
}

.poster-grad-bottom {
  position: absolute;
  inset: auto 0 0 0;
  height: 120px;
  background: linear-gradient(0deg, rgba(16, 16, 18, 0.88), transparent);
}

.poster-brand {
  position: absolute;
  top: 12px;
  left: 14px;
}

.brand-ootd {
  font-family: Georgia, 'Times New Roman', serif;
  font-style: italic;
  font-size: 36px;
  line-height: 1;
  color: #f6f2eb;
  letter-spacing: 1px;
}

.brand-look {
  margin-top: 4px;
  font-size: 10px;
  letter-spacing: 2.5px;
  color: rgba(246, 242, 235, 0.85);
}

.poster-caption {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 14px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.cap-cn {
  font-family: 'Songti SC', 'STSong', Georgia, serif;
  font-size: 26px;
  font-weight: 500;
  color: #f6f2eb;
  line-height: 1.2;
}

.cap-en {
  margin-top: 3px;
  font-size: 10px;
  letter-spacing: 2.4px;
  color: rgba(246, 242, 235, 0.8);
}

.poster-heart {
  font-size: 18px;
  color: #f6f2eb;
}

.phone-items-panel {
  padding: 12px 12px 14px;
  background: #101012;
}

.items-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.items-title {
  font-family: 'Songti SC', 'STSong', Georgia, serif;
  font-size: 15px;
  color: #f6f2eb;
}

.items-count {
  font-size: 11px;
  color: #a1a1aa;
}

.items-strip {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.strip-thumb {
  width: 44px;
  height: 54px;
  border-radius: 6px;
  overflow: hidden;
  background: #e5e0d8;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #52525b;
  font-size: 10px;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.phone-cta-row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.cta-outline {
  flex: 0.9;
  height: 36px;
  border-radius: 999px;
  border: 1px solid rgba(246, 242, 235, 0.45);
  background: transparent;
  color: #f6f2eb;
  font-size: 13px;
  cursor: pointer;
}

.cta-solid {
  flex: 1.5;
  height: 36px;
  border-radius: 999px;
  border: none;
  background: #f6f2eb;
  color: #101012;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

@media (max-width: 1024px) {
  .publish-columns {
    grid-template-columns: 1fr;
  }
}
</style>
