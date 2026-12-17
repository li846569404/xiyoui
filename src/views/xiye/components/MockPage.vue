<template>
  <div class="xiye-page">
    <section class="hero-panel">
      <div class="hero-copy">
        <span class="eyebrow">{{ line }}</span>
        <h1>{{ title }}</h1>
        <p>{{ description }}</p>
      </div>
      <div class="hero-metrics">
        <article v-for="metric in metrics" :key="metric.label" class="metric-card">
          <span>{{ metric.label }}</span>
          <strong>{{ metric.value }}</strong>
        </article>
      </div>
    </section>

    <section class="content-grid">
      <article class="section-panel">
        <div class="section-head">
          <h2>当前进度</h2>
          <el-tag effect="plain" type="success">Mock</el-tag>
        </div>
        <div class="timeline-list">
          <div v-for="item in tasks" :key="item" class="timeline-item">
            <span class="timeline-dot"></span>
            <p>{{ item }}</p>
          </div>
        </div>
      </article>

      <article class="section-panel">
        <div class="section-head">
          <h2>后续接入</h2>
          <el-tag effect="plain">Phase 1</el-tag>
        </div>
        <div class="action-list">
          <div v-for="action in actions" :key="action.title" class="action-card">
            <strong>{{ action.title }}</strong>
            <span>{{ action.text }}</span>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
interface MetricItem {
  label: string;
  value: string;
}

interface ActionItem {
  title: string;
  text: string;
}

withDefaults(
  defineProps<{
    line?: string;
    title: string;
    description: string;
    metrics?: MetricItem[];
    tasks?: string[];
    actions?: ActionItem[];
  }>(),
  {
    line: '西野序 · 衣令',
    metrics: () => [
      { label: '页面状态', value: '原型' },
      { label: '数据来源', value: 'Mock' },
      { label: '接口接入', value: '待定' }
    ],
    tasks: () => ['已接入前端菜单', '已预留业务页面入口', '等待后端业务模型与权限菜单配置'],
    actions: () => [
      { title: '接口', text: '后续按 ruoyi-xiye 模块统一补齐 API。' },
      { title: '权限', text: '后续通过 sys_menu 和角色权限控制可见范围。' }
    ]
  }
);
</script>

<style lang="scss" scoped>
.xiye-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.hero-panel,
.section-panel {
  border: 1px solid var(--app-surface-border);
  background: var(--app-surface-bg);
  box-shadow: var(--app-shadow-sm);
  backdrop-filter: blur(18px);
}

.hero-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 420px);
  gap: 18px;
  padding: 28px;
  border-radius: 28px;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  gap: 12px;

  h1 {
    margin: 0;
    color: var(--app-text-title);
    font-size: 34px;
    line-height: 1.12;
  }

  p {
    max-width: 760px;
    margin: 0;
    color: var(--app-text-muted);
    font-size: 15px;
    line-height: 1.8;
  }
}

.eyebrow {
  width: fit-content;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(53, 109, 255, 0.1);
  color: var(--app-accent-strong);
  font-size: 12px;
  font-weight: 700;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.metric-card {
  display: flex;
  min-height: 96px;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px;
  border: 1px solid var(--app-surface-border);
  border-radius: 20px;
  background: var(--app-elevated-soft-bg);

  span {
    color: var(--app-text-muted);
    font-size: 13px;
  }

  strong {
    color: var(--app-text-title);
    font-size: 24px;
  }
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 0.8fr);
  gap: 18px;
}

.section-panel {
  padding: 22px;
  border-radius: 24px;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;

  h2 {
    margin: 0;
    color: var(--app-text-title);
    font-size: 18px;
  }
}

.timeline-list,
.action-list {
  display: grid;
  gap: 12px;
}

.timeline-item,
.action-card {
  border: 1px solid var(--app-surface-border);
  border-radius: 16px;
  background: var(--app-elevated-soft-bg);
}

.timeline-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;

  p {
    margin: 0;
    color: var(--app-text-regular);
    font-size: 14px;
  }
}

.timeline-dot {
  width: 8px;
  height: 8px;
  flex: 0 0 auto;
  border-radius: 999px;
  background: var(--app-accent);
}

.action-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;

  strong {
    color: var(--app-text-title);
    font-size: 15px;
  }

  span {
    color: var(--app-text-muted);
    font-size: 13px;
    line-height: 1.7;
  }
}

@media (max-width: 1100px) {
  .hero-panel,
  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .hero-panel {
    padding: 20px;
    border-radius: 22px;
  }

  .hero-copy h1 {
    font-size: 27px;
  }

  .hero-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
