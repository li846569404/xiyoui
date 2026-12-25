<template>
  <div class="platform-page">
    <PlatformPageHeader title="造型方案审核" description="审核平台运营提交的整套造型方案与妆造组合，审核与发布分开鉴权。">
      <template #actions>
        <el-radio-group v-model="auditFilter" @change="loadList">
          <el-radio-button label="PENDING_REVIEW">待审核</el-radio-button>
          <el-radio-button label="APPROVED">已通过</el-radio-button>
          <el-radio-button label="REJECTED">已驳回</el-radio-button>
          <el-radio-button label="">全部</el-radio-button>
        </el-radio-group>
        <el-button @click="loadList">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <div class="table-card">
      <el-table v-loading="loading" :data="rows" row-key="planId" class="clean-table">
        <el-table-column label="造型方案" min-width="220">
          <template #default="{ row }">
            <div class="plan-row-cell" @click="openDetail(row.planId)">
              <img v-if="row.coverUrl" :src="row.coverUrl" class="thumb" alt="" />
              <div v-else class="thumb empty">无图</div>
              <div>
                <div class="name">{{ row.title }}</div>
                <div class="meta">{{ row.planCode }} · v{{ row.currentVersion }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="关联素材" width="90" align="center">
          <template #default="{ row }">{{ row.itemCount ?? 0 }} 项</template>
        </el-table-column>
        <el-table-column label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.auditStatus === 'APPROVED' ? 'success' : row.auditStatus === 'REJECTED' ? 'danger' : 'warning'" size="small">
              {{ row.auditStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核意见" min-width="180" prop="reviewNote" />
        <el-table-column label="更新时间" width="166" prop="updateTime" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="openDetail(scope.row.planId)">详情</el-button>
            <el-button
              v-if="canReview && scope.row.auditStatus === 'PENDING_REVIEW'"
              link
              type="success"
              @click="doReview(scope.row as StylingPlanVo, 'APPROVE')"
            >
              通过
            </el-button>
            <el-button
              v-if="canReview && scope.row.auditStatus === 'PENDING_REVIEW'"
              link
              type="danger"
              @click="doReview(scope.row as StylingPlanVo, 'REJECT')"
            >
              驳回
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="detailOpen" title="造型方案审核详情" size="560px" destroy-on-close>
      <div v-if="detail" class="review-detail">
        <div class="detail-head">
          <img v-if="detail.coverUrl" :src="detail.coverUrl" class="detail-cover" alt="" />
          <div>
            <h3>{{ detail.title }}</h3>
            <p class="meta">{{ detail.titleEn }} · {{ detail.planCode }} · v{{ detail.currentVersion }}</p>
            <p class="meta">投放位：{{ (detail.placements || []).join(', ') }}</p>
            <p class="meta">允许操作：{{ (detail.actions || []).join(', ') }}</p>
          </div>
        </div>
        <h4 class="mt-4 mb-2">关联素材清单（{{ detail.items?.length || 0 }}）</h4>
        <div v-for="it in detail.items || []" :key="it.planItemId" class="item-line">
          <img v-if="it.imageUrl" :src="it.imageUrl" class="mini-img" alt="" />
          <el-tag size="small" type="info">{{ it.slotLabel || it.slotType }}</el-tag>
          <span class="flex-1">{{ it.title }}</span>
          <el-tag :type="it.available ? 'success' : 'danger'" size="small">
            {{ it.available ? '有效' : it.issueMessage || '失效' }}
          </el-tag>
        </div>
        <div v-if="canReview && detail.auditStatus === 'PENDING_REVIEW'" class="review-actions">
          <el-button type="danger" plain @click="doReview(detail, 'REJECT')">驳回</el-button>
          <el-button type="success" @click="doReview(detail, 'APPROVE')">审核通过</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import auth from '@/plugins/auth';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import { getStylingPlan, listStylingPlans, reviewStylingPlan } from '@/api/xiye/platform/styling';
import type { StylingPlanVo } from '@/api/xiye/platform/styling/types';

const canReview = computed(() => auth.hasPermi('xiye:stylingPlan:review'));
const auditFilter = ref('PENDING_REVIEW');
const loading = ref(false);
const rows = ref<StylingPlanVo[]>([]);
const detailOpen = ref(false);
const detail = ref<StylingPlanVo | null>(null);

async function loadList() {
  loading.value = true;
  try {
    const res = await listStylingPlans({
      auditStatus: auditFilter.value || undefined,
      pageNum: 1,
      pageSize: 50
    });
    rows.value = res.data?.rows || [];
  } finally {
    loading.value = false;
  }
}

async function openDetail(planId: string) {
  const res = await getStylingPlan(planId);
  detail.value = res.data;
  detailOpen.value = true;
}

async function doReview(row: StylingPlanVo, action: 'APPROVE' | 'REJECT') {
  let note = action === 'APPROVE' ? '内容与素材合规，审核通过' : '';
  if (action === 'REJECT') {
    try {
      const { value } = await ElMessageBox.prompt(`请填写驳回「${row.title}」的原因`, '驳回造型方案', {
        confirmButtonText: '确认驳回',
        cancelButtonText: '取消',
        inputValidator: v => (v && v.trim() ? true : '驳回原因不能为空')
      });
      note = value.trim();
    } catch {
      return;
    }
  }
  await reviewStylingPlan(row.planId, { action, note, versionNo: row.currentVersion });
  ElMessage.success(action === 'APPROVE' ? '审核已通过，可在造型方案中发布上线' : '已驳回方案');
  detailOpen.value = false;
  void loadList();
}

onMounted(() => {
  void loadList();
});
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.plan-row-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.thumb {
  width: 40px;
  height: 52px;
  border-radius: 6px;
  object-fit: cover;
  background: #f2efea;

  &.empty {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: #a1a1aa;
  }
}

.name {
  font-weight: 600;
  color: #18181b;
}

.meta {
  font-size: 12px;
  color: #71717a;
}

.detail-head {
  display: flex;
  gap: 14px;
}

.detail-cover {
  width: 110px;
  height: 146px;
  border-radius: 8px;
  object-fit: cover;
}

.item-line {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f1f4;
}

.mini-img {
  width: 36px;
  height: 36px;
  border-radius: 4px;
  object-fit: cover;
}

.review-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
