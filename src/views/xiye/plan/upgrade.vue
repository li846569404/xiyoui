<template>
  <div class="upgrade-page">
    <section class="page-hero">
      <div>
        <p>升级套餐 Mock</p>
        <h1>当前套餐：专业版</h1>
        <span>本页面只提交前端 Mock 申请，不生成订单，不接真实支付。</span>
      </div>
    </section>

    <section class="upgrade-grid">
      <div class="content-card">
        <h2>选择目标套餐</h2>
        <div class="plan-options">
          <button v-for="plan in targetPlans" :key="plan.code" type="button" :class="{ active: plan.code === selectedCode }" @click="selectedCode = plan.code">
            <strong>{{ plan.name }}</strong>
            <span>{{ formatPrice(plan.price) }}</span>
          </button>
        </div>
        <PlanCard :plan="selectedPlan" />
      </div>

      <aside class="content-card">
        <h2>升级后增加权益</h2>
        <div class="diff-list">
          <span v-for="item in upgradeBenefits" :key="item">{{ benefitLabels[item] }}</span>
          <el-empty v-if="!upgradeBenefits.length" description="当前已是该套餐权益" />
        </div>
        <div class="fee-box">
          <span>预计费用 Mock</span>
          <strong>{{ estimatedFee }}</strong>
        </div>
        <el-alert title="真实支付、服务费订单和开票后续由平台总后台接入。" type="info" :closable="false" />
        <div class="actions">
          <el-button size="large" @click="contactService">联系客服</el-button>
          <el-button type="primary" size="large" @click="submitApply">提交升级申请</el-button>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlanCard from './components/PlanCard.vue';
import { planPackages } from './mock';
import type { PlanCode } from './types';
import { benefitLabels, formatPrice, getUpgradeBenefits } from './utils';

const currentPlan = planPackages.find((item) => item.code === 'professional')!;
const targetPlans = planPackages.filter((item) => item.code !== 'free');
const selectedCode = ref<PlanCode>('chain');
const selectedPlan = computed(() => planPackages.find((item) => item.code === selectedCode.value) || currentPlan);
const upgradeBenefits = computed(() => getUpgradeBenefits(currentPlan, selectedPlan.value));
const estimatedFee = computed(() => (selectedPlan.value.code === 'professional' ? '当前套餐' : formatPrice(Math.max(0, selectedPlan.value.price - currentPlan.price))));

const contactService = () => ElMessage.success('已模拟唤起专属客服，后续接入平台客服能力');
const submitApply = () => {
  if (selectedPlan.value.code === 'professional') {
    ElMessage.info('当前已是专业版，无需升级');
    return;
  }
  ElMessage.success(`已模拟提交升级到${selectedPlan.value.name}的申请`);
};
</script>

<style scoped lang="scss">
.upgrade-page {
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

.page-hero,
.content-card {
  padding: 28px;
}

.page-hero p,
.page-hero span {
  margin: 0;
  color: #667085;
}

.page-hero h1,
.content-card h2 {
  margin: 8px 0 0;
  color: #101828;
}

.content-card h2 {
  margin-bottom: 18px;
}

.upgrade-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 18px;
}

.plan-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;

  button {
    display: grid;
    gap: 6px;
    padding: 16px;
    text-align: left;
    cursor: pointer;
    background: #f8fafc;
    border: 1px solid #edf0f5;
    border-radius: 18px;

    &.active {
      border-color: #1570ef;
      box-shadow: 0 0 0 3px rgb(21 112 239 / 10%);
    }
  }
}

.diff-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;

  span {
    padding: 8px 12px;
    color: #027a48;
    background: #ecfdf3;
    border-radius: 999px;
  }
}

.fee-box {
  display: grid;
  gap: 8px;
  padding: 18px;
  margin-bottom: 18px;
  background: #f8fafc;
  border-radius: 20px;

  span {
    color: #667085;
  }

  strong {
    font-size: 28px;
    color: #101828;
  }
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 18px;
}

@media (max-width: 980px) {
  .upgrade-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .upgrade-page {
    padding: 14px;
  }

  .plan-options,
  .actions {
    grid-template-columns: 1fr;
    flex-direction: column;
  }
}
</style>
