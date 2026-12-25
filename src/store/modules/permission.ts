import type { RouteRecordRaw } from 'vue-router';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getRouters } from '@/api/menu';
import ParentView from '@/components/ParentView/index.vue';
import InnerLink from '@/layout/components/InnerLink/index.vue';
import Layout from '@/layout/index.vue';
import auth from '@/plugins/auth';
import router, { constantRoutes, dynamicRoutes } from '@/router';
import store from '@/store';
import { useUserStore } from '@/store/modules/user';
import { createCustomNameComponent } from '@/utils/createCustomNameComponent';

// 匹配views里面所有的.vue文件，预建查找表避免每次 O(n) 扫描
const modules = import.meta.glob('./../../views/**/*.vue');
const viewModuleMap = new Map<string, () => Promise<any>>();
for (const path in modules) {
  const viewsIndex = path.indexOf('/views/');
  if (viewsIndex === -1) continue;
  const dir = path.substring(viewsIndex + 7, path.lastIndexOf('.vue'));
  viewModuleMap.set(dir, modules[path] as () => Promise<any>);
}
const platformRouteMarker = ref(false);
const merchantRouteMarker = ref(false);

export const usePermissionStore = defineStore('permission', () => {
  const routes = ref<RouteRecordRaw[]>([]);
  const addRoutes = ref<RouteRecordRaw[]>([]);
  const defaultRoutes = ref<RouteRecordRaw[]>([]);
  const topbarRouters = ref<RouteRecordRaw[]>([]);
  const sidebarRouters = ref<RouteRecordRaw[]>([]);

  const getRoutes = (): RouteRecordRaw[] => {
    return routes.value as RouteRecordRaw[];
  };
  const getDefaultRoutes = (): RouteRecordRaw[] => {
    return defaultRoutes.value as RouteRecordRaw[];
  };
  const getSidebarRoutes = (): RouteRecordRaw[] => {
    return sidebarRouters.value as RouteRecordRaw[];
  };
  const getTopbarRoutes = (): RouteRecordRaw[] => {
    return topbarRouters.value as RouteRecordRaw[];
  };

  const setRoutes = (newRoutes: RouteRecordRaw[]): void => {
    addRoutes.value = newRoutes;
    routes.value = getVisibleConstantRoutes().concat(newRoutes);
  };
  const setDefaultRoutes = (routes: RouteRecordRaw[]): void => {
    defaultRoutes.value = getDefaultStaticRoutes().concat(routes);
  };
  const setTopbarRoutes = (routes: RouteRecordRaw[]): void => {
    topbarRouters.value = routes;
  };
  const setSidebarRouters = (routes: RouteRecordRaw[]): void => {
    sidebarRouters.value = routes;
  };
  const generateRoutes = async (): Promise<RouteRecordRaw[]> => {
    const res = await getRouters();
    const data = Array.isArray(res.data) ? res.data : [];
    platformRouteMarker.value = hasRouteMarker(data, 'platform');
    merchantRouteMarker.value = hasRouteMarker(data, 'merchant');
    const routeData = isPlatformPortalUser() || isMerchantPortalUser() ? [] : data;
    const sdata = structuredClone(routeData);
    const rdata = structuredClone(routeData);
    const defaultData = structuredClone(routeData);
    const sidebarRoutes = filterAsyncRouter(sdata);
    const rewriteRoutes = filterAsyncRouter(rdata, undefined, true);
    const dynamicDefaultRoutes = filterAsyncRouter(defaultData);
    const asyncRoutes = filterDynamicRoutes(dynamicRoutes);
    const visibleStaticRoutes = getVisibleConstantRoutes();
    const sidebarStaticRoutes = getSidebarStaticRoutes();
    const topbarStaticRoutes = getTopbarStaticRoutes();
    asyncRoutes.forEach(route => {
      router.addRoute(route);
    });
    setRoutes(rewriteRoutes);
    setSidebarRouters(sidebarStaticRoutes.concat(sidebarRoutes));
    defaultRoutes.value = sidebarStaticRoutes.concat(sidebarRoutes);
    setTopbarRoutes(topbarStaticRoutes.concat(dynamicDefaultRoutes));
    // 路由name重复检查
    duplicateRouteChecker(asyncRoutes, sidebarRoutes);
    return rewriteRoutes;
  };

  /**
   * 遍历后台传来的路由字符串，转换为组件对象
   * @param asyncRouterMap 后台传来的路由字符串
   * @param lastRouter 上一级路由
   * @param type 是否是重写路由
   */
  const filterAsyncRouter = (
    asyncRouterMap: RouteRecordRaw[],
    lastRouter?: RouteRecordRaw,
    type = false
  ): RouteRecordRaw[] => {
    return asyncRouterMap.filter(route => {
      route.path = normalizeTopLevelRoutePath(route.path, lastRouter);
      if (!hasPortalRouteAccess(route, getRouteFullPath(route.path, lastRouter))) {
        return false;
      }
      if (type && route.children) {
        route.children = filterChildren(route.children, undefined);
      }
      // Layout ParentView 组件特殊处理
      if (route.component?.toString() === 'Layout') {
        route.component = Layout;
      } else if (route.component?.toString() === 'ParentView') {
        route.component = ParentView;
      } else if (route.component?.toString() === 'InnerLink') {
        route.component = InnerLink;
      } else {
        route.component = loadView(route.component, route.name as string);
      }
      if (route.children != null && route.children && route.children.length) {
        route.children = filterAsyncRouter(route.children, route, type);
      } else {
        delete route.children;
        delete route.redirect;
      }
      return true;
    });
  };
  const filterChildren = (childrenMap: RouteRecordRaw[], lastRouter?: RouteRecordRaw): RouteRecordRaw[] => {
    let children: RouteRecordRaw[] = [];
    childrenMap.forEach(el => {
      el.path = lastRouter ? lastRouter.path + '/' + el.path : el.path;
      if (el.children && el.children.length && el.component?.toString() === 'ParentView') {
        children = children.concat(filterChildren(el.children, el));
      } else {
        children.push(el);
      }
    });
    return children;
  };
  return {
    routes,
    topbarRouters,
    sidebarRouters,
    defaultRoutes,

    getRoutes,
    getDefaultRoutes,
    getSidebarRoutes,
    getTopbarRoutes,

    setRoutes,
    generateRoutes,
    setSidebarRouters
  };
});

const merchantRoleKeys = [
  'xiyo_owner',
  'xiyo_manager',
  'xiyo_cashier',
  'xiyo_warehouse',
  'xiyo_staff',
  'xiyo_clerk',
  'merchant_owner',
  'merchant_manager',
  'merchant_cashier',
  'merchant_stock',
  'merchant_staff'
];

const hasMerchantRole = () => {
  const roles = useUserStore().roles || [];
  return roles.some(role => merchantRoleKeys.includes(role));
};

const hasMerchantBusinessPermission = () => {
  const permissions = useUserStore().permissions || [];
  return permissions.some(permission => permission.startsWith('xiye:') && !permission.startsWith('xiye:platform'));
};

const isSuperAdminUser = () => {
  const userStore = useUserStore();
  const roles = userStore.roles || [];
  const permissions = userStore.permissions || [];
  return roles.includes('admin') || permissions.includes('*:*:*') || String(userStore.userId) === '1';
};

const isMerchantPortalUser = () => {
  return !isSuperAdminUser() && (hasMerchantRole() || hasMerchantBusinessPermission() || merchantRouteMarker.value);
};

const hasPlatformBusinessPermission = () => {
  const permissions = useUserStore().permissions || [];
  return permissions.includes('*:*:*') || permissions.some(permission => permission.startsWith('xiye:platform'));
};

const isPlatformPortalUser = () => {
  return isSuperAdminUser() || hasPlatformBusinessPermission() || platformRouteMarker.value;
};

const hasRouteMarker = (routes: RouteRecordRaw[], side: 'platform' | 'merchant'): boolean => {
  const routeText = (route: RouteRecordRaw) => {
    const metaTitle = typeof route.meta?.title === 'string' ? route.meta.title : '';
    return `${route.path || ''} ${String(route.name || '')} ${metaTitle}`;
  };
  return routes.some((route) => {
    const text = routeText(route);
    const matched = side === 'platform'
      ? /xiye-platform|xiyo-platform|(?:OOTD|西野序)平台|平台商户/.test(text)
      : /(^|\/)(xiye|xiyo-merchant)|(?:OOTD|西野序)商户端|商户端权限/.test(text);
    return matched || (route.children?.length ? hasRouteMarker(route.children, side) : false);
  });
};

const hasRouteAccess = (route: RouteRecordRaw): boolean => {
  if (!hasPortalRouteAccess(route, route.path)) {
    return false;
  }
  if (route.permissions && route.permissions.length > 0 && !auth.hasPermiOr(route.permissions)) {
    return false;
  }
  if (route.roles && route.roles.length > 0 && !auth.hasRoleOr(route.roles)) {
    return false;
  }
  return true;
};

const isPlatformRoute = (route: RouteRecordRaw, fullPath: string) => {
  return fullPath.startsWith('/xiye-platform') || hasSingleRouteMarker(route, 'platform');
};

const isMerchantRoute = (route: RouteRecordRaw, fullPath: string) => {
  return (fullPath.startsWith('/xiye') && !fullPath.startsWith('/xiye-platform')) || hasSingleRouteMarker(route, 'merchant');
};

const hasPortalRouteAccess = (route: RouteRecordRaw, fullPath: string) => {
  if (isPlatformRoute(route, fullPath)) {
    return isPlatformPortalUser();
  }
  if (isMerchantRoute(route, fullPath)) {
    return isMerchantPortalUser();
  }
  return true;
};

const hasSingleRouteMarker = (route: RouteRecordRaw, side: 'platform' | 'merchant') => {
  const metaTitle = typeof route.meta?.title === 'string' ? route.meta.title : '';
  const text = `${route.path || ''} ${String(route.name || '')} ${metaTitle}`;
  return side === 'platform'
    ? /xiye-platform|xiyo-platform|(?:OOTD|西野序)平台|平台商户/.test(text)
    : /(^|\/)(xiye|xiyo-merchant)|(?:OOTD|西野序)商户端|商户端权限/.test(text);
};

const cloneAndNormalizeRoute = (route: RouteRecordRaw, parentPath = ''): RouteRecordRaw | null => {
  if (!hasRouteAccess(route)) {
    return null;
  }
  const currentPath = !parentPath
    ? normalizeTopLevelRoutePath(route.path)
    : route.path.startsWith('/')
      ? route.path
      : `${parentPath}/${route.path}`.replace(/\/+/g, '/');
  const normalized: RouteRecordRaw = {
    ...route,
    path: currentPath
  };
  if (route.children?.length) {
    const children = route.children
      .map((child) => cloneAndNormalizeRoute(child, currentPath))
      .filter(Boolean) as RouteRecordRaw[];
    if (children.length > 0) {
      normalized.children = children;
    } else {
      delete normalized.children;
    }
  }
  return normalized;
};

const normalizeTopLevelRoutePath = (path: string, parentRoute?: RouteRecordRaw) => {
  if (parentRoute || !path || path.startsWith('/') || /^https?:\/\//.test(path)) {
    return path;
  }
  return `/${path}`.replace(/\/+/g, '/');
};

const getRouteFullPath = (path: string, parentRoute?: RouteRecordRaw) => {
  if (!parentRoute || path.startsWith('/') || /^https?:\/\//.test(path)) {
    return path;
  }
  return `${parentRoute.path}/${path}`.replace(/\/+/g, '/');
};

const filterStaticRoutes = (routes: RouteRecordRaw[]) => {
  return routes
    .map((route) => cloneAndNormalizeRoute(route))
    .filter(Boolean) as RouteRecordRaw[];
};

const getVisibleConstantRoutes = () => filterStaticRoutes(constantRoutes);

const getDefaultStaticRoutes = () => {
  const routes = getVisibleConstantRoutes();
  if (!isMerchantPortalUser()) {
    return routes.filter(route => route.path !== '/xiye');
  }
  return routes.filter(route => route.path !== '/xiye-platform' && route.path !== '/index' && route.path !== '');
};

const getStaticRouteChildren = (routes: RouteRecordRaw[], routePath: string) => {
  const parentRoute = routes.find(route => route.path === routePath);
  return (parentRoute?.children || [])
    .filter(route => !route.hidden)
    .map((item) => ({
      ...item,
      path: item.path.startsWith('/') ? item.path : `${routePath}/${item.path}`.replace(/\/+/g, '/')
    }));
};

const getSidebarStaticRoutes = () => {
  const routes = getDefaultStaticRoutes();
  if (isPlatformPortalUser() && !isMerchantPortalUser()) {
    const remainRoutes = routes.filter(route => route.path !== '/xiye-platform');
    return remainRoutes.concat(getStaticRouteChildren(routes, '/xiye-platform'));
  }
  if (isMerchantPortalUser()) {
    const remainRoutes = routes.filter(route => route.path !== '/xiye');
    return remainRoutes.concat(getStaticRouteChildren(routes, '/xiye'));
  }
  return routes;
};

const getTopbarStaticRoutes = () => {
  const routes = getDefaultStaticRoutes();
  if (isPlatformPortalUser() && !isMerchantPortalUser()) {
    return getStaticRouteChildren(routes, '/xiye-platform');
  }
  if (isMerchantPortalUser()) {
    return getStaticRouteChildren(routes, '/xiye');
  }
  return routes;
};

// 动态路由遍历，验证是否具备权限
export const filterDynamicRoutes = (routes: RouteRecordRaw[]) => {
  const res: RouteRecordRaw[] = [];
  routes.forEach(route => {
    if (route.permissions) {
      if (auth.hasPermiOr(route.permissions)) {
        res.push(route);
      }
    } else if (route.roles) {
      if (auth.hasRoleOr(route.roles)) {
        res.push(route);
      }
    }
  });
  return res;
};

export const loadView = (view: any, name: string) => {
  const loader = viewModuleMap.get(view);
  if (loader) {
    return createCustomNameComponent(loader, { name });
  }
  return undefined;
};

// 非setup
export const usePermissionStoreHook = () => {
  return usePermissionStore(store);
};

interface Route {
  name?: string | symbol;
  path: string;
  children?: Route[];
}

/**
 * 检查路由name是否重复
 * @param localRoutes 本地路由
 * @param routes 动态路由
 */
function duplicateRouteChecker(localRoutes: Route[], routes: Route[]) {
  // 展平
  function flatRoutes(routes: Route[]) {
    const res: Route[] = [];
    routes.forEach(route => {
      if (route.children) {
        res.push(...flatRoutes(route.children));
      } else {
        res.push(route);
      }
    });
    return res;
  }

  const allRoutes = flatRoutes([...localRoutes, ...routes]);

  const nameList: string[] = [];
  allRoutes.forEach(route => {
    const name = route.name?.toString() ?? '';
    if (!name) return;
    if (nameList.includes(name)) {
      const message = `路由名称: [${name}] 重复, 会造成 404`;
      console.error(message);
      ElNotification({
        title: '路由名称重复',
        message,
        type: 'error'
      });
      return;
    }
    nameList.push(name);
  });
}
