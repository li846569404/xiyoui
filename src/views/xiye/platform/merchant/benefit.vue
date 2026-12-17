<template>
  <div class="platform-page benefit-adjust-page">
    <PlatformPageHeader eyebrow="Benefit Control" :title="`${merchant.name} · 权益调整`" description="对比当前权益与调整后权益，平台运营可临时调整套餐、额度和功能开关。">
      <template #actions>
        <el-button @click="router.back()">取消</el-button>
        <el-button type="primary" @click="confirmVisible = true">提交调整</el-button>
      </template>
    </PlatformPageHeader>

    <section class="compare-grid">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>当前权益</h2>
            <p>{{ merchant.plan }} · {{ merchant.expireDate }} 到期</p>
          </div>
          <PlatformStatusTag :status="merchant.planStatus" />
        </div>
        <div class="benefit-list">
          <article v-for="item in currentBenefits" :key="item.label">
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </article>
        </div>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>调整后权益</h2>
            <p>差异字段会自动高亮</p>
          </div>
        </div>
        <el-form label-position="top">
          <section class="adjust-grid">
            <el-form-item label="目标套餐">
              <el-select v-model="form.plan">
                <el-option v-for="item in packages" :key="item.id" :label="item.name" :value="item.name" />
              </el-select>
            </el-form-item>
            <el-form-item label="到期时间">
              <el-date-picker v-model="form.expireDate" type="date" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="门店上限" :class="{ changed: form.storeLimit !== 5 }">
              <el-input-number v-model="form.storeLimit" :min="1" />
            </el-form-item>
            <el-form-item label="员工上限" :class="{ changed: form.staffLimit !== 10 }">
              <el-input-number v-model="form.staffLimit" :min="1" />
            </el-form-item>
            <el-form-item label="AI 识别额度" :class="{ changed: form.aiQuota !== merchant.aiTotal }">
              <el-input-number v-model="form.aiQuota" :min="0" :step="100" />
            </el-form-item>
            <el-form-item label="标签打印额度">
              <el-input v-model="form.labelQuota" />
            </el-form-item>
          </section>
        </el-form>
      </div>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>功能权益开关</h2>
          <p>关闭功能会影响商户端菜单和业务入口，当前仅 Mock 展示。</p>
        </div>
      </div>
      <section class="feature-card-grid">
        <article v-for="(label, key) in featureLabels" :key="key" class="feature-card" :class="{ enabled: features[key] }" @click="features[key] = !features[key]">
          <div>
            <strong>{{ label }}</strong>
            <span>{{ features[key] ? '已开启' : '已关闭' }}</span>
          </div>
          <el-switch v-model="features[key]" @click.stop />
        </article>
      </section>
    </section>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>调整说明</h2>
          <p>提交前需要填写原因，便于平台审计。</p>
        </div>
      </div>
      <el-alert title="本页只做前端 Mock，提交后不会写入真实商户权益。" type="info" :closable="false" show-icon />
      <el-form label-position="top" class="reason-form">
        <el-form-item label="调整原因">
          <el-input v-model="form.reason" type="textarea" :rows="3" placeholder="例如：客户续费升级、客服补偿、临时开通功能..." />
        </el-form-item>
        <el-checkbox v-model="form.notify">通知商户</el-checkbox>
      </el-form>
    </section>

    <el-dialog v-model="confirmVisible" title="确认提交权益调整" width="460px" append-to-body>
      <p class="confirm-copy">将为 {{ merchant.name }} 提交权益调整 Mock。请确认调整原因和额度变化已经核对。</p>
      <template #footer>
        <el-button @click="confirmVisible = false">返回修改</el-button>
        <el-button type="primary" @click="submit">确认提交 Mock</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { merchants, packages } from '../mock';
import { featureLabels } from '../utils';

const route = useRoute();
const router = useRouter();
const merchant = computed(() => merchants.find((item) => item.id === route.params.merchantId) || merchants[0]).value;
const form = reactive({ plan: merchant.plan, expireDate: merchant.expireDate, storeLimit: 5, staffLimit: 10, goodsLimit: '不限', aiQuota: merchant.aiTotal, labelQuota: '不限', effectiveDate: '2026-06-16', reason: '', notify: true });
const features = reactive<Record<string, boolean>>(Object.fromEntries(Object.keys(featureLabels).map((key) => [key, true])));
const confirmVisible = ref(false);
const currentBenefits = computed(() => [
  { label: '门店上限', value: `已用 ${merchant.stores} / 5` },
  { label: '员工上限', value: `已用 ${merchant.staff} / 10` },
  { label: 'AI 额度', value: `${merchant.aiRemain} / ${merchant.aiTotal}` },
  { label: '标签打印', value: '不限' }
]);
const submit = () => {
  confirmVisible.value = false;
  ElMessage.success('商户权益已模拟调整');
  router.push(`/xiye-platform/merchant/detail/${merchant.id}`);
};
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.compare-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 20px;
}

.benefit-list,
.adjust-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.benefit-list article {
  display: grid;
  gap: 6px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 18px;

  span {
    color: #667085;
  }

  strong {
    color: #101828;
    font-size: 18px;
  }
}

.changed {
  :deep(.el-input-number),
  :deep(.el-input__wrapper) {
    box-shadow: 0 0 0 1px #f79009 inset;
  }
}

.feature-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}

.feature-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  cursor: pointer;
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 20px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #667085;
  }

  &.enabled {
    background: #f4fbf7;
    border-color: #abefc6;
  }
}

.reason-form {
  margin-top: 18px;
}

.confirm-copy {
  margin: 0;
  color: #667085;
  line-height: 1.7;
}

@media (max-width: 980px) {
  .compare-grid,
  .benefit-list,
  .adjust-grid {
    grid-template-columns: 1fr;
  }
}
</style>
