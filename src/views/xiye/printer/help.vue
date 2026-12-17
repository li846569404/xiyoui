<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>异常帮助</span>
        <h1>打印异常排查</h1>
        <p>常见离线、缺纸、端口占用、模板错误和打印助手离线问题的处理建议。</p>
      </div>
    </section>
    <section class="help-grid">
      <article v-for="item in helps" :key="item.title" class="printer-card">
        <DeviceStatusBadge :status="item.status" />
        <h2>{{ item.title }}</h2>
        <p>{{ item.desc }}</p>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';

const helps = [
  { title: '打印机离线', status: '离线', desc: '检查打印机电源、USB/网线连接、打印助手是否在线。' },
  { title: '缺纸', status: '异常', desc: '确认标签纸或小票纸安装方向正确，并重新执行测试打印。' },
  { title: '端口占用', status: '异常', desc: '关闭其他打印软件或重启打印助手后再试。' },
  { title: '模板错误', status: '异常', desc: '确认标签尺寸与模板尺寸一致，例如 40×30、50×30、60×40。' },
  { title: '打印助手离线', status: '离线', desc: '重新打开西野序打印助手，确认绑定码和门店一致。' }
];
</script>

<style scoped lang="scss">
@use './shared.scss';

.help-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 18px;

  h2 {
    margin: 14px 0 8px;
    color: #101828;
  }

  p {
    margin: 0;
    color: #667085;
    line-height: 1.7;
  }
}
</style>
