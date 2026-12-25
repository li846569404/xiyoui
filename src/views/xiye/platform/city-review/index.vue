<template>
  <div class="platform-page city-review-page">
    <PlatformPageHeader title="同城穿搭审核" description="审核个人与商家提交的同城公开穿搭，支持详情预览、通过、驳回与违规下架">
      <template #actions>
        <el-button icon="Refresh" :loading="loading" @click="getList">刷新列表</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card review-filter" aria-label="同城审核筛选">
      <el-select v-model="query.auditStatus" clearable placeholder="审核状态" style="width: 136px" @change="handleQuery">
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="query.authorType" clearable placeholder="发布主体" style="width: 120px" @change="handleQuery">
        <el-option label="商家穿搭" value="merchant" />
        <el-option label="个人分享" value="personal" />
      </el-select>
      <el-select v-model="query.cityCode" clearable placeholder="城市" style="width: 120px" @change="handleQuery">
        <el-option v-for="city in cityOptions" :key="city.regionId" :label="city.cityName" :value="city.cityCode" />
      </el-select>
      <el-button v-if="cityOptionsError" link type="danger" @click="loadCityOptions">{{ cityOptionsError }}，重试</el-button>
      <el-input
        v-model="query.keyword"
        clearable
        prefix-icon="Search"
        placeholder="搜索标题 / 作者 / 门店"
        style="width: 220px"
        @keyup.enter="handleQuery"
      />
      <div class="filter-actions">
        <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </section>

    <section class="table-card">
      <div v-if="loadError" class="error-state" role="alert">
        <span>{{ loadError }}</span>
        <el-button size="small" @click="getList">重试</el-button>
      </div>

      <el-table v-loading="loading" :data="postList" class="clean-table" row-key="postId">
        <el-table-column label="穿搭内容" min-width="260">
          <template #default="{ row }">
            <div class="post-cell">
              <img v-if="row.coverUrl" class="post-thumb" :src="resolveImg(row.coverUrl)" :alt="row.title" />
              <div v-else class="post-thumb thumb-empty">无图</div>
              <div class="post-info">
                <strong>{{ row.title }}</strong>
                <span>ID: {{ row.postId }} · {{ row.items?.length || 0 }} 件单品</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="发布主体" min-width="150">
          <template #default="{ row }">
            <div class="author-cell">
              <span>{{ row.authorName }}</span>
              <el-tag size="small" :type="row.authorType === 'merchant' ? 'warning' : 'info'" effect="plain">
                {{ row.authorType === 'merchant' ? '商家' : '个人' }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="城市 / 标签" min-width="160">
          <template #default="{ row }">
            <div>{{ row.cityName || row.cityCode }}</div>
            <div class="meta-sub">
              {{ [row.style, row.occasion, row.season].filter(Boolean).join(' · ') || '未填标签' }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="审核状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.auditStatus)" size="small">
              {{ statusLabel(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="原因 / 备注" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ row.auditReason || '-' }}</template>
        </el-table-column>

        <el-table-column label="提交时间" width="152">
          <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
        </el-table-column>

        <el-table-column label="操作" width="220" align="right" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openPreview(row as PlatformCityPostVO)">预览</el-button>
            <el-button
              v-if="row.auditStatus === 'pending'"
              v-hasPermi="['xiye:platformCity:audit']"
              link
              type="success"
              @click="handleApprove(row as PlatformCityPostVO)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.auditStatus === 'pending'"
              v-hasPermi="['xiye:platformCity:audit']"
              link
              type="danger"
              @click="openReasonDialog(row as PlatformCityPostVO, 'reject')"
            >
              驳回
            </el-button>
            <el-button
              v-if="row.auditStatus === 'approved'"
              v-hasPermi="['xiye:platformCity:offline']"
              link
              type="warning"
              @click="openReasonDialog(row as PlatformCityPostVO, 'offline')"
            >
              下架
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <PlatformEmptyState title="暂无同城投稿" description="当前筛选条件下没有待审核或已发布的同城穿搭。" />
        </template>
      </el-table>

      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="getList" />
    </section>

    <!-- 审核详情抽屉 -->
    <el-drawer v-model="drawerVisible" title="同城穿搭审核预览" size="min(620px, 100vw)" append-to-body>
      <div v-loading="detailLoading" class="detail-wrap">
        <template v-if="currentDetail">
          <div class="detail-head">
            <div>
              <h3>{{ currentDetail.title }}</h3>
              <p class="meta-sub">
                {{ currentDetail.authorName }}（{{ currentDetail.authorType === 'merchant' ? '商家' : '个人' }}）·
                {{ currentDetail.cityName || currentDetail.cityCode }}
                <span v-if="currentDetail.publicStoreAddress"> · {{ currentDetail.publicStoreAddress }}</span>
              </p>
            </div>
            <el-tag :type="statusTagType(currentDetail.auditStatus)">{{ statusLabel(currentDetail.auditStatus) }}</el-tag>
          </div>

          <p v-if="currentDetail.description" class="detail-desc">{{ currentDetail.description }}</p>
          <el-alert
            v-if="currentDetail.auditReason"
            :title="`最近审核/下架说明：${currentDetail.auditReason}`"
            type="warning"
            :closable="false"
            class="reason-alert"
          />

          <!-- 多图与单品标注预览 -->
          <div class="photo-grid">
            <div v-for="(photo, idx) in currentDetail.photos" :key="idx" class="preview-photo-card">
              <img :src="resolveImg(photo.url)" :alt="currentDetail.title" />
              <div
                v-for="(pin, pIdx) in photo.pins || []"
                :key="pIdx"
                class="preview-pin"
                :style="{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }"
              >
                <span class="pin-dot"></span>
                <span class="pin-tag">{{ itemNameById(pin.postItemId) }}</span>
              </div>
            </div>
          </div>

          <h4 class="sub-heading">标注单品（{{ currentDetail.items?.length || 0 }} 件）</h4>
          <el-table :data="currentDetail.items || []" size="small" border>
            <el-table-column label="单品" min-width="140" prop="name" />
            <el-table-column label="分类" width="84" prop="category" />
            <el-table-column label="颜色" width="80">
              <template #default="{ row }">{{ row.color || '-' }}</template>
            </el-table-column>
            <el-table-column label="公开价" width="95">
              <template #default="{ row }">{{ row.price ? `¥${row.price}` : '个人分享' }}</template>
            </el-table-column>
            <el-table-column label="状态" width="95">
              <template #default="{ row }">{{ availabilityLabel(row.availability) }}</template>
            </el-table-column>
          </el-table>

          <h4 class="sub-heading">审核操作日志</h4>
          <el-timeline v-if="currentDetail.auditLogs?.length">
            <el-timeline-item
              v-for="log in currentDetail.auditLogs"
              :key="log.id"
              :timestamp="formatDate(log.createTime)"
              placement="top"
            >
              <strong>{{ actionLabel(log.action) }}</strong>
              <span class="meta-sub"> · {{ log.operatorName || log.operatorId }}</span>
              <div v-if="log.reason" class="meta-sub">原因：{{ log.reason }}</div>
            </el-timeline-item>
          </el-timeline>
          <div v-else class="meta-sub">暂无历史审核日志</div>

          <div class="drawer-footer">
            <el-button
              v-if="currentDetail.auditStatus === 'pending'"
              v-hasPermi="['xiye:platformCity:audit']"
              type="success"
              :loading="submitting"
              @click="handleApprove(currentDetail)"
            >
              审核通过
            </el-button>
            <el-button
              v-if="currentDetail.auditStatus === 'pending'"
              v-hasPermi="['xiye:platformCity:audit']"
              type="danger"
              :loading="submitting"
              @click="openReasonDialog(currentDetail, 'reject')"
            >
              驳回投稿
            </el-button>
            <el-button
              v-if="currentDetail.auditStatus === 'approved'"
              v-hasPermi="['xiye:platformCity:offline']"
              type="warning"
              :loading="submitting"
              @click="openReasonDialog(currentDetail, 'offline')"
            >
              平台下架
            </el-button>
          </div>
        </template>
      </div>
    </el-drawer>

    <!-- 驳回 / 下架原因弹窗 -->
    <el-dialog v-model="reasonDialogVisible" :title="reasonMode === 'reject' ? '驳回同城穿搭' : '下架同城穿搭'" width="440px" append-to-body>
      <el-form label-position="top">
        <el-form-item :label="reasonMode === 'reject' ? '驳回原因（必填）' : '下架原因（必填）'" required>
          <el-input
            v-model.trim="actionReason"
            type="textarea"
            :rows="3"
            maxlength="255"
            show-word-limit
            :placeholder="reasonMode === 'reject' ? '请说明图片清晰度、标注或规范问题，方便作者修改重提' : '请说明下架原因'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reasonDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitReasonAction">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="XiyePlatformCityReview" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  approvePlatformCityPost,
  getPlatformCityPost,
  listPlatformCityPosts,
  offlinePlatformCityPost,
  rejectPlatformCityPost
} from '@/api/xiye/platform/city-review';
import type { PlatformCityPostVO, PlatformCityReviewQuery } from '@/api/xiye/platform/city-review/types';
import { listEnabledCityRegions } from '@/api/xiye/platform/city-region';
import type { CityRegionVO } from '@/api/xiye/platform/city-region/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const loading = ref(false);
const detailLoading = ref(false);
const submitting = ref(false);
const loadError = ref('');
const total = ref(0);
const postList = ref<PlatformCityPostVO[]>([]);

const drawerVisible = ref(false);
const currentDetail = ref<PlatformCityPostVO | null>(null);

const reasonDialogVisible = ref(false);
const reasonMode = ref<'reject' | 'offline'>('reject');
const reasonTarget = ref<PlatformCityPostVO | null>(null);
const actionReason = ref('');

const statusOptions = [
  { value: 'pending', label: '待审核' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已驳回' },
  { value: 'offline', label: '已下架' },
  { value: 'withdrawn', label: '已撤回' },
  { value: 'draft', label: '草稿' }
];

const cityOptions = ref<CityRegionVO[]>([]);
const cityOptionsError = ref('');

const query = reactive<PlatformCityReviewQuery>({
  pageNum: 1,
  pageSize: 10,
  auditStatus: '',
  authorType: '',
  cityCode: '',
  keyword: ''
});

const statusLabel = (status?: string) => statusOptions.find((item) => item.value === status)?.label || status || '未知';

const statusTagType = (status?: string): 'success' | 'warning' | 'danger' | 'info' => {
  if (status === 'approved') return 'success';
  if (status === 'pending') return 'warning';
  if (status === 'rejected' || status === 'offline') return 'danger';
  return 'info';
};

const availabilityLabel = (avail?: string) => {
  const map: Record<string, string> = {
    available: '可售',
    sold_out: '已售罄',
    unavailable: '不可购',
    inspiration: '个人分享'
  };
  return map[avail || ''] || avail || '-';
};

const actionLabel = (action?: string) => {
  const map: Record<string, string> = {
    draft: '保存草稿',
    submit: '提交审核',
    resubmit: '重新提交审核',
    edit_requeue: '修改已发布内容重审',
    approve: '平台审核通过',
    reject: '平台驳回',
    offline: '下架',
    withdraw: '作者撤回'
  };
  return map[action || ''] || action || '-';
};

const formatDate = (value?: string) => (value ? value.replace('T', ' ').slice(0, 16) : '-');

const resolveImg = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('/static/')) return `${import.meta.env.BASE_URL}${url.slice(1)}`;
  return url;
};

const itemNameById = (postItemId: string) => {
  return currentDetail.value?.items?.find((i) => i.postItemId === postItemId)?.name || '标注单品';
};

const getList = async () => {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await listPlatformCityPosts({ ...query });
    postList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '加载同城审核列表失败';
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  query.pageNum = 1;
  void getList();
};

const resetQuery = () => {
  query.auditStatus = '';
  query.authorType = '';
  query.cityCode = '';
  query.keyword = '';
  handleQuery();
};

const openPreview = async (row: PlatformCityPostVO) => {
  drawerVisible.value = true;
  detailLoading.value = true;
  currentDetail.value = row;
  try {
    const res = await getPlatformCityPost(row.postId);
    currentDetail.value = res.data;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '加载详情失败');
  } finally {
    detailLoading.value = false;
  }
};

const handleApprove = async (row: PlatformCityPostVO) => {
  try {
    await ElMessageBox.confirm(`确认审核通过「${row.title}」并公开展示到同城广场吗？`, '审核通过', {
      type: 'success',
      confirmButtonText: '确认通过',
      cancelButtonText: '取消'
    });
    submitting.value = true;
    const res = await approvePlatformCityPost(row.postId, '审核通过');
    ElMessage.success('已审核通过并发布到同城');
    if (currentDetail.value?.postId === row.postId) {
      currentDetail.value = res.data;
    }
    await getList();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error instanceof Error ? error.message : '审核通过失败');
    }
  } finally {
    submitting.value = false;
  }
};

const openReasonDialog = (row: PlatformCityPostVO, mode: 'reject' | 'offline') => {
  reasonTarget.value = row;
  reasonMode.value = mode;
  actionReason.value = '';
  reasonDialogVisible.value = true;
};

const submitReasonAction = async () => {
  if (!reasonTarget.value) return;
  if (!actionReason.value.trim()) {
    ElMessage.warning('请填写操作原因');
    return;
  }
  submitting.value = true;
  try {
    const res =
      reasonMode.value === 'reject'
        ? await rejectPlatformCityPost(reasonTarget.value.postId, actionReason.value.trim())
        : await offlinePlatformCityPost(reasonTarget.value.postId, actionReason.value.trim());
    ElMessage.success(reasonMode.value === 'reject' ? '已驳回投稿' : '已下架该同城穿搭');
    reasonDialogVisible.value = false;
    if (currentDetail.value?.postId === reasonTarget.value.postId) {
      currentDetail.value = res.data;
    }
    await getList();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '操作失败');
  } finally {
    submitting.value = false;
  }
};

async function loadCityOptions() {
  cityOptionsError.value = '';
  try {
    const res = await listEnabledCityRegions();
    cityOptions.value = res.data || [];
  } catch (error) {
    cityOptionsError.value = error instanceof Error ? error.message : '城市加载失败';
  }
}

onMounted(() => {
  void getList();
  void loadCityOptions();
});
</script>

<style lang="scss" scoped>
@use '../shared-page.scss' as *;

.review-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.post-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.post-thumb {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  background: #f5f3ef;
  flex-shrink: 0;
}
.thumb-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #909399;
}
.post-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  span {
    font-size: 12px;
    color: #7c756c;
  }
}
.author-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}
.meta-sub {
  font-size: 12px;
  color: #7c756c;
}
.detail-wrap {
  padding: 0 4px 20px;
}
.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  h3 {
    margin: 0 0 4px;
    font-size: 18px;
  }
}
.detail-desc {
  margin: 12px 0;
  color: #46413b;
  line-height: 1.6;
}
.reason-alert {
  margin-bottom: 12px;
}
.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
  margin: 12px 0;
}
.preview-photo-card {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f3ef;
  aspect-ratio: 3 / 4;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}
.preview-pin {
  position: absolute;
  transform: translate(-6px, -50%);
  display: flex;
  align-items: center;
  gap: 4px;
}
.pin-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid #d94a32;
}
.pin-tag {
  padding: 2px 7px;
  border-radius: 8px;
  background: rgba(34, 30, 26, 0.84);
  color: #fff;
  font-size: 11px;
  white-space: nowrap;
}
.sub-heading {
  margin: 16px 0 8px;
  font-size: 14px;
  font-weight: 600;
}
.drawer-footer {
  display: flex;
  gap: 10px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #ebe7e0;
}
</style>
