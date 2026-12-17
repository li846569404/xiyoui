<template>
  <div class="plan-page">
    <section class="page-hero">
      <div>
        <p>套餐中心</p>
        <h1>商户权益与额度</h1>
        <span>查看当前 SaaS 套餐、AI 额度、门店员工额度和功能权益。</span>
      </div>
      <div class="hero-actions">
        <el-button size="large" @click="openReminder('expire')">续费</el-button>
        <el-button size="large" @click="router.push('/xiye/plan/upgrade')">升级套餐</el-button>
        <el-button type="primary" size="large" @click="openReminder('aiQuota')">购买 AI 额度</el-button>
      </div>
    </section>

    <PlanCurrentCard :plan="merchantPlan" />

    <section class="quota-grid">
      <QuotaProgressCard title="AI 识别额度" :used="remaining(merchantPlan.aiUsed, merchantPlan.aiTotal)" :total="merchantPlan.aiTotal" description="剩余额度 728 / 1000" />
      <QuotaProgressCard title="门店数量" :used="merchantPlan.storeUsed" :total="merchantPlan.storeLimit" description="支持多门店经营" />
      <QuotaProgressCard title="员工账号" :used="merchantPlan.staffUsed" :total="merchantPlan.staffLimit" description="支持员工权限管理" />
    </section>

    <section class="shortcut-grid">
      <button type="button" @click="router.push('/xiye/plan/detail')">当前套餐详情</button>
      <button type="button" @click="router.push('/xiye/plan/compare')">套餐对比</button>
      <button type="button" @click="router.push('/xiye/plan/ai-quota')">AI 额度</button>
      <button type="button" @click="router.push('/xiye/plan/benefits')">功能权益</button>
    </section>

    <section class="content-card">
      <div class="section-head">
        <h2>当前功能权益</h2>
        <el-button text type="primary" @click="router.push('/xiye/plan/benefits')">查看全部</el-button>
      </div>
      <BenefitGrid :benefits="benefitItems.slice(0, 6)" />
    </section>

    <PlanReminderDialog v-model="reminderVisible" :type="reminderType" />
  </div>
</template>

<script setup name="XiyePlan" lang="ts">
import BenefitGrid from './components/BenefitGrid.vue';
import PlanCurrentCard from './components/PlanCurrentCard.vue';
import PlanReminderDialog from './components/PlanReminderDialog.vue';
import QuotaProgressCard from './components/QuotaProgressCard.vue';
import { benefitItems, merchantPlan } from './mock';
import type { ReminderType } from './types';
import { remaining } from './utils';

const router = useRouter();
const reminderVisible = ref(false);
const reminderType = ref<ReminderType>('expire');

const openReminder = (type: ReminderType) => {
  reminderType.value = type;
  reminderVisible.value = true;
};
</script>

<style scoped lang="scss">
.plan-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.content-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.page-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 28px;

  p,
  span {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 8px 0;
    color: #101828;
  }
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.quota-grid,
.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.shortcut-grid {
  grid-template-columns: repeat(4, 1fr);

  button {
    min-height: 74px;
    font-size: 15px;
    font-weight: 700;
    color: #344054;
    cursor: pointer;
    background: #fff;
    border: 1px solid #edf0f5;
    border-radius: 22px;
    box-shadow: 0 12px 32px rgb(16 24 40 / 6%);
  }
}

.content-card {
  padding: 22px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;

  h2 {
    margin: 0;
    color: #101828;
  }
}

@media (max-width: 980px) {
  .quota-grid,
  .shortcut-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .plan-page {
    padding: 14px;
  }

  .page-hero,
  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .quota-grid,
  .shortcut-grid {
    grid-template-columns: 1fr;
  }
}
</style>
