<template>
  <div class="platform-page config-page">
    <PlatformPageHeader eyebrow="System Settings" title="SaaS 默认规则" description="配置试用、免费额度、默认规模、注册开关、升级开关和到期提醒规则；当前仅为前端 Mock。">
      <template #actions>
        <el-button icon="Setting" @click="router.push('/xiye-platform/ai-config')">AI接口配置</el-button>
        <el-button @click="ElMessage.info('已恢复默认 Mock')">恢复默认</el-button>
        <el-button type="primary" @click="ElMessage.success('系统配置已保存 Mock')">保存配置 Mock</el-button>
      </template>
    </PlatformPageHeader>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>默认开通规则</h2>
          <p>控制商户创建后的默认试用与资源额度。</p>
        </div>
      </div>
      <el-form label-position="top">
        <section class="config-grid">
          <el-form-item label="默认试用天数"><el-input-number v-model="form.trialDays" :min="1" /></el-form-item>
          <el-form-item label="默认免费版 AI 额度"><el-input-number v-model="form.freeAiQuota" :min="0" /></el-form-item>
          <el-form-item label="默认门店数量"><el-input-number v-model="form.storeLimit" :min="1" /></el-form-item>
          <el-form-item label="默认员工数量"><el-input-number v-model="form.staffLimit" :min="1" /></el-form-item>
        </section>
      </el-form>
    </section>

    <section class="panel-grid">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>平台开关</h2>
            <p>影响商户注册和套餐升级入口。</p>
          </div>
        </div>
        <section class="switch-grid">
          <article class="switch-card"><span>商户注册开关</span><el-switch v-model="form.registerEnabled" /></article>
          <article class="switch-card"><span>允许商户自助注册</span><el-switch v-model="form.selfRegister" /></article>
          <article class="switch-card"><span>允许商户自助升级套餐</span><el-switch v-model="form.selfUpgrade" /></article>
        </section>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>成本与版本 Mock</h2>
            <p>后续接真实配置中心。</p>
          </div>
        </div>
        <el-form label-position="top">
          <el-form-item label="AI 单次识别成本 Mock"><el-input v-model="form.aiCost" /></el-form-item>
          <el-form-item label="打印助手版本"><el-input v-model="form.printHelperVersion" /></el-form-item>
        </el-form>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>到期提醒规则</h2>
          <p>提醒平台客服、销售和商户老板。</p>
        </div>
      </div>
      <el-alert title="保存仅触发 Mock 提示，不会写入系统配置。" type="info" :closable="false" show-icon />
      <el-input v-model="form.expireRule" class="expire-rule" type="textarea" :rows="3" />
    </section>
  </div>
</template>

<script setup name="XiyePlatformConfig" lang="ts">
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const router = useRouter();

const form = reactive({ trialDays: 14, freeAiQuota: 50, storeLimit: 1, staffLimit: 2, aiCost: '¥0.02 / 次', printHelperVersion: 'v1.2.0', registerEnabled: true, selfRegister: true, selfUpgrade: false, expireRule: '到期前 30 / 15 / 7 / 1 天提醒商户与负责销售' });
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.config-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.switch-grid {
  display: grid;
  gap: 12px;
}

.switch-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 18px;

  span {
    color: #344054;
    font-weight: 600;
  }
}

.expire-rule {
  margin-top: 16px;
}

@media (max-width: 980px) {
  .config-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .config-grid {
    grid-template-columns: 1fr;
  }
}
</style>
