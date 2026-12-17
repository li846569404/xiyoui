<template>
  <section class="current-card">
    <div>
      <p>当前套餐</p>
      <h2>{{ plan.currentPlan }}</h2>
      <span>{{ plan.merchantName }} · {{ plan.status }}</span>
    </div>
    <div class="remain-box">
      <strong>{{ plan.remainDays }}</strong>
      <span>天后到期</span>
      <small>{{ plan.expireDate }}</small>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { MerchantPlan } from '../types';

defineProps<{
  plan: MerchantPlan;
}>();
</script>

<style scoped lang="scss">
.current-card {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 30px;
  color: #101828;
  background: linear-gradient(135deg, #fff, #f8fbff);
  border: 1px solid #edf2f7;
  border-radius: 30px;
  box-shadow: 0 22px 60px rgb(16 24 40 / 8%);

  p,
  span,
  small {
    margin: 0;
    color: #667085;
  }

  h2 {
    margin: 10px 0;
    font-size: 34px;
  }
}

.remain-box {
  min-width: 150px;
  display: grid;
  justify-items: end;
  align-content: center;
  gap: 4px;

  strong {
    font-size: 46px;
    line-height: 1;
  }
}

@media (max-width: 640px) {
  .current-card {
    flex-direction: column;
  }

  .remain-box {
    justify-items: start;
  }
}
</style>
