<template>
  <div class="material-page">
    <PlatformPageHeader
      title="AI 批量生成"
      description="用独立设计的原创方案补齐姿势、整套服装与妆造缺图样片。先本地生成计划并展示预计数量与费用，确认后才允许执行，最后进入审核上架。"
    >
      <template #meta>
        <span class="muted">只有平台生成任务消耗独立费用；个人试穿、衣橱与商户额度不变。</span>
      </template>
    </PlatformPageHeader>

    <el-tabs v-model="activeTab" class="generation-tabs">
      <el-tab-pane label="生成计划" name="plan">
        <GenerationPlanPanel
          :kind="kind"
          :config-revision="configRevision"
          @created="onCreated"
          @config="activeTab = 'config'"
        />
      </el-tab-pane>
      <el-tab-pane label="妆造批量制作" name="styling">
        <StylingGenerationPanel @created="onCreated" />
      </el-tab-pane>
      <el-tab-pane label="生成任务" name="tasks">
        <GenerationTaskPanel :kind="kind" :focus-batch-id="focusBatchId" />
      </el-tab-pane>
      <el-tab-pane label="模型与费用" name="config">
        <GenerationConfigPanel @saved="onConfigSaved" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PlatformPageHeader from '../../components/PlatformPageHeader.vue';
import GenerationPlanPanel from './GenerationPlanPanel.vue';
import GenerationTaskPanel from './GenerationTaskPanel.vue';
import GenerationConfigPanel from './GenerationConfigPanel.vue';
import StylingGenerationPanel from './StylingGenerationPanel.vue';
import type { MaterialKind } from '@/api/xiye/platform/material/types';

const route = useRoute();
const router = useRouter();
const kind = ref<'pose' | 'outfit'>('pose');
const activeTab = ref<'plan' | 'styling' | 'tasks' | 'config'>('plan');
const focusBatchId = ref('');
const configRevision = ref(0);

onMounted(() => {
  if (typeof route.query.batchId === 'string') {
    activeTab.value = 'tasks';
    focusBatchId.value = route.query.batchId;
  } else if (route.query.tab === 'styling') {
    activeTab.value = 'styling';
  }
});

watch(
  () => route.query.batchId,
  (value) => {
    if (typeof value === 'string' && value) {
      activeTab.value = 'tasks';
      focusBatchId.value = value;
    }
  }
);

function onCreated(batchId: string) {
  focusBatchId.value = batchId;
  activeTab.value = 'tasks';
}

function onConfigSaved() {
  configRevision.value++;
}
</script>

<style scoped lang="scss">
.material-page {
  min-width: 0;
}
.generation-tabs {
  margin-top: 10px;
}
.muted {
  color: #929aa3;
  font-size: 12px;
}
</style>
