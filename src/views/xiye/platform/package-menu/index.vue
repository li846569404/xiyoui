<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Plan Menu" title="套餐菜单配置" description="配置不同套餐可见的商户端菜单与功能权益，当前仅为前端 Mock。">
      <template #actions>
        <el-button type="primary" @click="saveConfig">保存配置 Mock</el-button>
      </template>
    </PlatformPageHeader>

    <section class="content-card">
      <div class="card-title">
        <div>
          <h2>选择套餐</h2>
          <p>切换套餐后查看并调整可用菜单与功能。</p>
        </div>
      </div>
      <el-segmented v-model="selectedPackage" :options="packageNames" />
    </section>

    <section class="config-grid">
      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>可用菜单</h2>
            <p>控制商户端左侧菜单入口。</p>
          </div>
        </div>
        <el-checkbox-group v-model="selectedConfig.menus" class="menu-check-grid">
          <el-checkbox v-for="item in merchantMenus" :key="item" :label="item" border />
        </el-checkbox-group>
      </div>

      <div class="content-card">
        <div class="card-title">
          <div>
            <h2>功能权限</h2>
            <p>控制套餐可用能力，后续接后端后映射到真实权益。</p>
          </div>
        </div>
        <section class="feature-grid">
          <article v-for="item in featureOptions" :key="item.key" class="feature-card" :class="{ enabled: selectedConfig.features[item.key] }" @click="selectedConfig.features[item.key] = !selectedConfig.features[item.key]">
            <div>
              <strong>{{ item.label }}</strong>
              <span>{{ selectedConfig.features[item.key] ? '已开启' : '未开启' }}</span>
            </div>
            <el-switch v-model="selectedConfig.features[item.key]" @click.stop />
          </article>
        </section>
      </div>
    </section>
  </div>
</template>

<script setup name="XiyePlatformPackageMenu" lang="ts">
import { ElMessage } from 'element-plus';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import { packageMenuConfigs } from '../mock';

const packageNames = packageMenuConfigs.map((item) => item.packageName);
const selectedPackage = ref(packageNames[2]);
const merchantMenus = ['工作台', 'AI 入库', '商品库存', '标签打印', '收银台', '销售订单', '盘点管理', '套餐中心', '员工管理', '打印设备'];
const featureOptions = [
  { key: 'aiInbound', label: 'AI 入库' },
  { key: 'labelPrint', label: '标签打印' },
  { key: 'cashier', label: '扫码收银' },
  { key: 'inventory', label: '盘点管理' },
  { key: 'multiStore', label: '多门店' },
  { key: 'staffManagement', label: '员工管理' },
  { key: 'dataExport', label: '数据导出' },
  { key: 'advancedReport', label: '高级报表' },
  { key: 'printHelper', label: '打印助手' }
];
const selectedConfig = computed(() => packageMenuConfigs.find((item) => item.packageName === selectedPackage.value) || packageMenuConfigs[0]);
const saveConfig = () => ElMessage.success(`${selectedPackage.value} 菜单权益配置已保存 Mock`);
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.config-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 20px;
}

.menu-check-grid,
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.menu-check-grid :deep(.el-checkbox) {
  height: 44px;
  margin: 0;
  border-radius: 14px;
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

@media (max-width: 980px) {
  .config-grid {
    grid-template-columns: 1fr;
  }
}
</style>
