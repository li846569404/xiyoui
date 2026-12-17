<template>
  <div class="printer-page">
    <section class="printer-hero">
      <div>
        <span>新增打印设备</span>
        <h1>添加标签机 / 小票机</h1>
        <p>配置连接方式、打印协议、纸张规格和默认设备。本阶段保存仅为 Mock。</p>
      </div>
    </section>
    <section class="printer-card form-card">
      <el-form label-position="top">
        <section class="form-grid">
          <el-form-item label="设备名称"><el-input v-model="form.name" /></el-form-item>
          <el-form-item label="设备类型"><el-select v-model="form.type"><el-option label="标签打印机" value="标签打印机" /><el-option label="小票打印机" value="小票打印机" /></el-select></el-form-item>
          <el-form-item label="连接方式"><el-select v-model="form.connection"><el-option v-for="item in connections" :key="item" :label="item" :value="item" /></el-select></el-form-item>
          <el-form-item label="所属门店"><el-select v-model="form.storeName"><el-option label="总店" value="总店" /><el-option label="银泰店" value="银泰店" /><el-option label="湖滨店" value="湖滨店" /></el-select></el-form-item>
          <el-form-item label="打印协议"><el-select v-model="form.protocol"><el-option v-for="item in protocols" :key="item" :label="item" :value="item" /></el-select></el-form-item>
          <el-form-item label="IP 地址"><el-input v-model="form.ip" :disabled="!['网口', 'Wi-Fi'].includes(form.connection)" /></el-form-item>
          <el-form-item label="端口号"><el-input v-model="form.port" :disabled="!['网口', 'Wi-Fi'].includes(form.connection)" /></el-form-item>
          <el-form-item label="纸张规格"><el-select v-model="form.paper"><el-option v-for="item in papers" :key="item" :label="item" :value="item" /></el-select></el-form-item>
        </section>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="3" /></el-form-item>
        <el-checkbox v-model="form.isDefault">设为默认设备</el-checkbox>
        <div class="actions footer-actions">
          <el-button @click="router.back()">取消</el-button>
          <el-button type="primary" @click="submit">保存 Mock</el-button>
        </div>
      </el-form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import type { PrinterConnection, PrinterDeviceType, PrinterProtocol } from './types';

const router = useRouter();
const connections: PrinterConnection[] = ['USB', '网口', 'Wi-Fi', '蓝牙', '云打印盒'];
const protocols: PrinterProtocol[] = ['TSPL', 'CPCL', 'ZPL', 'ESC/POS'];
const papers = ['标签 40×30', '标签 50×30', '标签 60×40', '小票 58mm', '小票 80mm'];
const form = reactive({ name: '', type: '标签打印机' as PrinterDeviceType, connection: 'USB' as PrinterConnection, storeName: '总店', protocol: 'TSPL' as PrinterProtocol, ip: '', port: '9100', paper: '标签 40×30', isDefault: false, remark: '' });
const submit = () => {
  ElMessage.success('打印设备已保存 Mock');
  router.push('/xiye/printer/list');
};
</script>

<style scoped lang="scss">
@use './shared.scss';

.form-card {
  max-width: 1080px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.footer-actions {
  margin-top: 18px;
  justify-content: flex-end;
}

@media (max-width: 900px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
