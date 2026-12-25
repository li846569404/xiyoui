<template>
  <div v-if="!item.hidden">
    <template
      v-if="
        hasOneShowingChild(item, item.children) &&
        (!onlyOneChild.children || onlyOneChild.noShowingChildren) &&
        !item.alwaysShow
      "
    >
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path, onlyOneChild.query)">
        <el-menu-item :index="resolvePath(onlyOneChild.path)" :class="{ 'submenu-title-noDropdown': !isNest }">
          <el-icon v-if="businessIcon"><component :is="businessIcon" /></el-icon>
          <svg-icon v-else :icon-class="onlyOneChild.meta.icon || (item.meta && item.meta.icon)" />
          <template #title>
            <span class="menu-title" :title="hasTitle(onlyOneChild.meta.title)">{{ onlyOneChild.meta.title }}</span>
          </template>
        </el-menu-item>
      </app-link>
    </template>

    <el-sub-menu
      v-else
      ref="subMenu"
      :index="resolvePath(item.path)"
      :popper-offset="isNest ? 4 : 12"
      :popper-class="popperClass"
      teleported
    >
      <template v-if="item.meta" #title>
        <el-icon v-if="businessIcon"><component :is="businessIcon" /></el-icon>
        <svg-icon v-else :icon-class="item.meta ? item.meta.icon : ''" />
        <span class="menu-title" :title="hasTitle(item.meta?.title)">{{ item.meta?.title }}</span>
      </template>

      <sidebar-item
        v-for="(child, index) in item.children"
        :key="child.path + index"
        :is-nest="true"
        :item="child"
        :popper-class="popperClass"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script setup lang="ts">
import {
  Box,
  Checked,
  Collection,
  CreditCard,
  Cpu,
  Files,
  DataLine,
  Document,
  DocumentAdd,
  Goods,
  Grid,
  List,
  MagicStick,
  Medal,
  Menu,
  Money,
  OfficeBuilding,
  Picture,
  Present,
  PriceTag,
  Printer,
  SetUp,
  Setting,
  Shop,
  Tickets,
  Upload,
  User
} from '@element-plus/icons-vue';
import { RouteRecordRaw } from 'vue-router';
import { getNormalPath } from '@/utils/ruoyi';
import { isExternal } from '@/utils/validate';
import AppLink from './Link.vue';

const props = defineProps({
  item: {
    type: Object as PropType<RouteRecordRaw>,
    required: true
  },
  isNest: {
    type: Boolean,
    default: false
  },
  basePath: {
    type: String,
    default: ''
  },
  popperClass: {
    type: String,
    default: ''
  }
});

const businessIcon = computed(() => {
  if (props.basePath.startsWith('/xiye-platform/material/')) {
    const icons = {
      pose: Picture,
      outfit: Goods,
      styling: MagicStick,
      plans: Collection,
      dictionary: Collection,
      generation: MagicStick,
      review: Checked,
      imports: Upload
    };
    return icons[props.basePath.split('/')[3] as keyof typeof icons] || Grid;
  }
  if (props.basePath === '/xiye-platform') return Shop;
  if (props.basePath.startsWith('/xiye-platform/')) {
    const icons = {
      dashboard: DataLine,
      merchant: Shop,
      package: Present,
      benefit: Medal,
      'ai-quota': MagicStick,
      store: OfficeBuilding,
      staff: User,
      'print-helper': Printer,
      'saas-order': Money,
      operlog: Document,
      menu: Menu,
      'package-menu': SetUp,
      config: Setting,
      'ai-config': Cpu,
      material: Files,
      review: Checked,
      settings: Setting
    };
    return icons[props.basePath.split('/')[2] as keyof typeof icons] || Grid;
  }
  if (!props.basePath.startsWith('/xiye/')) return;
  const icons = {
    dashboard: Grid,
    cashier: CreditCard,
    'ai-inbound': DocumentAdd,
    goods: Box,
    label: PriceTag,
    order: Tickets,
    inventory: List,
    plan: Present,
    store: OfficeBuilding,
    staff: User,
    printer: Printer,
    shop: OfficeBuilding
  };
  return icons[props.basePath.split('/')[2] as keyof typeof icons] || Goods;
});

const onlyOneChild = ref<any>({});

const hasOneShowingChild = (parent: RouteRecordRaw, children?: RouteRecordRaw[]) => {
  if (!children) {
    children = [];
  }
  const showingChildren = children.filter(item => {
    if (item.hidden) {
      return false;
    }
    onlyOneChild.value = item;
    return true;
  });

  // When there is only one child router, the child router is displayed by default
  if (showingChildren.length === 1) {
    return true;
  }

  // Show parent if there are no child router to display
  if (showingChildren.length === 0) {
    onlyOneChild.value = { ...parent, path: '', noShowingChildren: true };
    return true;
  }

  return false;
};

const resolvePath = (routePath: string, routeQuery?: string): any => {
  if (isExternal(routePath)) {
    return routePath;
  }
  if (isExternal(props.basePath as string)) {
    return props.basePath;
  }
  if (routeQuery) {
    const query = JSON.parse(routeQuery);
    return {
      path: getNormalPath(props.basePath + '/' + routePath),
      query: query
    };
  }
  return getNormalPath(props.basePath + '/' + routePath);
};

const hasTitle = (title: string | undefined): string => {
  if (!title || title.length <= 5) {
    return '';
  }
  return title;
};
</script>

<style scoped lang="scss">
.el-menu-item .el-icon,
.el-sub-menu__title .el-icon {
  flex-shrink: 0;
  width: 17px;
  height: 17px;
  margin-right: 12px;
  font-size: 17px;
  vertical-align: middle;
}
</style>
