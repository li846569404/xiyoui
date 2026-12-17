<template>
  <div class="platform-page saas-order-page">
    <PlatformPageHeader eyebrow="SaaS Billing" title="SaaS 订单 / 续费记录" description="记录平台软件服务费订单、续费状态和开通状态；当前支付与开通均为 Mock 展示。" />

    <section class="filter-card refined-filter">
      <el-input v-model="query.keyword" clearable placeholder="商户名称">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.plan" clearable placeholder="套餐">
        <el-option v-for="item in plans" :key="item" :label="item" :value="item" />
      </el-select>
      <el-select v-model="query.payStatus" clearable placeholder="支付状态">
        <el-option label="已支付" value="已支付" />
        <el-option label="待支付" value="待支付" />
        <el-option label="已取消" value="已取消" />
      </el-select>
      <el-select v-model="query.openStatus" clearable placeholder="开通状态">
        <el-option label="已开通" value="已开通" />
        <el-option label="待开通" value="待开通" />
        <el-option label="已关闭" value="已关闭" />
      </el-select>
    </section>

    <section class="table-card desktop-table">
      <el-table :data="filteredOrders" class="clean-table" row-key="id">
        <el-table-column label="订单" min-width="260">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.orderNo }}</strong>
              <span>{{ row.merchantName }} · {{ row.operator }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="套餐" width="140" prop="planName" />
        <el-table-column label="金额" width="120" prop="amount" />
        <el-table-column label="时长" width="110" prop="duration" />
        <el-table-column label="支付状态" width="120">
          <template #default="{ row }"><PlatformStatusTag :status="row.payStatus" /></template>
        </el-table-column>
        <el-table-column label="开通状态" width="120">
          <template #default="{ row }"><PlatformStatusTag :status="row.openStatus" /></template>
        </el-table-column>
        <el-table-column label="创建时间" width="170" prop="createdAt" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default>
            <el-button link type="primary" @click="ElMessage.info('订单详情 Mock')">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <PlatformEmptyState v-if="!filteredOrders.length" />
    </section>

    <section class="mobile-card-list">
      <article v-for="item in filteredOrders" :key="item.id" class="support-card">
        <div class="support-head">
          <div><strong>{{ item.orderNo }}</strong><span>{{ item.merchantName }} · {{ item.amount }}</span></div>
          <PlatformStatusTag :status="item.payStatus" />
        </div>
        <p>{{ item.planName }} · {{ item.duration }} · {{ item.createdAt }}</p>
        <el-button type="primary" plain @click="ElMessage.info('订单详情 Mock')">查看详情</el-button>
      </article>
    </section>
  </div>
</template>

<script setup name="XiyePlatformSaasOrder" lang="ts">
import { ElMessage } from 'element-plus';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { saasOrders } from '../mock';

const plans = [...new Set(saasOrders.map((item) => item.planName))];
const query = reactive({ keyword: '', plan: '', payStatus: '', openStatus: '' });
const filteredOrders = computed(() => saasOrders.filter((item) => (!query.keyword || item.merchantName.includes(query.keyword)) && (!query.plan || item.planName === query.plan) && (!query.payStatus || item.payStatus === query.payStatus) && (!query.openStatus || item.openStatus === query.openStatus)));
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.refined-filter {
  grid-template-columns: minmax(240px, 1fr) 180px 180px 180px;
}

.support-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 24px;
  box-shadow: 0 14px 34px rgb(15 23 42 / 7%);

  p {
    margin: 0;
    color: #667085;
  }
}

.support-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #667085;
  }
}

@media (max-width: 980px) {
  .refined-filter {
    grid-template-columns: 1fr;
  }
}
</style>
