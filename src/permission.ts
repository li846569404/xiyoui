import { to as tos } from 'await-to-js';
import { ElMessage } from 'element-plus/es';
import * as NProgressModule from 'nprogress';
import 'nprogress/nprogress.css';
import { usePermissionStore } from '@/store/modules/permission';
import { useSettingsStore } from '@/store/modules/settings';
import { useUserStore } from '@/store/modules/user';
import { getToken } from '@/utils/auth';
import { isHandledRequestError, isRelogin } from '@/utils/request';
import { isHttp, isPathMatch } from '@/utils/validate';
import router from './router';

const NProgress = ('default' in NProgressModule ? NProgressModule.default : NProgressModule) as typeof NProgressModule;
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

NProgress.configure({ showSpinner: false });
const whiteList = ['/login', '/merchant-login', '/register', '/social-callback', '/register*', '/register/*'];

const isWhiteList = (path: string) => {
  return whiteList.some(pattern => isPathMatch(pattern, path));
};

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
  return !isSuperAdminUser() && (hasMerchantRole() || hasMerchantBusinessPermission() || hasMerchantRouteMarker());
};

const hasPlatformBusinessPermission = () => {
  const permissions = useUserStore().permissions || [];
  return permissions.includes('*:*:*') || permissions.some(permission => permission.startsWith('xiye:platform'));
};

const routeText = (route: any) => {
  const metaTitle = typeof route.meta?.title === 'string' ? route.meta.title : '';
  return `${route.path || ''} ${String(route.name || '')} ${metaTitle}`;
};

const hasRouteMarker = (routes: any[], side: 'platform' | 'merchant'): boolean => {
  return routes.some((route) => {
    const text = routeText(route);
    const matched = side === 'platform'
      ? /xiye-platform|xiyo-platform|(?:OOTD|西野序)平台|平台商户/.test(text)
      : /(^|\/)(xiye|xiyo-merchant)|(?:OOTD|西野序)商户端|商户端权限/.test(text);
    return matched || (route.children?.length ? hasRouteMarker(route.children, side) : false);
  });
};

const hasPlatformRouteMarker = () => {
  return hasRouteMarker(usePermissionStore().getSidebarRoutes() || [], 'platform');
};

const hasMerchantRouteMarker = () => {
  return hasRouteMarker(usePermissionStore().getSidebarRoutes() || [], 'merchant');
};

const isPlatformPortalUser = () => {
  return isSuperAdminUser() || hasPlatformBusinessPermission() || hasPlatformRouteMarker();
};

const hasRouteAccess = (to: any) => {
  const roles = useUserStore().roles || [];
  const permissions = useUserStore().permissions || [];
  return to.matched.every((record: any) => {
    const recordRoles = record.meta?.roles || record.roles || [];
    const recordPerms = record.meta?.permissions || record.permissions || [];
    const rolePass = !recordRoles.length || recordRoles.some((role: string) => roles.includes(role) || roles.includes('admin'));
    const permPass = !recordPerms.length || recordPerms.some((perm: string) => permissions.includes('*:*:*') || permissions.includes(perm));
    if (!rolePass || !permPass) return false;
    if (typeof record.path === 'string' && record.path.startsWith('/xiye-platform')) {
      return isPlatformPortalUser();
    }
    if (typeof record.path === 'string' && record.path.startsWith('/xiye')) {
      return isMerchantPortalUser();
    }
    return true;
  });
};

const isMerchantPath = (path: string) => {
  return path.startsWith('/xiye') && !path.startsWith('/xiye-platform');
};

const getLoginPathByTarget = (path: string) => {
  if (path === '/merchant-login' || isMerchantPath(path)) {
    return '/merchant-login';
  }
  return '/login';
};

const isEntryFallbackPath = (path: string) => {
  return path === '/' || path === '/index' || path === '/401';
};

const getPortalEntryPath = () => {
  if (isMerchantPortalUser()) {
    return '/xiye/dashboard';
  }
  if (isPlatformPortalUser()) {
    return '/xiye-platform/dashboard';
  }
  return '/index';
};

router.beforeEach(async (to, from) => {
  NProgress.start();
  if (getToken()) {
    to.meta.title && useSettingsStore().setTitle(to.meta.title as string);
    /* has token*/
    if (to.path === '/login' || to.path === '/merchant-login') {
      NProgress.done();
      return { path: getPortalEntryPath(), replace: true };
    } else if (isWhiteList(to.path)) {
      return true;
    } else {
      if (useUserStore().roles.length === 0) {
        isRelogin.show = true;
        // 判断当前用户是否已拉取完user_info信息
        const [err] = await tos(useUserStore().getInfo());
        if (err) {
          await useUserStore().logout();
          if (!isHandledRequestError(err)) {
            ElMessage.error(err instanceof Error ? err.message : String(err));
          }
          return { path: '/' };
        } else {
          isRelogin.show = false;
          const accessRoutes = await usePermissionStore().generateRoutes();
          // 根据roles权限生成可访问的路由表
          accessRoutes.forEach(route => {
            if (!isHttp(route.path)) {
              router.addRoute(route); // 动态添加可访问路由表
            }
          });
          if (isEntryFallbackPath(to.path)) {
            return { path: getPortalEntryPath(), replace: true };
          }
          if (isSuperAdminUser() && isMerchantPath(to.path)) {
            return { path: '/xiye-platform/dashboard', replace: true };
          }
          if ((to.path.startsWith('/xiye') || to.path.startsWith('/xiye-platform')) && !hasRouteAccess(to)) {
            return { path: '/401', replace: true };
          }
          // hack方法 确保addRoutes已完成
          return {
            path: to.path,
            replace: true,
            params: to.params,
            query: to.query,
            hash: to.hash,
            name: to.name as string
          };
        }
      } else {
        if (isEntryFallbackPath(to.path)) {
          return { path: getPortalEntryPath(), replace: true };
        }
        if (isSuperAdminUser() && isMerchantPath(to.path)) {
          return { path: '/xiye-platform/dashboard', replace: true };
        }
        if ((to.path.startsWith('/xiye') || to.path.startsWith('/xiye-platform')) && !hasRouteAccess(to)) {
          return { path: '/401', replace: true };
        }
        return true;
      }
    }
  } else {
    // 没有token
    if (isWhiteList(to.path)) {
      // 在免登录白名单，直接进入
      return true;
    } else {
      const redirect = encodeURIComponent(to.fullPath || '/');
      const loginPath = getLoginPathByTarget(to.path);
      NProgress.done();
      return `${loginPath}?redirect=${redirect}`; // 否则全部重定向到登录页
    }
  }
});

router.beforeResolve((to) => {
  if ((to.path.startsWith('/xiye') || to.path.startsWith('/xiye-platform')) && !hasRouteAccess(to)) {
    return { path: '/401', replace: true };
  }
  return true;
});

router.afterEach(() => {
  NProgress.done();
});
