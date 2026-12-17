<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>测试打印</span>
        <h1>模拟标签 / 小票打印</h1>
        <p>选择设备和模板后模拟打印中、打印成功或打印失败状态。</p>
      </div>
    </section>
    <section class="test-grid">
      <div class="printer-card">
        <el-form label-position="top">
          <el-form-item label="打印设备">
            <el-select v-model="form.deviceId">
              <el-option v-for="item in printerDevices" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="测试类型">
            <el-radio-group v-model="form.type">
              <el-radio-button label="标签" />
              <el-radio-button label="小票" />
            </el-radio-group>
          </el-form-item>
          <el-form-item label="模板">
            <el-select v-model="form.template">
              <el-option label="标准服装标签 40×30" value="标准服装标签 40×30" />
              <el-option label="小票 80mm" value="小票 80mm" />
            </el-select>
          </el-form-item>
          <div class="actions">
            <el-button type="primary" @click="simulate('success')">模拟打印成功</el-button>
            <el-button type="danger" plain @click="simulate('fail')">模拟打印失败</el-button>
          </div>
        </el-form>
      </div>
      <div class="printer-card result-card">
        <span>打印状态</span>
        <strong>{{ printState }}</strong>
        <DeviceStatusBadge :status="printState" />
        <p v-if="failReason">失败原因：{{ failReason }}</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import DeviceStatusBadge from './components/DeviceStatusBadge.vue';
import { printerDevices } from './mock';

const route = useRoute();
const form = reactive({ deviceId: String(route.query.deviceId || printerDevices[0].id), type: route.query.type === 'receipt' ? '小票' : '标签', template: '标准服装标签 40×30' });
const printState = ref('待打印');
const failReason = ref('');
const simulate = (mode: 'success' | 'fail') => {
  printState.value = '打印中';
  failReason.value = '';
  window.setTimeout(() => {
    printState.value = mode === 'success' ? '打印成功' : '打印失败';
    failReason.value = mode === 'fail' ? '打印机离线 / 缺纸 / 端口占用 / 模板错误 / 打印助手离线' : '';
  }, 800);
};
</script>

<style scoped lang="scss">
@use './shared.scss';

.test-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 20px;
}

.result-card {
  align-content: center;

  span,
  p {
    color: #667085;
  }

  strong {
    color: #101828;
    font-size: 36px;
  }
}

@media (max-width: 900px) {
  .test-grid {
    grid-template-columns: 1fr;
  }
}
</style>
