<template>
  <div class="form-page">
    <section class="form-card">
      <p>开通套餐 Mock</p>
      <h1>{{ merchant.name }}</h1>
      <el-alert title="本页只模拟平台开通流程，不会生成真实 SaaS 订单。" type="info" :closable="false" show-icon />
      <el-form label-position="top" class="open-form">
        <section class="form-section">
          <div class="form-section-title">
            <h2>套餐与时长</h2>
            <span>选择商户本次开通或续费的 SaaS 套餐。</span>
          </div>
          <el-form-item label="选择套餐">
            <el-select v-model="planId">
              <el-option v-for="item in packages" :key="item.id" :label="`${item.name} · ${item.price ? `¥${item.price}/年` : '免费'}`" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="开通时长">
            <el-select v-model="duration">
              <el-option label="1 年" value="1 年" />
              <el-option label="2 年" value="2 年" />
            </el-select>
          </el-form-item>
        </section>
        <section class="form-section">
          <div class="form-section-title">
            <h2>备注</h2>
            <span>记录销售、客服或财务侧说明。</span>
          </div>
          <el-form-item label="备注"><el-input v-model="remark" type="textarea" :rows="3" /></el-form-item>
        </section>
        <div class="fixed-actions">
          <el-button @click="router.back()">取消</el-button>
          <el-button type="primary" size="large" @click="submit">确认开通 Mock</el-button>
        </div>
      </el-form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { merchants, packages } from '../mock';

const route = useRoute();
const router = useRouter();
const merchant = computed(() => merchants.find((item) => item.id === route.params.merchantId) || merchants[0]).value;
const planId = ref('pkg-professional');
const duration = ref('1 年');
const remark = ref('');
const submit = () => {
  ElMessage.success(`${merchant.name} 已模拟开通套餐`);
  router.push(`/xiye-platform/merchant/detail/${merchant.id}`);
};
</script>

<style scoped lang="scss">
@use './form-page.scss';

.open-form {
  margin-top: 18px;
}
</style>
