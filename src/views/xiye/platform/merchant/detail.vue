<template>
  <div v-loading="loading" class="platform-page merchant-detail-page">
    <PlatformPageHeader
      eyebrow="Merchant Profile"
      :title="merchant?.merchantName || '商户详情'"
      :description="merchant ? `${merchant.contactName} · ${merchant.contactPhone} · ${merchant.tenantId}` : '读取商户真实档案、老板账号、默认门店与套餐权益。'"
    >
      <template #meta>
        <PlatformStatusTag v-if="merchant" :status="statusLabel(merchant.status)" />
        <span v-if="merchant" class="summary-pill">{{ merchant.packageName || '-' }}</span>
        <span v-if="merchant" class="summary-pill">默认门店：{{ merchant.defaultStoreName || '-' }}</span>
      </template>
      <template #actions>
        <el-button @click="refresh">刷新</el-button>
        <el-button v-if="merchant" @click="router.push(`/xiye-platform/merchant/edit/${merchant.id}`)">编辑商户</el-button>
        <el-button @click="mockAction('开通/续费')">开通/续费</el-button>
        <el-button type="primary" @click="router.push('/xiye/dashboard')">查看商户后台 Mock</el-button>
      </template>
    </PlatformPageHeader>

    <template v-if="merchant">
      <section class="profile-grid">
        <div class="content-card">
          <div class="card-title">
            <div>
              <h2>商户基础信息</h2>
              <p>平台运营与客服跟进所需信息</p>
            </div>
          </div>
          <dl class="info-list">
            <div><dt>tenantId</dt><dd>{{ merchant.tenantId }}</dd></div>
            <div><dt>联系人</dt><dd>{{ merchant.contactName }}</dd></div>
            <div><dt>手机号</dt><dd>{{ merchant.contactPhone }}</dd></div>
            <div><dt>老板账号</dt><dd>{{ merchant.ownerUsername || '-' }}</dd></div>
            <div><dt>默认门店</dt><dd>{{ merchant.defaultStoreName || '-' }}</dd></div>
            <div><dt>创建时间</dt><dd>{{ formatDate(merchant.createTime) }}</dd></div>
            <div><dt>备注</dt><dd>{{ merchant.remark || '-' }}</dd></div>
          </dl>
        </div>

        <div class="content-card plan-card">
          <div class="card-title">
            <div>
              <h2>当前套餐与额度</h2>
              <p>{{ formatDate(merchant.expireTime) }} 到期</p>
            </div>
            <PlatformStatusTag :status="statusLabel(merchant.status)" />
          </div>
          <strong>{{ merchant.packageName || '-' }}</strong>
          <el-progress :percentage="aiUsedPercent" :stroke-width="12" />
          <p>AI 已使用 {{ merchant.aiUsedQuota || 0 }} / {{ merchant.aiQuota || 0 }}，剩余 {{ merchant.aiRemainQuota || 0 }} 次</p>
        </div>
      </section>

      <section class="metric-grid">
        <PlatformMetricCard label="门店额度" :value="`${merchant.usedStoreCount || 0} / ${merchant.storeLimit || 0}`" desc="已使用门店数 / 上限" tone="blue" />
        <PlatformMetricCard label="员工额度" :value="`${merchant.usedStaffCount || 0} / ${merchant.staffLimit || 0}`" desc="已使用员工数 / 上限" tone="green" />
        <PlatformMetricCard label="AI 剩余额度" :value="`${merchant.aiRemainQuota || 0} 次`" desc="当前可用 AI 识别额度" tone="orange" />
        <PlatformMetricCard label="商户状态" :value="statusLabel(merchant.status)" desc="停用拦截后续在商户上下文补齐" :tone="merchant.status === 'disabled' ? 'rose' : 'green'" />
      </section>

      <section class="content-card">
        <div class="card-title">
          <div>
            <h2>运营记录</h2>
            <p>当前先展示真实商户摘要，续费、日志和账号重置后续接入。</p>
          </div>
          <div class="actions">
            <el-button v-for="action in actions" :key="action" @click="mockAction(action)">{{ action }}</el-button>
          </div>
        </div>
        <el-tabs v-model="activeTab" class="detail-tabs">
          <el-tab-pane label="账号信息" name="account">
            <div class="record-list">
              <article class="simple-row">
                <div><strong>{{ merchant.ownerUsername || '-' }}</strong><span>老板账号 · 用户ID {{ merchant.ownerUserId || '-' }}</span></div>
                <PlatformStatusTag :status="statusLabel(merchant.status)" />
              </article>
            </div>
          </el-tab-pane>
          <el-tab-pane label="套餐权益" name="plan">
            <div class="record-list">
              <article class="simple-row">
                <div><strong>{{ merchant.packageName || '-' }}</strong><span>门店 {{ merchant.usedStoreCount || 0 }}/{{ merchant.storeLimit || 0 }} · 员工 {{ merchant.usedStaffCount || 0 }}/{{ merchant.staffLimit || 0 }} · AI {{ merchant.aiRemainQuota || 0 }}</span></div>
                <PlatformStatusTag :status="statusLabel(merchant.status)" />
              </article>
            </div>
          </el-tab-pane>
          <el-tab-pane label="默认门店" name="store">
            <div class="record-list">
              <article class="simple-row">
                <div><strong>{{ merchant.defaultStoreName || '-' }}</strong><span>门店ID {{ merchant.defaultStoreId || '-' }}</span></div>
                <el-button link type="primary" @click="router.push('/xiye-platform/store')">查看门店管理</el-button>
              </article>
            </div>
          </el-tab-pane>
          <el-tab-pane label="后续记录" name="log">
            <PlatformEmptyState title="记录待接入" description="续费记录、AI 使用记录、操作日志将在后续平台运营模块中接入真实接口。" />
          </el-tab-pane>
        </el-tabs>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { getMerchant } from '@/api/xiye/platform/merchant';
import type { PlatformMerchantVO } from '@/api/xiye/platform/merchant/types';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformMetricCard from '../components/PlatformMetricCard.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const merchant = ref<PlatformMerchantVO>();
const actions = ['升级套餐', '赠送 AI 额度', '延长到期时间', '重置老板密码'];
const activeTab = ref('account');

const statusLabel = (status?: string) => {
  const map: Record<string, string> = {
    normal: '正常',
    trial: '试用中',
    disabled: '已停用',
    expired: '已到期'
  };
  return map[status || ''] || '未知';
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 16);
};

const aiUsedPercent = computed(() => {
  const total = merchant.value?.aiQuota || 0;
  if (!total) return 0;
  return Math.min(100, Math.round(((merchant.value?.aiUsedQuota || 0) / total) * 100));
});

const refresh = async () => {
  const merchantId = route.params.merchantId as string;
  if (!merchantId) return;
  loading.value = true;
  try {
    const res = await getMerchant(merchantId);
    merchant.value = res.data;
  } finally {
    loading.value = false;
  }
};

const mockAction = (action: string) => ElMessage.info(`${action} 后续接入真实流程`);

onMounted(refresh);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.summary-pill {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 11px;
  color: #344054;
  font-weight: 600;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 999px;
}

.profile-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  gap: 20px;
}

.info-list {
  display: grid;
  gap: 14px;
  margin: 0;

  div {
    display: grid;
    grid-template-columns: 100px minmax(0, 1fr);
    gap: 12px;
    padding: 14px;
    background: #f8fafc;
    border-radius: 16px;
  }

  dt {
    color: #667085;
  }

  dd {
    margin: 0;
    color: #101828;
    font-weight: 600;
    word-break: break-all;
  }
}

.plan-card {
  align-content: start;

  > strong {
    display: block;
    margin-bottom: 16px;
    color: #101828;
    font-size: 34px;
  }

  > p {
    margin: 12px 0 0;
    color: #667085;
  }
}

.detail-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 18px;
  }
}

.record-list {
  display: grid;
  gap: 12px;
}

.simple-row span {
  display: block;
  margin-top: 5px;
  color: #667085;
}

@media (max-width: 980px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .info-list div {
    grid-template-columns: 1fr;
  }
}
</style>
