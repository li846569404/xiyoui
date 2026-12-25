import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Layout from '@/layout/index.vue';

const merchantAllRoles = ['xiyo_owner', 'xiyo_manager', 'xiyo_cashier', 'xiyo_warehouse', 'xiyo_staff', 'xiyo_clerk'];
const merchantOpsRoles = ['xiyo_owner', 'xiyo_manager', 'xiyo_warehouse'];
const merchantSalesRoles = ['xiyo_owner', 'xiyo_manager', 'xiyo_cashier', 'xiyo_staff', 'xiyo_clerk'];
const merchantOwnerRoles = ['xiyo_owner'];

const materialPermissions = [
  'xiye:material:list',
  'xiye:stylingPlan:list',
  'xiye:material:dictionary',
  'xiye:material:generate',
  'xiye:material:import',
  'xiye:material:review'
];
const merchantPermissions = [
  'xiye:platformMerchant:list',
  'xiye:platformStore:list',
  'xiye:platform:staff:list',
  'xiye:platformPackage:list',
  'xiye:platformEntitlement:list',
  'xiye:platformAiQuota:list'
];
const settingsPermissions = [
  'xiye:platform:aiConfig:query',
  'xiye:wardrobeCategory:list',
  'xiye:cityRegion:list',
  'xiye:homeBanner:list',
  'system:user:list',
  'system:role:list',
  'monitor:operlog:list'
];

export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [{ path: '/redirect/:path(.*)', component: () => import('@/views/redirect/index.vue') }]
  },
  { path: '/social-callback', hidden: true, component: () => import('@/layout/components/SocialCallback/index.vue') },
  { path: '/login', component: () => import('@/views/login.vue'), hidden: true },
  { path: '/merchant-login', component: () => import('@/views/merchant-login.vue'), hidden: true },
  { path: '/register', component: () => import('@/views/register.vue'), hidden: true },
  { path: '/:pathMatch(.*)*', component: () => import('@/views/error/404.vue'), hidden: true },
  { path: '/401', component: () => import('@/views/error/401.vue'), hidden: true },
  {
    path: '',
    component: Layout,
    redirect: '/index',
    children: [{ path: '/index', redirect: '/xiye-platform/dashboard', hidden: true, meta: { title: '首页' } }]
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index.vue'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  },
  {
    path: '/xiye',
    component: Layout,
    hidden: true,
    redirect: '/xiye/dashboard',
    alwaysShow: true,
    name: 'Xiye',
    roles: merchantAllRoles,
    meta: { title: 'OOTD 商户后台', icon: 'shopping' },
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/xiye/dashboard/index.vue'),
        name: 'XiyeDashboard',
        roles: merchantAllRoles,
        meta: { title: '工作台', icon: 'dashboard' }
      },
      {
        path: 'cashier',
        component: () => import('@/views/xiye/cashier/index.vue'),
        name: 'XiyeCashier',
        roles: merchantSalesRoles,
        meta: { title: '收银', icon: 'money' }
      },
      {
        path: 'cashier/success/:orderId',
        component: () => import('@/views/xiye/cashier/success.vue'),
        name: 'XiyeCashierSuccess',
        hidden: true,
        roles: merchantSalesRoles,
        meta: { title: '收银成功', activeMenu: '/xiye/cashier' }
      },
      {
        path: 'cashier/receipt/:orderId',
        component: () => import('@/views/xiye/cashier/receipt.vue'),
        name: 'XiyeCashierReceipt',
        hidden: true,
        roles: merchantSalesRoles,
        meta: { title: '小票数据预览', activeMenu: '/xiye/cashier' }
      },
      {
        path: 'goods',
        component: () => import('@/views/xiye/goods/center.vue'),
        name: 'XiyeGoods',
        roles: merchantOpsRoles,
        meta: { title: '商品', icon: 'category', tab: 'list' }
      },
      ...[
        ['category', '商品分类'],
        ['stock', 'SKU 与库存'],
        ['flow', '库存流水'],
        ['warning', '库存预警']
      ].map(([tab, title]): RouteRecordRaw => ({
        path: `goods/${tab}`,
        component: () => import('@/views/xiye/goods/center.vue'),
        name: `XiyeGoods${tab}`,
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title, tab, activeMenu: '/xiye/goods' }
      })),
      {
        path: 'goods/ai-inbound',
        component: () => import('@/views/xiye/goods/center.vue'),
        name: 'XiyeGoodsAiInbound',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: 'AI 入库', tab: 'inbound', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/ai-history',
        component: () => import('@/views/xiye/goods/center.vue'),
        name: 'XiyeGoodsAiHistory',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: '识别历史', tab: 'history', activeMenu: '/xiye/goods' }
      },
      { path: 'ai-inbound', redirect: '/xiye/goods/ai-inbound', hidden: true },
      { path: 'ai-inbound/history', redirect: '/xiye/goods/ai-history', hidden: true },
      {
        path: 'ai-inbound/task/:taskId',
        component: () => import('@/views/xiye/ai-inbound/detail.vue'),
        name: 'XiyeAiInboundDetail',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: 'AI 识别详情', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/detail/:goodsId',
        component: () => import('@/views/xiye/goods/detail.vue'),
        name: 'XiyeGoodsDetail',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: '商品详情', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/add',
        component: () => import('@/views/xiye/goods/form.vue'),
        name: 'XiyeGoodsAdd',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: '新增商品', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/edit/:goodsId',
        component: () => import('@/views/xiye/goods/form.vue'),
        name: 'XiyeGoodsEdit',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: '编辑商品', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/sku/:goodsId',
        component: () => import('@/views/xiye/goods/sku.vue'),
        name: 'XiyeGoodsSku',
        hidden: true,
        roles: merchantOpsRoles,
        meta: { title: 'SKU 编辑', activeMenu: '/xiye/goods' }
      },
      {
        path: 'order',
        component: () => import('@/views/xiye/order/index.vue'),
        name: 'XiyeOrder',
        roles: merchantSalesRoles,
        meta: { title: '订单', icon: 'list' }
      },
      {
        path: 'order/detail/:orderId',
        component: () => import('@/views/xiye/order/detail.vue'),
        name: 'XiyeOrderDetail',
        hidden: true,
        roles: merchantSalesRoles,
        meta: { title: '订单详情', activeMenu: '/xiye/order' }
      },
      {
        path: 'shop',
        redirect: '/xiye/shop/profile',
        roles: merchantAllRoles,
        meta: { title: '店铺', icon: 'company', tab: 'profile' }
      },
      ...[
        ['stores', '门店管理'],
        ['staff', '员工管理'],
        ['profile', '店铺信息']
      ].map(([tab, title]): RouteRecordRaw => ({
        path: `shop/${tab}`,
        component: () => import('@/views/xiye/shop/index.vue'),
        name: `XiyeShop${tab}`,
        hidden: true,
        roles: tab === 'profile' ? merchantAllRoles : merchantOwnerRoles,
        meta: { title, tab, activeMenu: '/xiye/shop' }
      })),
      { path: 'store', redirect: '/xiye/shop/stores', hidden: true },
      { path: 'staff', redirect: '/xiye/shop/staff', hidden: true }
    ]
  },
  {
    path: '/xiye-platform',
    component: Layout,
    hidden: true,
    redirect: '/xiye-platform/dashboard',
    alwaysShow: true,
    name: 'XiyePlatform',
    meta: { title: 'OOTD 平台管理', icon: 'company' },
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/xiye/platform/dashboard/index.vue'),
        name: 'XiyePlatformDashboard',
        permissions: ['xiye:platform:dashboard:view'],
        meta: { title: '工作台', icon: 'chart' }
      },
      {
        path: 'material',
        redirect: '/xiye-platform/material/pose',
        permissions: materialPermissions,
        meta: { title: '素材库', icon: 'picture' }
      },
      ...[
        ['pose', '姿势库', 'xiye:material:list'],
        ['outfit', '服装库', 'xiye:material:list'],
        ['body', '身材模板', 'xiye:bodyTemplate:list'],
        ['styling', '妆造库', 'xiye:material:list'],
        ['plans', '造型方案', 'xiye:stylingPlan:list'],
        ['dictionary', '分类与标签', 'xiye:material:dictionary'],
        ['generation', 'AI 批量生成', 'xiye:material:generate'],
        ['imports', '导入记录', 'xiye:material:import']
      ].map(([tab, title, permission]): RouteRecordRaw => ({
        path: `material/${tab}`,
        component: () => import('@/views/xiye/platform/material/index.vue'),
        name: `XiyePlatformMaterial${tab}`,
        hidden: true,
        permissions: [permission],
        meta: { title, tab, activeMenu: '/xiye-platform/material' }
      })),
      { path: 'material/review', redirect: '/xiye-platform/review/material', hidden: true },
      {
        path: 'review',
        redirect: '/xiye-platform/review/material',
        permissions: ['xiye:material:review', 'xiye:platformCity:list', 'xiye:stylingPlan:review', 'xiye:platformWardrobe:list'],
        meta: { title: '审核中心', icon: 'checked' }
      },
      ...[
        ['material', 'AI 素材审核', 'xiye:material:review'],
        ['city', '同城穿搭审核', 'xiye:platformCity:list'],
        ['styling-plan', '造型方案审核', 'xiye:stylingPlan:review'],
        ['wardrobe', '客户衣橱', 'xiye:platformWardrobe:list']
      ].map(([tab, title, permission]): RouteRecordRaw => ({
        path: `review/${tab}`,
        component: () => import('@/views/xiye/platform/review/index.vue'),
        name: `XiyePlatformReview${tab}`,
        hidden: true,
        permissions: [permission],
        meta: { title, tab, activeMenu: '/xiye-platform/review' }
      })),
      { path: 'city-review', redirect: '/xiye-platform/review/city', hidden: true },
      {
        path: 'merchant',
        component: () => import('@/views/xiye/platform/merchant/center.vue'),
        name: 'XiyePlatformMerchant',
        permissions: merchantPermissions,
        meta: { title: '商户管理', icon: 'peoples', tab: 'list' }
      },
      ...[
        ['stores', '门店查询', 'xiye:platformStore:list'],
        ['staff', '员工查询', 'xiye:platform:staff:list'],
        ['packages', '套餐管理', 'xiye:platformPackage:list'],
        ['benefits', '套餐权益', 'xiye:platformEntitlement:list'],
        ['quota', 'AI 额度', 'xiye:platformAiQuota:list']
      ].map(([tab, title, permission]): RouteRecordRaw => ({
        path: `merchant/${tab}`,
        component: () => import('@/views/xiye/platform/merchant/center.vue'),
        name: `XiyePlatformMerchant${tab}`,
        hidden: true,
        permissions: [permission],
        meta: { title, tab, activeMenu: '/xiye-platform/merchant' }
      })),
      {
        path: 'merchant/detail/:merchantId',
        component: () => import('@/views/xiye/platform/merchant/detail.vue'),
        name: 'XiyePlatformMerchantDetail',
        hidden: true,
        permissions: ['xiye:platformMerchant:query'],
        meta: { title: '商户详情', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'merchant/add',
        component: () => import('@/views/xiye/platform/merchant/form.vue'),
        name: 'XiyePlatformMerchantAdd',
        hidden: true,
        permissions: ['xiye:platformMerchant:add'],
        meta: { title: '新增商户', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'merchant/edit/:merchantId',
        component: () => import('@/views/xiye/platform/merchant/form.vue'),
        name: 'XiyePlatformMerchantEdit',
        hidden: true,
        permissions: ['xiye:platformMerchant:edit'],
        meta: { title: '编辑商户', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'package/edit/:packageId',
        component: () => import('@/views/xiye/platform/package/edit.vue'),
        name: 'XiyePlatformPackageEdit',
        hidden: true,
        permissions: ['xiye:platformPackage:edit', 'xiye:platformPackage:add'],
        meta: { title: '套餐编辑', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'ai-quota/record/:merchantId?',
        component: () => import('@/views/xiye/platform/ai-quota/record.vue'),
        name: 'XiyePlatformAiQuotaRecord',
        hidden: true,
        permissions: ['xiye:platformAiQuota:query'],
        meta: { title: 'AI 额度记录', activeMenu: '/xiye-platform/merchant' }
      },
      { path: 'package', redirect: '/xiye-platform/merchant/packages', hidden: true },
      { path: 'benefit', redirect: '/xiye-platform/merchant/benefits', hidden: true },
      { path: 'ai-quota', redirect: '/xiye-platform/merchant/quota', hidden: true },
      { path: 'store', redirect: '/xiye-platform/merchant/stores', hidden: true },
      { path: 'staff', redirect: '/xiye-platform/merchant/staff', hidden: true },
      {
        path: 'settings',
        redirect: '/xiye-platform/settings/ai',
        permissions: settingsPermissions,
        meta: { title: '系统设置', icon: 'setting' }
      },
      ...[
        ['ai', 'AI 接口与提示词', 'xiye:platform:aiConfig:query'],
        ['wardrobe', '衣橱类目', 'xiye:wardrobeCategory:list'],
        ['regions', '地区配置', 'xiye:cityRegion:list'],
        ['banner', '首页轮播', 'xiye:homeBanner:list'],
        ['users', '管理员', 'system:user:list'],
        ['roles', '角色权限', 'system:role:list'],
        ['logs', '操作日志', 'monitor:operlog:list']
      ].map(([tab, title, permission]): RouteRecordRaw => ({
        path: `settings/${tab}`,
        component: () => import('@/views/xiye/platform/settings/index.vue'),
        name: `XiyePlatformSettings${tab}`,
        hidden: true,
        permissions: [permission],
        meta: { title, tab, activeMenu: '/xiye-platform/settings' }
      })),
      { path: 'ai-config', redirect: '/xiye-platform/settings/ai', hidden: true },
      { path: 'wardrobe-category', redirect: '/xiye-platform/settings/wardrobe', hidden: true },
      { path: 'operlog', redirect: '/xiye-platform/settings/logs', hidden: true }
    ]
  }
];

export const dynamicRoutes: RouteRecordRaw[] = [];

function withAccessMeta(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  for (const route of routes) {
    route.meta = {
      ...route.meta,
      ...(route.roles ? { roles: route.roles } : {}),
      ...(route.permissions ? { permissions: route.permissions } : {})
    };
    if (route.children) withAccessMeta(route.children);
  }
  return routes;
}

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_CONTEXT_PATH),
  routes: withAccessMeta(constantRoutes),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 };
  }
});

export default router;
