<template>
  <div class="body-editor-page">
    <header class="editor-header">
      <div class="editor-title">
        <el-button icon="ArrowLeft" text aria-label="返回" @click="goBack" />
        <h1>{{ form.templateId ? '编辑身材模板' : '新增身材模板' }}</h1>
        <span v-if="form.code" class="code">{{ form.code }}</span>
        <el-tag :type="form.status === 'PUBLISHED' ? 'success' : 'info'">{{ statusText }}</el-tag>
      </div>
      <div class="editor-actions">
        <el-button @click="goBack">取消</el-button>
        <el-button v-if="canEdit" :loading="saving" @click="save(false)">保存草稿</el-button>
        <el-button v-if="canEdit" type="primary" :loading="saving" @click="save(true)">{{ canPublish ? '保存并上架' : '保存并送审' }}</el-button>
      </div>
    </header>
    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" class="editor-error">
      <el-button v-if="form.templateId" size="small" @click="load(form.templateId)">刷新最新版本</el-button>
    </el-alert>
    <div v-loading="loading" class="editor-workspace">
      <section class="visual-column">
        <div class="panel standard-views">
          <div class="panel-heading"><h2>标准三视图</h2><el-button icon="ZoomIn" @click="previewVisible = true">预览</el-button></div>
          <div class="three-views">
            <div v-for="view in views" :key="view.key" class="view-slot">
              <div class="view-image">
                <el-image v-if="form.views[view.key]?.url" :src="form.views[view.key]?.url" fit="contain" :preview-src-list="[form.views[view.key]?.url || '']" preview-teleported />
                <div v-else class="view-placeholder"><el-icon><User /></el-icon><span>{{ view.label }}待上传</span></div>
              </div>
              <div class="view-label">{{ view.label }}</div>
              <div class="view-tools">
                <el-upload :show-file-list="false" :auto-upload="false" accept=".jpg,.jpeg,.png" :on-change="file => chooseView(view.key, file)">
                  <el-button size="small" :disabled="!form.templateId || !canUpload" :loading="uploading === view.key">{{ form.views[view.key] ? '更换' : '上传' }}</el-button>
                </el-upload>
                <el-button v-if="form.views[view.key] && canUpload" size="small" text type="danger" @click="removeView(view.key)">移除</el-button>
              </div>
            </div>
          </div>
          <p class="view-tip">建议使用同一人物、服装与拍摄距离，保持头脚完整、尺度一致。</p>
        </div>
        <div class="panel client-preview">
          <h2>客户端展示</h2>
          <div class="client-card">
            <div class="client-images"><img v-for="view in ['front', 'side'] as const" :key="view" v-show="form.views[view]?.thumbUrl || form.views[view]?.url" :src="form.views[view]?.thumbUrl || form.views[view]?.url" alt="客户端模板预览" /></div>
            <div><strong>{{ form.name || '模板名称' }}</strong><span>{{ genderText }} · {{ bodyTypeText }}</span></div>
            <el-button text @click="previewVisible = true">查看预览 ↗</el-button>
          </div>
        </div>
      </section>

      <section class="panel config-column">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基础信息" name="basic">
            <el-form label-position="left" label-width="86px" class="config-form">
              <el-form-item label="模板编号" required><el-input v-model="form.code" placeholder="如 F-008" maxlength="32" /></el-form-item>
              <el-form-item label="模板名称" required><el-input v-model="form.name" maxlength="60" /></el-form-item>
              <el-form-item label="性别" required><el-radio-group v-model="form.gender"><el-radio value="FEMALE">女</el-radio><el-radio value="MALE">男</el-radio></el-radio-group></el-form-item>
              <el-form-item label="整体体型" required><el-select v-model="form.bodyType"><el-option v-for="item in bodyTypes" :key="item.value" :label="item.label" :value="item.value" /></el-select></el-form-item>
              <el-form-item label="体型特征"><el-select v-model="form.features" multiple filterable allow-create default-first-option placeholder="输入后回车"><el-option v-for="item in ['腰腹丰满', '臀腿丰满', '肩背宽厚', '上臂丰满', '大腿丰满', '分布均匀']" :key="item" :label="item" :value="item" /></el-select></el-form-item>
              <el-form-item label="多选标签"><el-select v-model="form.tags" multiple filterable allow-create default-first-option placeholder="如 日常、通勤"><el-option v-for="item in ['日常', '通勤', '休闲', '大码', '基础款']" :key="item" :label="item" :value="item" /></el-select></el-form-item>
              <div class="form-section">推荐条件</div>
              <el-form-item label="参考身高"><div class="range"><el-input-number v-model="form.heightMin" :min="50" :max="280" :precision="1" :controls="false" /><span>至</span><el-input-number v-model="form.heightMax" :min="50" :max="280" :precision="1" :controls="false" /><span>cm</span></div></el-form-item>
              <el-form-item label="参考体重"><div class="range"><el-input-number v-model="form.weightMin" :min="10" :max="500" :precision="1" :controls="false" /><span>至</span><el-input-number v-model="form.weightMax" :min="10" :max="500" :precision="1" :controls="false" /><span>kg</span></div></el-form-item>
              <div class="form-section">局部特征</div>
              <el-form-item v-for="part in parts" :key="part.key" :label="part.label"><el-select v-model="form.defaults[part.key]"><el-option v-for="option in part.options" :key="option.value" :label="option.label" :value="option.value" /></el-select></el-form-item>
              <el-form-item v-for="view in views" :key="view.key" :label="`${view.label}短句`"><el-input v-model="form.viewNotes[view.key]" maxlength="120" /></el-form-item>
              <el-form-item label="展示顺序"><el-input-number v-model="form.sortOrder" :min="0" :max="9999" /></el-form-item>
              <el-form-item label="允许推荐"><el-switch v-model="form.recommendAllowed" /></el-form-item>
              <el-form-item label="素材来源"><el-input v-model="form.sourceName" maxlength="120" /></el-form-item>
              <el-form-item label="授权名称"><el-input v-model="form.licenseName" maxlength="120" /></el-form-item>
              <el-form-item label="授权范围"><el-input v-model="form.licenseScope" type="textarea" :rows="2" maxlength="500" /></el-form-item>
              <el-form-item label="授权到期"><el-date-picker v-model="form.licenseValidTo" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" placeholder="长期有效可留空" /></el-form-item>
              <el-form-item label="允许模型读图"><el-switch v-model="form.inferenceAllowed" /><span class="inline-tip">关闭时仅使用结构化特征，不发送模板照片</span></el-form-item>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="生成提示词" name="prompt">
            <el-form label-position="top" class="prompt-form">
              <el-form-item v-for="view in views" :key="view.key" :label="`${view.label}轮廓与体量分布`" required><el-input v-model="form[promptFields[view.key]]" type="textarea" :rows="4" maxlength="12000" show-word-limit /></el-form-item>
              <el-form-item label="保持特征" required><el-input v-model="form.promptKeep" type="textarea" :rows="3" maxlength="6000" /></el-form-item>
              <el-form-item label="避免项" required><el-input v-model="form.promptAvoid" type="textarea" :rows="3" maxlength="6000" /></el-form-item>
              <div class="prompt-preview"><div><strong>虚拟示例预览</strong><el-button size="small" :disabled="!form.templateId" :loading="previewing" @click="generatePreview">按局部值生成预览</el-button></div><pre>{{ promptPreview || '预览只组合结构化提示词，不读取真人档案，也不触发生图。' }}</pre></div>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="穿搭建议" name="advice">
            <el-form label-position="top" class="prompt-form">
              <el-form-item label="适合的版型" required><el-input v-model="form.adviceFit" type="textarea" :rows="4" maxlength="4000" /></el-form-item>
              <el-form-item label="剪裁建议" required><el-input v-model="form.adviceCut" type="textarea" :rows="4" maxlength="4000" /></el-form-item>
              <el-form-item label="裤型建议" required><el-input v-model="form.advicePants" type="textarea" :rows="4" maxlength="4000" /></el-form-item>
              <el-form-item label="可选偏好"><el-input v-model="form.advicePreference" type="textarea" :rows="3" maxlength="4000" /></el-form-item>
              <el-form-item label="简短原因" required><el-input v-model="form.adviceReason" type="textarea" :rows="3" maxlength="4000" /></el-form-item>
              <el-alert title="建议用于辅助选择，不强制改变用户偏好，不输出贬损评价或精确尺码承诺。" type="info" :closable="false" show-icon />
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </section>
    </div>

    <el-dialog v-model="previewVisible" title="标准三视图预览" width="850px">
      <div class="dialog-views"><div v-for="view in views" :key="view.key"><img v-if="form.views[view.key]?.url" :src="form.views[view.key]?.url" :alt="view.label" /><span v-else>暂无{{ view.label }}</span><strong>{{ view.label }}</strong></div></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox, type UploadFile } from 'element-plus';
import auth from '@/plugins/auth';
import { bodyTemplateAction, createBodyTemplate, getBodyTemplate, previewBodyTemplate, removeBodyTemplateView, updateBodyTemplate, uploadBodyTemplateView, type BodyTemplate, type BodyView } from '@/api/xiye/platform/material/bodyTemplates';

const props = defineProps<{ templateId?: string }>();
const emit = defineEmits<{ back: []; saved: [template: BodyTemplate] }>();
const views = [{ key: 'front', label: '正面' }, { key: 'side', label: '侧面' }, { key: 'back', label: '背面' }] as const;
const promptFields = { front: 'promptFront', side: 'promptSide', back: 'promptBack' } as const;
const parts = [
  { key: 'shoulder', label: '肩部', options: [{ value: 'narrow', label: '偏窄' }, { value: 'medium', label: '适中' }, { value: 'broad', label: '偏宽' }] },
  { key: 'abdomen', label: '腰腹', options: [{ value: 'flat', label: '平坦' }, { value: 'curved', label: '微凸' }, { value: 'full', label: '丰满' }] },
  { key: 'hips', label: '臀部', options: [{ value: 'flat', label: '偏平' }, { value: 'medium', label: '适中' }, { value: 'full', label: '丰满' }] },
  { key: 'thighs', label: '大腿', options: [{ value: 'slim', label: '偏细' }, { value: 'medium', label: '适中' }, { value: 'full', label: '丰满' }] }
] as const;
const bodyTypes = [{ value: 'SLIM', label: '纤细' }, { value: 'LEAN', label: '偏瘦' }, { value: 'BALANCED', label: '匀称' }, { value: 'ATHLETIC', label: '运动型' }, { value: 'FULL', label: '丰满' }, { value: 'PLUS', label: '大码' }];
const canEdit = computed(() => auth.hasPermi('xiye:bodyTemplate:edit'));
const canUpload = computed(() => auth.hasPermi('xiye:bodyTemplate:upload'));
const canPublish = computed(() => auth.hasPermi('xiye:bodyTemplate:publish'));
const form = reactive<BodyTemplate>(blank());
const loading = ref(false);
const saving = ref(false);
const uploading = ref('');
const previewing = ref(false);
const previewVisible = ref(false);
const activeTab = ref('basic');
const error = ref('');
const promptPreview = ref('');
const dirty = ref(false);
let ready = false;

function blank(): BodyTemplate {
  return { templateId: '', code: '', name: '', status: 'DRAFT', gender: 'FEMALE', bodyType: 'BALANCED', features: [], tags: [], defaults: { shoulder: 'medium', abdomen: 'curved', hips: 'medium', thighs: 'medium' }, viewNotes: { front: '', side: '', back: '' }, views: {}, sortOrder: 0, recommendAllowed: true, inferenceAllowed: false };
}
const statusText = computed(() => ({ DRAFT: '草稿', PENDING_REVIEW: '待审核', PUBLISHED: '已上架', REJECTED: '已驳回', OFFLINE: '已下架', ARCHIVED: '已归档' }[form.status]));
const genderText = computed(() => form.gender === 'MALE' ? '男' : form.gender === 'FEMALE' ? '女' : '未指定');
const bodyTypeText = computed(() => bodyTypes.find(item => item.value === form.bodyType)?.label || '匀称');

watch(form, () => { if (ready) dirty.value = true; }, { deep: true });
onMounted(() => { if (props.templateId) load(props.templateId); else { ready = true; dirty.value = false; } window.addEventListener('beforeunload', beforeUnload); });
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload));
function beforeUnload(event: BeforeUnloadEvent) { if (dirty.value) event.preventDefault(); }
async function load(id: string) {
  loading.value = true; error.value = '';
  try { const res = await getBodyTemplate(id); ready = false; Object.assign(form, blank(), res.data); dirty.value = false; }
  catch (e: any) { error.value = e?.message || '模板读取失败'; }
  finally { loading.value = false; }
}
function payload() { const { templateId, status, draftVersion, publishedVersion, versionNo, views, recommended, recommendReason, ...data } = form; return data; }
async function save(publish: boolean) {
  if (!form.code.trim()) { ElMessage.warning('请填写唯一模板编号'); activeTab.value = 'basic'; return; }
  saving.value = true; error.value = '';
  try {
    let res = form.templateId ? await updateBodyTemplate(form.templateId, payload()) : await createBodyTemplate(payload());
    if (publish) res = await bodyTemplateAction(res.data.templateId, canPublish.value ? 'publish' : 'submit');
    ready = false; Object.assign(form, res.data); dirty.value = false;
    ElMessage.success(publish ? (canPublish.value ? '已保存并上架' : '已保存并送审') : '草稿已保存');
    emit('saved', res.data);
  } catch (e: any) { error.value = e?.message || '保存失败，输入内容已保留'; }
  finally { saving.value = false; }
}
async function goBack() {
  if (dirty.value) await ElMessageBox.confirm('还有未保存修改，确认离开？', '离开编辑', { type: 'warning' });
  emit('back');
}
async function chooseView(view: BodyView, upload: UploadFile) {
  if (!upload.raw || !form.templateId) return;
  uploading.value = view; error.value = '';
  try { const res = await uploadBodyTemplateView(form.templateId, view, upload.raw); ready = false; Object.assign(form, res.data); dirty.value = false; ElMessage.success('视图已上传'); emit('saved', res.data); }
  catch (e: any) { error.value = e?.message || '上传失败，请重试'; }
  finally { uploading.value = ''; }
}
async function removeView(view: BodyView) {
  await ElMessageBox.confirm('移除当前草稿视角？历史版本图片会保留。', '移除图片', { type: 'warning' });
  const res = await removeBodyTemplateView(form.templateId, view); ready = false; Object.assign(form, res.data); dirty.value = false;
}
async function generatePreview() {
  previewing.value = true;
  try { const res = await previewBodyTemplate(form.templateId, form.defaults); promptPreview.value = res.data.prompt; }
  catch (e: any) { ElMessage.error(e?.message || '预览失败'); }
  finally { previewing.value = false; }
}
</script>

<style scoped lang="scss">
.body-editor-page { min-height: calc(100vh - 106px); padding: 0 20px 24px; background: #f5f6f8; color: #242424; }
.editor-header { min-height: 70px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.editor-title, .editor-actions { display: flex; align-items: center; gap: 10px; }.editor-title h1 { margin: 0; font-size: 21px; }.code { padding: 3px 8px; border-radius: 4px; background: #e8eaed; color: #666; }
.editor-workspace { display: grid; grid-template-columns: minmax(0, 54fr) minmax(430px, 46fr); gap: 14px; align-items: start; }
.visual-column { display: flex; flex-direction: column; gap: 14px; min-width: 0; }.panel { border: 1px solid #e3e4e6; border-radius: 7px; background: #fff; }
.standard-views { padding: 14px; }.panel-heading { display: flex; justify-content: space-between; align-items: center; }.panel h2 { margin: 0 0 12px; font-size: 16px; }
.three-views { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; background: #eeeae6; }.view-image { height: 440px; }.view-image .el-image { width: 100%; height: 100%; }.view-placeholder { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: #aaa; }.view-placeholder .el-icon { font-size: 44px; }
.view-slot { min-width: 0; text-align: center; }.view-label { padding: 8px; background: #fff; }.view-tools { display: flex; align-items: center; justify-content: center; gap: 4px; padding: 0 0 8px; background: #fff; }.view-tip { margin: 8px 0 0; color: #888; font-size: 12px; text-align: center; }
.client-preview { padding: 14px; }.client-card { display: flex; align-items: center; gap: 12px; padding: 10px; border: 1px solid #e7e7e7; border-radius: 6px; }.client-images { display: flex; width: 112px; height: 74px; background: #eeeae6; }.client-images img { width: 50%; height: 100%; object-fit: contain; }.client-card > div:nth-child(2) { display: flex; flex: 1; flex-direction: column; gap: 6px; }.client-card span { color: #888; font-size: 12px; }
.config-column { min-height: 680px; padding: 0 18px 20px; }.config-form :deep(.el-form-item) { margin-bottom: 14px; }.config-form :deep(.el-select), .config-form :deep(.el-input-number) { width: 100%; }.range { display: flex; align-items: center; gap: 8px; width: 100%; }.range .el-input-number { flex: 1; }.range span { color: #777; font-size: 13px; }.form-section { margin: 18px 0 14px; padding-top: 14px; border-top: 1px solid #eee; font-weight: 600; }.inline-tip { margin-left: 8px; color: #999; font-size: 12px; }
.prompt-form { padding-top: 8px; }.prompt-preview { padding: 12px; border-radius: 6px; background: #f6f6f4; }.prompt-preview > div { display: flex; align-items: center; justify-content: space-between; }.prompt-preview pre { max-height: 240px; overflow: auto; white-space: pre-wrap; color: #555; font: 12px/1.7 inherit; }.dialog-views { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }.dialog-views > div { height: 500px; display: flex; flex-direction: column; align-items: center; background: #f0ece8; }.dialog-views img { width: 100%; height: calc(100% - 36px); object-fit: contain; }.dialog-views strong { line-height: 36px; }.editor-error { margin-bottom: 12px; }
@media (max-width: 1100px) { .editor-workspace { grid-template-columns: 1fr; }.view-image { height: 380px; }.editor-header { align-items: flex-start; padding: 12px 0; }.editor-title, .editor-actions { flex-wrap: wrap; } }
</style>
