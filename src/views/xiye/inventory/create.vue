<template>
  <div class="create-page">
    <section class="page-hero">
      <div>
        <p>新建盘点</p>
        <h1>选择范围并生成盘点单</h1>
        <span>本阶段只生成前端 Mock 盘点单，不影响真实库存。</span>
      </div>
    </section>

    <section class="form-card">
      <el-form label-position="top">
        <el-form-item label="盘点门店">
          <el-select v-model="form.storeName">
            <el-option v-for="store in inventoryStores" :key="store" :label="store" :value="store" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点范围">
          <el-segmented v-model="form.scope" :options="inventoryScopes" />
        </el-form-item>
        <el-form-item v-if="form.scope === '按分类'" label="商品分类">
          <el-select v-model="form.category">
            <el-option v-for="category in categories" :key="category" :label="category" :value="category" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.scope === '自定义商品'" label="自定义 SKU">
          <el-select v-model="form.customSkuIds" multiple filterable collapse-tags placeholder="选择要盘点的 SKU">
            <el-option v-for="item in inventorySkuSource" :key="item.id" :label="`${item.goodsName} ${item.color}/${item.size}`" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点方式">
          <el-segmented v-model="form.method" :options="inventoryMethods" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="例如月中抽盘、闭店盘点" />
        </el-form-item>
        <el-button type="primary" size="large" @click="createOrder">创建盘点单</el-button>
      </el-form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { buildInventoryOrder, inventorySkuSource, saveInventoryOrder } from './mock';
import { inventoryMethods, inventoryScopes, inventoryStores } from './utils';

const router = useRouter();
const categories = [...new Set(inventorySkuSource.map((item) => item.category))];

const form = reactive({
  storeName: '总店',
  scope: '全部商品',
  category: categories[0],
  customSkuIds: [] as string[],
  method: '扫码盘点',
  remark: ''
});

const createOrder = () => {
  if (form.scope === '自定义商品' && !form.customSkuIds.length) {
    ElMessage.warning('请选择自定义盘点商品');
    return;
  }
  if (form.method === '导入盘点表') {
    ElMessage.info('导入盘点表本阶段仅做入口提示，将按手动录入创建 Mock 单据');
  }
  const order = buildInventoryOrder(form);
  saveInventoryOrder(order);
  ElMessage.success(`${order.inventoryNo} 已创建`);
  router.push(form.method === '扫码盘点' ? `/xiye/inventory/scan/${order.id}` : `/xiye/inventory/edit/${order.id}`);
};
</script>

<style scoped lang="scss">
.create-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.page-hero,
.form-card {
  max-width: 920px;
  margin: 0 auto 18px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.page-hero {
  padding: 28px;

  p,
  span {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 8px 0;
    color: #101828;
  }
}

.form-card {
  padding: 26px;

  :deep(.el-select) {
    width: 100%;
  }
}
</style>
