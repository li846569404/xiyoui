<template>
  <div class="platform-page">
    <PlatformPageHeader eyebrow="Menu Center" title="菜单管理" description="管理平台总后台与商户端的目录、菜单和按钮权限；当前仅为前端 Mock。">
      <template #actions>
        <el-button type="primary" @click="openDrawer()">新增菜单 Mock</el-button>
      </template>
    </PlatformPageHeader>

    <section class="filter-card menu-filter">
      <el-input v-model="query.keyword" clearable placeholder="菜单名称 / 权限标识">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.side" clearable placeholder="所属端">
        <el-option label="平台总后台" value="平台总后台" />
        <el-option label="商户端" value="商户端" />
      </el-select>
      <el-select v-model="query.type" clearable placeholder="菜单类型">
        <el-option label="目录" value="目录" />
        <el-option label="菜单" value="菜单" />
        <el-option label="按钮" value="按钮" />
      </el-select>
    </section>

    <section class="table-card desktop-table">
      <el-table :data="filteredMenus" class="clean-table" row-key="id">
        <el-table-column label="菜单名称" min-width="180">
          <template #default="{ row }">
            <div class="entity-cell">
              <strong>{{ row.name }}</strong>
              <span>{{ row.side }} · {{ row.type }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="路由地址" min-width="190" prop="routePath" />
        <el-table-column label="组件路径" min-width="260" prop="componentPath" />
        <el-table-column label="权限标识" min-width="210" prop="permission" />
        <el-table-column label="图标" width="100" prop="icon" />
        <el-table-column label="排序" width="80" prop="sort" />
        <el-table-column label="显示" width="90">
          <template #default="{ row }">{{ row.visible ? '显示' : '隐藏' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }"><PlatformStatusTag :status="row.status" /></template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <PlatformActionMenu primary-text="编辑" :items="menuActions(row.status)" @primary="openDrawer(row.id)" @command="mockAction" />
          </template>
        </el-table-column>
      </el-table>
      <PlatformEmptyState v-if="!filteredMenus.length" />
    </section>

    <section class="mobile-card-list">
      <article v-for="item in filteredMenus" :key="item.id" class="support-card">
        <div class="support-head">
          <div><strong>{{ item.name }}</strong><span>{{ item.side }} · {{ item.type }}</span></div>
          <PlatformStatusTag :status="item.status" />
        </div>
        <p>{{ item.routePath }} · {{ item.permission }}</p>
        <PlatformActionMenu primary-text="编辑" :items="menuActions(item.status)" @primary="openDrawer(item.id)" @command="mockAction" />
      </article>
    </section>

    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="460px" append-to-body>
      <el-form label-position="top">
        <el-form-item label="菜单名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="菜单类型">
          <el-select v-model="form.type">
            <el-option label="目录" value="目录" />
            <el-option label="菜单" value="菜单" />
            <el-option label="按钮" value="按钮" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属端">
          <el-radio-group v-model="form.side">
            <el-radio-button label="平台总后台" />
            <el-radio-button label="商户端" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="路由地址"><el-input v-model="form.routePath" /></el-form-item>
        <el-form-item label="组件路径"><el-input v-model="form.componentPath" /></el-form-item>
        <el-form-item label="权限标识"><el-input v-model="form.permission" /></el-form-item>
        <el-form-item label="图标"><el-input v-model="form.icon" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="1" /></el-form-item>
        <el-form-item label="是否显示"><el-switch v-model="form.visible" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio-button label="启用" />
            <el-radio-button label="停用" />
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" @click="submitMenu">保存 Mock</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup name="XiyePlatformMenu" lang="ts">
import { ElMessage } from 'element-plus';
import PlatformActionMenu from '../components/PlatformActionMenu.vue';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';
import PlatformStatusTag from '../components/PlatformStatusTag.vue';
import { platformMenus } from '../mock';
import type { PlatformMenuRecord } from '../types';

const query = reactive({ keyword: '', side: '' as PlatformMenuRecord['side'] | '', type: '' as PlatformMenuRecord['type'] | '' });
const drawerVisible = ref(false);
const drawerTitle = ref('新增菜单 Mock');
const form = reactive<PlatformMenuRecord>({ id: '', name: '', type: '菜单', side: '商户端', routePath: '', componentPath: '', permission: '', icon: 'menu', sort: 1, visible: true, status: '启用' });
const filteredMenus = computed(() =>
  platformMenus.filter((item) => {
    const keyword = query.keyword.trim();
    const matchKeyword = !keyword || [item.name, item.permission].some((value) => value.includes(keyword));
    return matchKeyword && (!query.side || item.side === query.side) && (!query.type || item.type === query.type);
  })
);
const menuActions = (status: PlatformMenuRecord['status']) => [
  { label: status === '启用' ? '停用 Mock' : '启用 Mock', command: status === '启用' ? '停用' : '启用' },
  { label: '调整排序 Mock', command: '调整排序' },
  { label: '删除菜单 Mock', command: '删除菜单', divided: true }
];
const openDrawer = (id?: string) => {
  const current = platformMenus.find((item) => item.id === id);
  drawerTitle.value = current ? '编辑菜单 Mock' : '新增菜单 Mock';
  Object.assign(form, current || { id: '', name: '', type: '菜单', side: '商户端', routePath: '', componentPath: '', permission: '', icon: 'menu', sort: 1, visible: true, status: '启用' });
  drawerVisible.value = true;
};
const mockAction = (name: string) => ElMessage.success(`${name} 已触发`);
const submitMenu = () => {
  ElMessage.success('菜单配置已保存 Mock');
  drawerVisible.value = false;
};
</script>

<style scoped lang="scss">
@use '../shared-page.scss';

.menu-filter {
  grid-template-columns: minmax(260px, 1fr) 180px 160px;
}

.support-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid #e4e7ec;
  border-radius: 24px;
  box-shadow: 0 14px 34px rgb(15 23 42 / 7%);

  p {
    margin: 0;
    color: #667085;
  }
}

.support-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #667085;
  }
}

@media (max-width: 980px) {
  .menu-filter {
    grid-template-columns: 1fr;
  }
}
</style>
