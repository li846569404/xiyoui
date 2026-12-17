<template>
  <div class="hold-page">
    <section class="page-hero">
      <div>
        <p>挂单 / 取单</p>
        <h1>保留未完成交易</h1>
        <span>当前为前端 Mock 挂单，刷新后恢复初始数据。</span>
      </div>
      <el-button type="primary" size="large" @click="router.push('/xiye/cashier')">返回收银台</el-button>
    </section>

    <div class="hold-grid">
      <article v-for="hold in holdOrders" :key="hold.id" class="hold-card">
        <div class="hold-head">
          <strong>{{ hold.holdNo }}</strong>
          <el-tag effect="light">已挂单</el-tag>
        </div>
        <p>{{ hold.createdAt }} · {{ hold.cashier }}</p>
        <div class="hold-items">
          <span v-for="item in hold.items" :key="item.id">{{ item.goodsName }} {{ item.color }}{{ item.size }} x{{ item.quantity }}</span>
        </div>
        <div class="hold-foot">
          <strong>{{ formatMoney(hold.receivableAmount) }}</strong>
          <div>
            <el-button @click="ElMessage.success('已模拟取消挂单')">取消</el-button>
            <el-button type="primary" @click="retrieveHold">取单收银</el-button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { holdOrders } from './mock';
import { formatMoney } from './utils';

const router = useRouter();

const retrieveHold = () => {
  ElMessage.success('已模拟取单，回到收银台继续结算');
  router.push('/xiye/cashier');
};
</script>

<style scoped lang="scss">
.hold-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.hold-card {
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
  margin-bottom: 18px;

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

.hold-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px;
}

.hold-card {
  padding: 22px;

  p {
    color: #667085;
  }
}

.hold-head,
.hold-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hold-items {
  display: grid;
  gap: 8px;
  padding: 14px;
  margin: 16px 0;
  color: #475467;
  background: #f8fafc;
  border-radius: 18px;
}

@media (max-width: 640px) {
  .page-hero,
  .hold-foot {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
