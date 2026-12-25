<template>
  <div class="platform-page home-banner-page">
    <PlatformPageHeader
      title="首页轮播"
      description="配置个人端首页轮播图、跳转目标、展示排期与排序；仅启用且在生效时间内的有效横幅会向用户展示"
    >
      <template #actions>
        <el-button
          v-hasPermi="['xiye:homeBanner:add']"
          type="primary"
          icon="Plus"
          @click="openAddDrawer"
        >
          新增轮播
        </el-button>
        <el-button icon="Iphone" @click="openPhonePreview('active')">手机预览</el-button>
        <el-button icon="Refresh" :loading="loading" @click="loadList">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card" aria-label="首页轮播筛选">
      <el-input
        v-model="query.bannerName"
        clearable
        prefix-icon="Search"
        placeholder="搜索轮播名称"
        style="width: 220px"
        @keyup.enter="handleSearch"
      />
      <el-select
        v-model="query.status"
        clearable
        placeholder="启用状态"
        style="width: 130px"
        @change="handleSearch"
      >
        <el-option label="已启用" value="0" />
        <el-option label="已停用" value="1" />
      </el-select>
      <el-select
        v-model="query.displayStatus"
        clearable
        placeholder="展示状态"
        style="width: 140px"
        @change="handleSearch"
      >
        <el-option label="展示中" value="active" />
        <el-option label="待展示" value="pending" />
        <el-option label="已结束" value="ended" />
        <el-option label="已停用" value="disabled" />
      </el-select>
      <div class="actions">
        <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </section>

    <section class="table-card">
      <div v-if="loadError" class="error-state" role="alert">
        <span>{{ loadError }}</span>
        <el-button size="small" @click="loadList">重试</el-button>
      </div>

      <el-table v-loading="loading" :data="rows" class="clean-table" row-key="bannerId">
        <el-table-column label="Banner 缩略图" width="164">
          <template #default="{ row }">
            <div class="banner-thumb-wrap" @click="openImageZoom(row.imageUrl)">
              <img
                v-if="row.imageUrl"
                :src="row.imageUrl"
                :alt="row.imageDescription || row.bannerName"
                class="banner-thumb-img"
              />
              <div v-else class="banner-thumb-empty">图片失效</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="轮播名称" prop="bannerName" min-width="140">
          <template #default="{ row }">
            <div class="name-cell">
              <strong>{{ row.bannerName }}</strong>
              <span v-if="row.remark" class="row-remark">{{ row.remark }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="点击跳转目标" min-width="150">
          <template #default="{ row }">
            <div class="jump-cell">
              <el-tag size="small" effect="plain" type="info">{{ jumpTypeLabel(row.jumpType) }}</el-tag>
              <span v-if="row.targetName" class="jump-target-name">{{ row.targetName }}</span>
              <el-tag v-if="row.targetValid === false" size="small" type="danger" effect="light">
                目标已失效
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="排序" width="104" align="center">
          <template #default="{ row }">
            <el-input-number
              :model-value="row.sortOrder"
              size="small"
              :min="0"
              :max="99999"
              controls-position="right"
              style="width: 78px"
              :disabled="Boolean(busySortIds[row.bannerId]) || !canEdit"
              @change="(val: number | undefined) => handleSortChange(row as HomeBannerVO, val)"
            />
          </template>
        </el-table-column>

        <el-table-column label="展示排期" width="168">
          <template #default="{ row }">
            <div class="schedule-cell">
              <span class="time-text">起：{{ row.startTime || '立即生效' }}</span>
              <span class="time-text">止：{{ row.endTime || '长期有效' }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="展示状态" width="88" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="displayStatusTagType(row.displayStatus)">
              {{ displayStatusLabel(row.displayStatus) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="启用" width="76" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === '0'"
              :loading="Boolean(busyStatusIds[row.bannerId])"
              :disabled="!canEdit"
              @change="(val: string | number | boolean) => handleToggleStatus(row as HomeBannerVO, Boolean(val))"
            />
          </template>
        </el-table-column>

        <el-table-column label="更新时间" width="144">
          <template #default="{ row }">
            <span class="time-text">{{ row.updateTime || row.createTime || '-' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="136" align="right" fixed="right">
          <template #default="{ row }">
            <el-button
              v-hasPermi="['xiye:homeBanner:edit']"
              link
              type="primary"
              @click="openEditDrawer(row as HomeBannerVO)"
            >
              编辑
            </el-button>
            <el-button link type="info" @click="openImageZoom(row.imageUrl)">预览</el-button>
            <el-button
              v-hasPermi="['xiye:homeBanner:remove']"
              link
              type="danger"
              @click="handleDelete(row as HomeBannerVO)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-pagination">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          background
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </section>

    <!-- 新增 / 编辑统一右侧抽屉 -->
    <el-drawer
      v-model="drawerOpen"
      :title="form.bannerId ? '编辑首页轮播' : '新增首页轮播'"
      size="540px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="104px" class="banner-form">
        <el-form-item label="Banner 名称" prop="bannerName">
          <el-input
            v-model.trim="form.bannerName"
            maxlength="64"
            show-word-limit
            placeholder="仅用于后台管理识别，例如：冬日叠穿灵感"
          />
        </el-form-item>

        <el-form-item label="Banner 图片" prop="imageOssId">
          <div class="upload-field">
            <div v-if="previewImageUrl" class="banner-stage-preview">
              <img :src="previewImageUrl" alt="轮播预览" class="banner-stage-img" />
              <div class="banner-stage-dots" aria-hidden="true">
                <span class="dot active"></span>
                <span class="dot"></span>
                <span class="dot"></span>
              </div>
              <div class="banner-stage-actions">
                <el-button size="small" @click="openImageZoom(previewImageUrl)">查看大图</el-button>
                <el-button size="small" @click="triggerUpload">替换图片</el-button>
                <el-button size="small" type="danger" plain @click="clearImage">移除</el-button>
              </div>
            </div>

            <div v-else class="upload-dropzone" @click="triggerUpload">
              <el-icon class="upload-icon"><Plus /></el-icon>
              <div class="upload-title">{{ uploading ? '正在上传...' : '点击上传横幅图片' }}</div>
              <div class="upload-sub">支持 JPG / PNG / WebP，建议尺寸 1500 × 400 px（3.75:1），最大 5MB</div>
            </div>

            <input
              ref="fileInputRef"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style="display: none"
              @change="onFileSelected"
            />

            <div v-if="imageMetaText" class="upload-meta">{{ imageMetaText }}</div>
            <el-alert
              v-if="ratioWarning"
              :title="ratioWarning"
              type="warning"
              :closable="false"
              show-icon
              class="ratio-alert"
            />
          </div>
        </el-form-item>

        <el-form-item label="图片描述" prop="imageDescription">
          <el-input
            v-model.trim="form.imageDescription"
            maxlength="120"
            placeholder="选填，无障碍读屏描述（留空默认取 Banner 名称）"
          />
        </el-form-item>

        <el-form-item label="点击跳转类型" prop="jumpType">
          <el-select v-model="form.jumpType" style="width: 100%" @change="onJumpTypeChange">
            <el-option
              v-for="opt in JUMP_TYPE_OPTIONS"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="form.jumpType === 'city_post'"
          label="指定穿搭"
          prop="targetId"
        >
          <el-select
            v-model="form.targetId"
            filterable
            remote
            clearable
            reserve-keyword
            style="width: 100%"
            placeholder="按穿搭标题或商家名搜索公开穿搭"
            :remote-method="handleSearchTarget"
            :loading="targetLoading"
          >
            <el-option
              v-for="opt in targetOptions"
              :key="opt.targetId"
              :label="opt.title"
              :value="opt.targetId"
            >
              <div class="target-option-row">
                <img v-if="opt.coverUrl" :src="opt.coverUrl" class="target-option-thumb" alt="" />
                <div class="target-option-copy">
                  <div class="target-option-title">{{ opt.title }}</div>
                  <div v-if="opt.subtitle" class="target-option-sub">{{ opt.subtitle }}</div>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="form.jumpType === 'public_store'"
          label="指定店铺"
          prop="targetId"
        >
          <el-select
            v-model="form.targetId"
            filterable
            remote
            clearable
            reserve-keyword
            style="width: 100%"
            placeholder="按门店名称或地址搜索公开商家店铺"
            :remote-method="handleSearchTarget"
            :loading="targetLoading"
          >
            <el-option
              v-for="opt in targetOptions"
              :key="opt.targetId"
              :label="opt.title"
              :value="opt.targetId"
            >
              <div class="target-option-row">
                <div class="target-option-copy">
                  <div class="target-option-title">{{ opt.title }}</div>
                  <div v-if="opt.subtitle" class="target-option-sub">{{ opt.subtitle }}</div>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="form.jumpType === 'styling_plan'"
          label="指定造型方案"
          prop="targetId"
        >
          <el-select
            v-model="form.targetId"
            filterable
            remote
            clearable
            reserve-keyword
            style="width: 100%"
            placeholder="按造型名称或编号搜索已发布造型方案"
            :remote-method="handleSearchTarget"
            :loading="targetLoading"
          >
            <el-option
              v-for="opt in targetOptions"
              :key="opt.targetId"
              :label="opt.title"
              :value="opt.targetId"
            >
              <div class="target-option-row">
                <img v-if="opt.coverUrl" :src="opt.coverUrl" class="target-option-thumb" alt="" />
                <div class="target-option-copy">
                  <div class="target-option-title">{{ opt.title }}</div>
                  <div v-if="opt.subtitle" class="target-option-sub">{{ opt.subtitle }}</div>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="99999" controls-position="right" />
          <span class="field-hint">数字越小越靠前，同值按 ID 稳定排序</span>
        </el-form-item>

        <el-form-item label="开始展示时间" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="留空表示启用后立即生效（北京时间）"
            clearable
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束展示时间" prop="endTime">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="留空表示长期有效（北京时间）"
            clearable
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="启用状态" prop="status">
          <el-switch
            v-model="form.status"
            active-value="0"
            inactive-value="1"
            active-text="启用"
            inactive-text="停用"
          />
          <span class="field-hint">新增默认停用，确认无误后再开启上线</span>
        </el-form-item>

        <el-form-item label="后台备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="2"
            maxlength="255"
            placeholder="选填，仅后台内部记录，不会展示给客户端"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="drawer-footer">
          <el-button
            :disabled="!previewImageUrl"
            icon="Iphone"
            @click="openPhonePreview('draft')"
          >
            手机预览当前图片
          </el-button>
          <div class="drawer-footer-right">
            <el-button @click="drawerOpen = false">取消</el-button>
            <el-button type="primary" :loading="submitting" @click="submitForm">保存</el-button>
          </div>
        </div>
      </template>
    </el-drawer>

    <!-- 轻量级手机预览弹窗 -->
    <el-dialog
      v-model="phonePreviewOpen"
      :title="phonePreviewMode === 'draft' ? '手机预览 · 当前编辑横幅' : '手机预览 · 当前生效轮播'"
      width="450px"
      destroy-on-close
    >
      <div class="phone-preview-shell">
        <div class="phone-frame">
          <div class="phone-brand">
            <span class="phone-logo">OOTD<em>*</em></span>
            <span class="phone-date">今日穿搭</span>
          </div>
          <div class="phone-hero-placeholder">
            <span>今日穿搭主视觉</span>
          </div>
          <div class="phone-btn-row">
            <span class="phone-btn-light">换一套</span>
            <span class="phone-btn-dark">一键试穿</span>
          </div>

          <div v-if="phonePreviewLoading" class="phone-banner-empty">正在加载当前生效轮播...</div>
          <div v-else-if="!phonePreviewItems.length" class="phone-banner-empty">
            当前暂无生效中的轮播图（客户端首页将自动隐藏该区域，不留空白）
          </div>
          <div v-else class="phone-banner-box">
            <el-carousel
              v-if="phonePreviewItems.length > 1"
              height="96px"
              :interval="5000"
              arrow="hover"
              indicator-position="none"
              @change="(idx: number) => (phoneSlideIndex = idx)"
            >
              <el-carousel-item v-for="item in phonePreviewItems" :key="item.bannerId">
                <img :src="item.imageUrl" :alt="item.imageDescription || ''" class="phone-banner-img" />
              </el-carousel-item>
            </el-carousel>
            <img
              v-else
              :src="phonePreviewItems[0].imageUrl"
              :alt="phonePreviewItems[0].imageDescription || ''"
              class="phone-banner-img"
            />
            <div v-if="phonePreviewItems.length > 1" class="phone-banner-dots">
              <span
                v-for="(item, idx) in phonePreviewItems"
                :key="item.bannerId"
                class="phone-dot"
                :class="{ active: idx === phoneSlideIndex }"
              ></span>
            </div>
          </div>

          <div class="phone-section-head">最近添加</div>
          <div class="phone-recent-row">
            <span class="phone-recent-slot">+</span>
            <span class="phone-recent-slot"></span>
            <span class="phone-recent-slot"></span>
            <span class="phone-recent-slot"></span>
          </div>
        </div>

        <div v-if="phonePreviewMode === 'active' && phonePreviewItems.length" class="phone-order-summary">
          <div class="summary-title">当前客户端生效顺序（共 {{ phonePreviewItems.length }} 张）</div>
          <ol class="summary-list">
            <li v-for="item in phonePreviewItems" :key="item.bannerId">
              <span>{{ item.imageDescription || item.bannerId }}</span>
              <el-tag size="small" effect="plain" type="info">{{ jumpTypeLabel(item.jumpType) }}</el-tag>
            </li>
          </ol>
        </div>
      </div>
    </el-dialog>

    <!-- 图片放大预览 -->
    <el-dialog v-model="zoomOpen" title="Banner 图片预览" width="760px" destroy-on-close>
      <div class="zoom-stage">
        <img v-if="zoomUrl" :src="zoomUrl" alt="Banner 大图" class="zoom-img" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import auth from '@/plugins/auth';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import {
  addHomeBanner,
  deleteHomeBanners,
  listHomeBanners,
  previewActiveHomeBanners,
  searchBannerTargets,
  updateHomeBanner,
  updateHomeBannerSort,
  updateHomeBannerStatus,
  uploadHomeBannerImage
} from '@/api/xiye/platform/banner';
import type {
  BannerDisplayStatus,
  BannerJumpType,
  BannerTargetOption,
  HomeBannerForm,
  HomeBannerPublicItem,
  HomeBannerQuery,
  HomeBannerVO
} from '@/api/xiye/platform/banner/types';

const JUMP_TYPE_OPTIONS: Array<{ value: BannerJumpType; label: string }> = [
  { value: 'none', label: '不跳转' },
  { value: 'wardrobe', label: '我的衣橱' },
  { value: 'outfit', label: '搭配间' },
  { value: 'city', label: '同城穿搭' },
  { value: 'square', label: '穿搭广场' },
  { value: 'city_post', label: '指定穿搭详情' },
  { value: 'public_store', label: '指定商家店铺' },
  { value: 'styling_plan', label: '指定造型方案' }
];

const canEdit = computed(() => auth.hasPermi('xiye:homeBanner:edit'));

const loading = ref(false);
const loadError = ref('');
const rows = ref<HomeBannerVO[]>([]);
const total = ref(0);
const query = reactive<HomeBannerQuery>({
  pageNum: 1,
  pageSize: 20,
  bannerName: '',
  status: '',
  displayStatus: ''
});

const busyStatusIds = reactive<Record<string, boolean>>({});
const busySortIds = reactive<Record<string, boolean>>({});

const drawerOpen = ref(false);
const submitting = ref(false);
const uploading = ref(false);
const formRef = ref<FormInstance>();
const fileInputRef = ref<HTMLInputElement | null>(null);
const previewImageUrl = ref('');
const imageMetaText = ref('');
const ratioWarning = ref('');

const targetLoading = ref(false);
const targetOptions = ref<BannerTargetOption[]>([]);

const form = reactive<HomeBannerForm>({
  bannerId: undefined,
  bannerName: '',
  imageOssId: '',
  imageDescription: '',
  jumpType: 'none',
  targetId: null,
  sortOrder: 0,
  startTime: null,
  endTime: null,
  status: '1',
  remark: ''
});

const rules: FormRules<HomeBannerForm> = {
  bannerName: [{ required: true, message: '请输入轮播名称', trigger: 'blur' }],
  imageOssId: [{ required: true, message: '请上传轮播图片', trigger: 'change' }],
  targetId: [
    {
      validator: (_rule, value, callback) => {
        if ((form.jumpType === 'city_post' || form.jumpType === 'public_store' || form.jumpType === 'styling_plan') && !value) {
          callback(
            new Error(
              form.jumpType === 'city_post'
                ? '请选择公开穿搭'
                : form.jumpType === 'public_store'
                  ? '请选择公开商家店铺'
                  : '请选择已发布造型方案'
            )
          );
          return;
        }
        callback();
      },
      trigger: 'change'
    }
  ],
  endTime: [
    {
      validator: (_rule, value, callback) => {
        if (form.startTime && value && form.startTime >= value) {
          callback(new Error('结束展示时间必须晚于开始展示时间'));
          return;
        }
        callback();
      },
      trigger: 'change'
    }
  ]
};

const phonePreviewOpen = ref(false);
const phonePreviewMode = ref<'active' | 'draft'>('active');
const phonePreviewLoading = ref(false);
const phonePreviewItems = ref<HomeBannerPublicItem[]>([]);
const phoneSlideIndex = ref(0);

const zoomOpen = ref(false);
const zoomUrl = ref('');

function jumpTypeLabel(type: BannerJumpType | string) {
  return JUMP_TYPE_OPTIONS.find(o => o.value === type)?.label || '不跳转';
}

function displayStatusLabel(status: BannerDisplayStatus | string) {
  switch (status) {
    case 'active':
      return '展示中';
    case 'pending':
      return '待展示';
    case 'ended':
      return '已结束';
    default:
      return '已停用';
  }
}

function displayStatusTagType(status: BannerDisplayStatus | string): 'success' | 'warning' | 'info' | 'danger' {
  switch (status) {
    case 'active':
      return 'success';
    case 'pending':
      return 'warning';
    case 'ended':
      return 'info';
    default:
      return 'info';
  }
}

async function loadList() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listHomeBanners({
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      bannerName: query.bannerName?.trim() || undefined,
      status: query.status || undefined,
      displayStatus: query.displayStatus || undefined
    });
    const data = res.data || { rows: [], total: 0 };
    rows.value = data.rows || [];
    total.value = Number(data.total || 0);
  } catch (err: any) {
    loadError.value = err?.message || '首页轮播列表加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.pageNum = 1;
  void loadList();
}

function resetQuery() {
  query.bannerName = '';
  query.status = '';
  query.displayStatus = '';
  query.pageNum = 1;
  void loadList();
}

function resetForm() {
  form.bannerId = undefined;
  form.bannerName = '';
  form.imageOssId = '';
  form.imageDescription = '';
  form.jumpType = 'none';
  form.targetId = null;
  form.sortOrder = 0;
  form.startTime = null;
  form.endTime = null;
  form.status = '1';
  form.remark = '';
  previewImageUrl.value = '';
  imageMetaText.value = '';
  ratioWarning.value = '';
  targetOptions.value = [];
}

function openAddDrawer() {
  resetForm();
  drawerOpen.value = true;
}

async function openEditDrawer(row: HomeBannerVO) {
  resetForm();
  form.bannerId = row.bannerId;
  form.bannerName = row.bannerName;
  form.imageOssId = row.imageOssId;
  form.imageDescription = row.imageDescription || '';
  form.jumpType = row.jumpType || 'none';
  form.targetId = row.targetId || null;
  form.sortOrder = Number(row.sortOrder ?? 0);
  form.startTime = row.startTime || null;
  form.endTime = row.endTime || null;
  form.status = row.status || '1';
  form.remark = row.remark || '';
  previewImageUrl.value = row.imageUrl || '';
  drawerOpen.value = true;

  if (form.jumpType === 'city_post' || form.jumpType === 'public_store') {
    await handleSearchTarget('');
    if (form.targetId && !targetOptions.value.some(opt => opt.targetId === form.targetId)) {
      targetOptions.value.unshift({
        targetId: form.targetId,
        title: row.targetName || `目标 #${form.targetId}`,
        subtitle: row.targetValid === false ? '当前已下架或停用' : undefined
      });
    }
  }
}

function triggerUpload() {
  if (uploading.value) return;
  fileInputRef.value?.click();
}

function clearImage() {
  form.imageOssId = '';
  previewImageUrl.value = '';
  imageMetaText.value = '';
  ratioWarning.value = '';
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const extOk = /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!allowedTypes.includes(file.type) && !extOk) {
    ElMessage.error('仅支持 JPG、PNG、WebP 格式的图片');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB');
    return;
  }

  uploading.value = true;
  ratioWarning.value = '';
  try {
    const res = await uploadHomeBannerImage(file);
    const data = res.data;
    if (!data?.ossId) {
      throw new Error('图片上传响应异常');
    }
    form.imageOssId = String(data.ossId);
    previewImageUrl.value = data.previewUrl;
    if (data.width && data.height) {
      const ratio = data.width / data.height;
      imageMetaText.value = `已上传尺寸：${data.width} × ${data.height} px（宽高比 ${ratio.toFixed(2)}:1）`;
      if (ratio < 3.0 || ratio > 4.6) {
        ratioWarning.value = `当前图片比例为 ${ratio.toFixed(2)}:1，与客户端 3.75:1（推荐 1500×400）偏差较大，居中裁切可能截断边缘内容`;
      }
    } else {
      imageMetaText.value = '图片已上传';
    }
    formRef.value?.validateField('imageOssId').catch(() => undefined);
    ElMessage.success('轮播图片上传成功');
  } catch (err: any) {
    ElMessage.error(err?.message || '图片上传失败');
  } finally {
    uploading.value = false;
  }
}

function onJumpTypeChange() {
  form.targetId = null;
  targetOptions.value = [];
  if (form.jumpType === 'city_post' || form.jumpType === 'public_store' || form.jumpType === 'styling_plan') {
    void handleSearchTarget('');
  }
}

async function handleSearchTarget(keyword: string) {
  if (form.jumpType !== 'city_post' && form.jumpType !== 'public_store' && form.jumpType !== 'styling_plan') {
    targetOptions.value = [];
    return;
  }
  targetLoading.value = true;
  try {
    const res = await searchBannerTargets(form.jumpType, keyword);
    targetOptions.value = res.data || [];
  } catch {
    targetOptions.value = [];
  } finally {
    targetLoading.value = false;
  }
}

async function submitForm() {
  if (!formRef.value || submitting.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload: HomeBannerForm = {
      bannerId: form.bannerId,
      bannerName: form.bannerName.trim(),
      imageOssId: form.imageOssId,
      imageDescription: form.imageDescription?.trim() || undefined,
      jumpType: form.jumpType,
      targetId:
        form.jumpType === 'city_post' || form.jumpType === 'public_store' || form.jumpType === 'styling_plan'
          ? form.targetId
          : null,
      sortOrder: Number(form.sortOrder ?? 0),
      startTime: form.startTime || null,
      endTime: form.endTime || null,
      status: form.status,
      remark: form.remark?.trim() || undefined
    };
    if (form.bannerId) {
      await updateHomeBanner(payload);
      ElMessage.success('首页轮播已更新');
    } else {
      await addHomeBanner(payload);
      ElMessage.success('首页轮播已新增');
    }
    drawerOpen.value = false;
    await loadList();
  } catch (err: any) {
    ElMessage.error(err?.message || '保存失败，请检查表单内容');
  } finally {
    submitting.value = false;
  }
}

async function handleToggleStatus(row: HomeBannerVO, enable: boolean) {
  if (busyStatusIds[row.bannerId]) return;
  busyStatusIds[row.bannerId] = true;
  try {
    const res = await updateHomeBannerStatus(row.bannerId, enable ? '0' : '1');
    if (res.data) {
      Object.assign(row, res.data);
    }
    ElMessage.success(enable ? '已启用该轮播' : '已停用该轮播');
  } catch (err: any) {
    ElMessage.error(err?.message || '状态更新失败');
  } finally {
    busyStatusIds[row.bannerId] = false;
  }
}

async function handleSortChange(row: HomeBannerVO, val: number | undefined) {
  if (val == null || Number.isNaN(val) || val === row.sortOrder) return;
  if (busySortIds[row.bannerId]) return;
  busySortIds[row.bannerId] = true;
  try {
    await updateHomeBannerSort(row.bannerId, val);
    ElMessage.success('排序已更新');
    await loadList();
  } catch (err: any) {
    ElMessage.error(err?.message || '排序更新失败');
  } finally {
    busySortIds[row.bannerId] = false;
  }
}

async function handleDelete(row: HomeBannerVO) {
  try {
    await ElMessageBox.confirm(`确认删除轮播「${row.bannerName}」吗？删除后将立即从客户端下架。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    });
  } catch {
    return;
  }
  try {
    await deleteHomeBanners(row.bannerId);
    ElMessage.success('已删除轮播');
    await loadList();
  } catch (err: any) {
    ElMessage.error(err?.message || '删除失败');
  }
}

async function openPhonePreview(mode: 'active' | 'draft') {
  phonePreviewMode.value = mode;
  phoneSlideIndex.value = 0;
  phonePreviewOpen.value = true;
  if (mode === 'draft') {
    phonePreviewLoading.value = false;
    phonePreviewItems.value = previewImageUrl.value
      ? [
          {
            bannerId: form.bannerId || 'draft',
            imageUrl: previewImageUrl.value,
            jumpType: form.jumpType,
            targetId: form.targetId,
            imageDescription: form.imageDescription || form.bannerName || '当前编辑轮播'
          }
        ]
      : [];
    return;
  }
  phonePreviewLoading.value = true;
  try {
    const res = await previewActiveHomeBanners();
    phonePreviewItems.value = res.data || [];
  } catch {
    phonePreviewItems.value = [];
  } finally {
    phonePreviewLoading.value = false;
  }
}

function openImageZoom(url?: string) {
  if (!url) return;
  zoomUrl.value = url;
  zoomOpen.value = true;
}

onMounted(() => {
  void loadList();
});
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.banner-thumb-wrap {
  width: 142px;
  height: 38px;
  border-radius: 6px;
  overflow: hidden;
  background: #f4f2ef;
  cursor: pointer;
  border: 1px solid #ebe8e3;
}

.schedule-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.35;
}

.banner-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.banner-thumb-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9b958e;
  font-size: 12px;
}

.name-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;

  strong {
    color: #1f2329;
    font-weight: 600;
  }
}

.row-remark {
  color: #86909c;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 200px;
}

.jump-cell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.jump-target-name {
  color: #303133;
  font-size: 13px;
}

.time-text {
  color: #606266;
  font-size: 13px;
}

.table-pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 14px;
}

.upload-field {
  width: 100%;
}

.upload-dropzone {
  width: 100%;
  aspect-ratio: 3.75 / 1;
  min-height: 108px;
  border: 1px dashed #d5d0c8;
  border-radius: 10px;
  background: #faf9f7;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  padding: 12px;
  text-align: center;
  transition: border-color 0.2s;

  &:hover {
    border-color: #da482c;
  }
}

.upload-icon {
  font-size: 22px;
  color: #606266;
}

.upload-title {
  font-size: 14px;
  font-weight: 600;
  color: #222;
}

.upload-sub {
  font-size: 12px;
  color: #86909c;
}

.banner-stage-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 3.75 / 1;
  border-radius: 12px;
  overflow: hidden;
  background: #efede9;
  border: 1px solid #e5e2dc;
}

.banner-stage-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.banner-stage-dots {
  position: absolute;
  left: 50%;
  bottom: 8px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 5px;
  pointer-events: none;

  .dot {
    width: 5px;
    height: 5px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.55);

    &.active {
      width: 14px;
      background: #fff;
    }
  }
}

.banner-stage-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 6px;
}

.upload-meta {
  margin-top: 6px;
  font-size: 12px;
  color: #69707a;
}

.ratio-alert {
  margin-top: 8px;
}

.field-hint {
  margin-left: 10px;
  font-size: 12px;
  color: #86909c;
}

.target-option-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
}

.target-option-thumb {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  object-fit: cover;
  flex: none;
}

.target-option-copy {
  min-width: 0;
  line-height: 1.3;
}

.target-option-title {
  font-size: 13px;
  font-weight: 500;
  color: #1f2329;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.target-option-sub {
  font-size: 12px;
  color: #86909c;
}

.drawer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.drawer-footer-right {
  display: flex;
  gap: 8px;
}

.phone-preview-shell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.phone-frame {
  width: 390px;
  max-width: 100%;
  background: #fff;
  border: 1px solid #e5e2dc;
  border-radius: 26px;
  padding: 16px 14px 18px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
}

.phone-brand {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}

.phone-logo {
  font: 900 22px/1 Georgia, 'Times New Roman', serif;
  letter-spacing: -1px;
  color: #1c1b19;

  em {
    font-style: normal;
    color: #da482c;
    margin-left: 2px;
  }
}

.phone-date {
  font-size: 18px;
  font-weight: 700;
  color: #222;
}

.phone-hero-placeholder {
  height: 120px;
  border-radius: 14px;
  background: #ebe7e1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8b847b;
  font-size: 13px;
}

.phone-btn-row {
  display: flex;
  gap: 10px;
  margin: 10px 0 14px;
}

.phone-btn-light {
  width: 40%;
  height: 36px;
  border-radius: 18px;
  border: 1px solid #dcd8d2;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #222;
}

.phone-btn-dark {
  flex: 1;
  height: 36px;
  border-radius: 18px;
  background: #222;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}

.phone-banner-box {
  position: relative;
  width: 100%;
  height: 96px;
  border-radius: 12px;
  overflow: hidden;
  background: #f2f0ec;
  margin-bottom: 16px;
}

.phone-banner-img {
  width: 100%;
  height: 96px;
  object-fit: cover;
  display: block;
}

.phone-banner-dots {
  position: absolute;
  left: 50%;
  bottom: 8px;
  transform: translateX(-50%);
  display: flex;
  gap: 5px;
  z-index: 3;
}

.phone-dot {
  width: 5px;
  height: 5px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.55);

  &.active {
    width: 14px;
    background: #fff;
  }
}

.phone-banner-empty {
  padding: 16px 12px;
  border-radius: 10px;
  background: #faf8f5;
  color: #86909c;
  font-size: 12px;
  text-align: center;
  margin-bottom: 14px;
}

.phone-section-head {
  font-size: 15px;
  font-weight: 700;
  color: #222;
  margin-bottom: 8px;
}

.phone-recent-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.phone-recent-slot {
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  background: #f4f3f0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #777;
  font-size: 18px;
}

.phone-order-summary {
  width: 100%;
  background: #faf9f7;
  border-radius: 8px;
  padding: 10px 12px;
}

.summary-title {
  font-size: 12px;
  font-weight: 600;
  color: #4e5969;
  margin-bottom: 6px;
}

.summary-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: #222;
  }
}

.zoom-stage {
  display: flex;
  justify-content: center;
  background: #f6f5f2;
  padding: 16px;
  border-radius: 10px;
}

.zoom-img {
  max-width: 100%;
  max-height: 60vh;
  border-radius: 10px;
  object-fit: contain;
}
</style>
