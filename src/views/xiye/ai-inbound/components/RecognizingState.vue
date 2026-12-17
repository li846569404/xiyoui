<template>
  <section class="recognizing-card">
    <div class="pulse-ring">
      <span></span>
    </div>
    <span class="eyebrow">步骤 2 / 3</span>
    <h2>AI 正在识别进货信息</h2>
    <p>正在模拟解析商品名称、款号、颜色尺码、数量和价格字段。</p>
    <el-progress :percentage="progress" :stroke-width="12" :show-text="false" />
    <div class="step-list">
      <div v-for="item in steps" :key="item" class="step-item">
        <span></span>
        {{ item }}
      </div>
    </div>
    <el-button type="primary" size="large" round @click="$emit('showResult')">查看识别结果</el-button>
  </section>
</template>

<script setup name="RecognizingState" lang="ts">
defineProps<{
  progress: number;
}>();

defineEmits<{
  showResult: [];
}>();

const steps = ['识别图片文字', '匹配服装字段', '标记低置信度', '生成待确认库存草稿'];
</script>

<style scoped lang="scss">
.recognizing-card {
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 44px 28px;
  border: 1px solid rgba(226, 232, 240, 0.88);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.055);
  text-align: center;

  h2,
  p {
    margin: 0;
  }

  h2 {
    color: #0f172a;
    font-size: 26px;
  }

  p,
  .eyebrow {
    color: #64748b;
  }

  :deep(.el-progress) {
    width: min(520px, 100%);
  }
}

.pulse-ring {
  display: grid;
  width: 92px;
  height: 92px;
  place-items: center;
  border-radius: 999px;
  background: #eff6ff;

  span {
    width: 48px;
    height: 48px;
    border-radius: 999px;
    background: linear-gradient(135deg, #2563eb, #0ea5e9);
    box-shadow: 0 0 0 16px rgba(37, 99, 235, 0.1);
  }
}

.step-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  background: #f8fafc;
  color: #475569;

  span {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: #22c55e;
  }
}
</style>
