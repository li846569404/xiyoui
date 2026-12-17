<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Helper Version" title="打印助手版本管理 Mock" description="查看打印助手版本分布，模拟远程提示更新。" />
    <section class="device-grid">
      <article v-for="item in helperVersions" :key="item.version" class="version-card">
        <div class="version-head">
          <div><strong>{{ item.version }}</strong><span>{{ item.releaseAt }} · {{ item.note }}</span></div>
          <PlatformStatusTag :status="item.status" />
        </div>
        <strong class="count">{{ item.count }} 台</strong>
        <el-button type="primary" plain @click="mockAction('远程提示更新')">远程提示更新 Mock</el-button>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { helperVersions } from '@/views/xiye/printer/mock';
const mockAction = (name: string) => ElMessage.success(`${name} 已触发`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';
.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px;
}
.version-card {
  display: grid;
  gap: 16px;
  padding: 22px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 28px;
  box-shadow: 0 16px 38px rgb(15 23 42 / 7%);
}
.version-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.version-head span {
  display: block;
  margin-top: 6px;
  color: #667085;
}
.count {
  color: #101828;
  font-size: 32px;
}
</style>
