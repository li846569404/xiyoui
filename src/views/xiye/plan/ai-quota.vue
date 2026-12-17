<template>
  <div class="quota-page">
    <section class="page-hero">
      <div>
        <p>AI 额度</p>
        <h1>识别额度与使用情况</h1>
      </div>
      <div class="hero-actions">
        <el-button @click="router.push('/xiye/plan/quota-record')">使用记录</el-button>
        <el-button type="primary" @click="reminderVisible = true">额度不足提醒 Mock</el-button>
      </div>
    </section>

    <section class="stats-grid">
      <div v-for="item in stats" :key="item.label" class="stat-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </section>

    <AiUsageTrend :values="aiUsageTrend" />

    <section class="content-card">
      <div class="section-head">
        <h2>最近使用记录</h2>
        <el-button text type="primary" @click="router.push('/xiye/plan/quota-record')">查看全部</el-button>
      </div>
      <div class="record-list">
        <article v-for="record in aiUsageRecords.slice(0, 4)" :key="record.id">
          <span>{{ record.time }}</span>
          <strong>{{ record.operator }} · 消耗 {{ record.quotaCost }}</strong>
          <el-tag :type="record.status === '识别成功' ? 'success' : record.status === '识别失败' ? 'danger' : 'warning'" effect="light">{{ record.status }}</el-tag>
        </article>
      </div>
    </section>

    <PlanReminderDialog v-model="reminderVisible" type="aiQuota" />
  </div>
</template>

<script setup lang="ts">
import AiUsageTrend from './components/AiUsageTrend.vue';
import PlanReminderDialog from './components/PlanReminderDialog.vue';
import { aiQuotaInfo, aiUsageRecords, aiUsageTrend } from './mock';
import { remaining } from './utils';

const router = useRouter();
const reminderVisible = ref(false);
const stats = [
  { label: '总额度', value: aiQuotaInfo.total },
  { label: '已使用', value: aiQuotaInfo.used },
  { label: '剩余', value: remaining(aiQuotaInfo.used, aiQuotaInfo.total) },
  { label: '今日使用', value: aiQuotaInfo.todayUsed },
  { label: '本月使用', value: aiQuotaInfo.monthUsed },
  { label: '识别成功率', value: `${aiQuotaInfo.successRate}%` }
];
</script>

<style scoped lang="scss">
.quota-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.stat-card,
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

  p {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 8px 0 0;
    color: #101828;
  }
}

.hero-actions {
  display: flex;
  gap: 12px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px;
}

.stat-card {
  display: grid;
  gap: 8px;
  padding: 18px;

  span {
    color: #667085;
  }

  strong {
    font-size: 24px;
    color: #101828;
  }
}

.content-card {
  padding: 22px;
}

.section-head,
.record-list article {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.section-head {
  margin-bottom: 14px;

  h2 {
    margin: 0;
  }
}

.record-list {
  display: grid;
  gap: 10px;

  article {
    padding: 14px;
    background: #f8fafc;
    border-radius: 16px;
  }
}

@media (max-width: 1080px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 640px) {
  .quota-page {
    padding: 14px;
  }

  .page-hero,
  .hero-actions,
  .record-list article {
    flex-direction: column;
    align-items: stretch;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
