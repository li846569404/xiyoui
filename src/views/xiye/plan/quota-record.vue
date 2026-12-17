<template>
  <div class="record-page">
    <section class="page-hero">
      <div>
        <p>额度使用记录</p>
        <h1>AI 识别消耗流水</h1>
        <span>本阶段展示前端 Mock 记录，后续由 AI 额度流水接口提供。</span>
      </div>
    </section>

    <section class="record-list">
      <article v-for="record in aiUsageRecords" :key="record.id" class="record-card">
        <div>
          <strong>{{ record.time }}</strong>
          <span>{{ record.operator }} · {{ record.remark }}</span>
        </div>
        <div class="record-meta">
          <span>{{ record.imageCount }} 张图片</span>
          <span>{{ record.goodsCount }} 个商品</span>
          <span>消耗 {{ record.quotaCost }}</span>
          <span>{{ record.inboundNo }}</span>
        </div>
        <el-tag :type="record.status === '识别成功' ? 'success' : record.status === '识别失败' ? 'danger' : 'warning'" effect="light">{{ record.status }}</el-tag>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { aiUsageRecords } from './mock';
</script>

<style scoped lang="scss">
.record-page {
  min-height: calc(100vh - 84px);
  display: grid;
  gap: 18px;
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.record-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.page-hero {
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

.record-list {
  display: grid;
  gap: 14px;
}

.record-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 1.4fr auto;
  gap: 18px;
  align-items: center;
  padding: 18px;

  div:first-child {
    display: grid;
    gap: 6px;
  }

  span {
    color: #667085;
  }
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 780px) {
  .record-page {
    padding: 14px;
  }

  .record-card {
    grid-template-columns: 1fr;
  }
}
</style>
