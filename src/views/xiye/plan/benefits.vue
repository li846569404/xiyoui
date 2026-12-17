<template>
  <div class="benefits-page">
    <section class="page-hero">
      <div>
        <p>功能权益</p>
        <h1>当前专业版已开启能力</h1>
        <span>功能未开通时会展示 Mock 提醒，本阶段不做真实权限变更。</span>
      </div>
      <el-button type="primary" @click="openReminder('featureLocked')">测试未开通提醒</el-button>
    </section>

    <BenefitGrid :benefits="benefitItems" />

    <section class="reminder-grid">
      <button type="button" @click="openReminder('expire')">套餐即将到期</button>
      <button type="button" @click="openReminder('aiQuota')">AI 额度不足</button>
      <button type="button" @click="openReminder('storeFull')">门店额度已满</button>
      <button type="button" @click="openReminder('staffFull')">员工额度已满</button>
      <button type="button" @click="openReminder('featureLocked')">功能未开通</button>
    </section>

    <PlanReminderDialog v-model="reminderVisible" :type="reminderType" />
  </div>
</template>

<script setup lang="ts">
import BenefitGrid from './components/BenefitGrid.vue';
import PlanReminderDialog from './components/PlanReminderDialog.vue';
import { benefitItems } from './mock';
import type { ReminderType } from './types';

const reminderVisible = ref(false);
const reminderType = ref<ReminderType>('featureLocked');

const openReminder = (type: ReminderType) => {
  reminderType.value = type;
  reminderVisible.value = true;
};
</script>

<style scoped lang="scss">
.benefits-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 28px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);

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

.reminder-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;

  button {
    min-height: 64px;
    font-weight: 700;
    color: #344054;
    cursor: pointer;
    background: #fff;
    border: 1px solid #edf0f5;
    border-radius: 18px;
    box-shadow: 0 12px 32px rgb(16 24 40 / 6%);
  }
}

@media (max-width: 980px) {
  .reminder-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .benefits-page {
    padding: 14px;
  }

  .page-hero {
    flex-direction: column;
  }

  .reminder-grid {
    grid-template-columns: 1fr;
  }
}
</style>
