import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
/* Layout */
import Layout from '@/layout/index.vue';

const merchantAllRoles = ['xiyo_owner', 'xiyo_manager', 'xiyo_cashier', 'xiyo_warehouse', 'xiyo_staff', 'xiyo_clerk'];
const merchantOpsRoles = ['xiyo_owner', 'xiyo_manager', 'xiyo_warehouse'];
const merchantSalesRoles = ['xiyo_owner', 'xiyo_manager', 'xiyo_cashier', 'xiyo_staff', 'xiyo_clerk'];
const merchantOwnerRoles = ['xiyo_owner'];

/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
    noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
    activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
  }
 */

// 公共路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '/social-callback',
    hidden: true,
    component: () => import('@/layout/components/SocialCallback/index.vue')
  },
  {
    path: '/login',
    component: () => import('@/views/login.vue'),
    hidden: true
  },
  {
    path: '/merchant-login',
    component: () => import('@/views/merchant-login.vue'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register.vue'),
    hidden: true
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/error/404.vue'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401.vue'),
    hidden: true
  },
  {
    path: '',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: '/index',
        component: () => import('@/views/index.vue'),
        name: 'Index',
        roles: ['admin'],
        meta: { title: '首页', icon: 'dashboard', affix: true }
      }
    ]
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
    meta: { title: '西野序 · 衣令', icon: 'shopping' },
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
        meta: { title: '收银台', icon: 'money' }
      },
      {
        path: 'cashier/success/:orderId',
        component: () => import('@/views/xiye/cashier/success.vue'),
        name: 'XiyeCashierSuccess',
        hidden: true,
        meta: { title: '收银成功', icon: 'finish', activeMenu: '/xiye/cashier' }
      },
      {
        path: 'cashier/receipt/:orderId',
        component: () => import('@/views/xiye/cashier/receipt.vue'),
        name: 'XiyeCashierReceipt',
        hidden: true,
        meta: { title: '小票预览', icon: 'documentation', activeMenu: '/xiye/cashier' }
      },
      {
        path: 'cashier/hold',
        component: () => import('@/views/xiye/cashier/hold.vue'),
        name: 'XiyeCashierHold',
        hidden: true,
        meta: { title: '挂单 / 取单', icon: 'list', activeMenu: '/xiye/cashier' }
      },
      {
        path: 'ai-inbound',
        component: () => import('@/views/xiye/ai-inbound/index.vue'),
        name: 'XiyeAiInbound',
        roles: merchantOpsRoles,
        meta: { title: 'AI 入库', icon: 'upload' }
      },
      {
        path: 'ai-inbound/history',
        component: () => import('@/views/xiye/ai-inbound/history.vue'),
        name: 'XiyeAiInboundHistory',
        hidden: true,
        meta: { title: 'AI 识别历史', icon: 'time', activeMenu: '/xiye/ai-inbound' }
      },
      {
        path: 'ai-inbound/task/:taskId',
        component: () => import('@/views/xiye/ai-inbound/detail.vue'),
        name: 'XiyeAiInboundDetail',
        hidden: true,
        meta: { title: 'AI 识别详情', icon: 'view', activeMenu: '/xiye/ai-inbound' }
      },
      {
        path: 'goods',
        component: () => import('@/views/xiye/goods/index.vue'),
        name: 'XiyeGoods',
        roles: merchantOpsRoles,
        meta: { title: '商品库存', icon: 'category' }
      },
      {
        path: 'goods/category',
        component: () => import('@/views/xiye/goods/category.vue'),
        name: 'XiyeGoodsCategory',
        hidden: true,
        meta: { title: '商品分类', icon: 'tree', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/detail/:goodsId',
        component: () => import('@/views/xiye/goods/detail.vue'),
        name: 'XiyeGoodsDetail',
        hidden: true,
        meta: { title: '商品详情', icon: 'view', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/add',
        component: () => import('@/views/xiye/goods/form.vue'),
        name: 'XiyeGoodsAdd',
        hidden: true,
        meta: { title: '新增商品', icon: 'edit', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/edit/:goodsId',
        component: () => import('@/views/xiye/goods/form.vue'),
        name: 'XiyeGoodsEdit',
        hidden: true,
        meta: { title: '编辑商品', icon: 'edit', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/sku/:goodsId',
        component: () => import('@/views/xiye/goods/sku.vue'),
        name: 'XiyeGoodsSku',
        hidden: true,
        meta: { title: 'SKU 编辑', icon: 'table', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/stock',
        component: () => import('@/views/xiye/goods/stock.vue'),
        name: 'XiyeGoodsStock',
        hidden: true,
        meta: { title: '库存列表', icon: 'list', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/flow',
        component: () => import('@/views/xiye/goods/flow.vue'),
        name: 'XiyeGoodsFlow',
        hidden: true,
        meta: { title: '库存流水', icon: 'log', activeMenu: '/xiye/goods' }
      },
      {
        path: 'goods/warning',
        component: () => import('@/views/xiye/goods/warning.vue'),
        name: 'XiyeGoodsWarning',
        hidden: true,
        meta: { title: '库存预警', icon: 'warning', activeMenu: '/xiye/goods' }
      },
      {
        path: 'label',
        component: () => import('@/views/xiye/label/index.vue'),
        name: 'XiyeLabel',
        roles: merchantOpsRoles,
        meta: { title: '标签打印', icon: 'pdf' }
      },
      {
        path: 'label/tasks',
        component: () => import('@/views/xiye/label/tasks.vue'),
        name: 'XiyeLabelTasks',
        hidden: true,
        meta: { title: '打印任务', icon: 'list', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/create',
        component: () => import('@/views/xiye/label/create.vue'),
        name: 'XiyeLabelCreate',
        hidden: true,
        meta: { title: '创建打印任务', icon: 'printer', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/templates',
        component: () => import('@/views/xiye/label/templates.vue'),
        name: 'XiyeLabelTemplates',
        hidden: true,
        meta: { title: '标签模板', icon: 'documentation', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/template/add',
        component: () => import('@/views/xiye/label/template-edit.vue'),
        name: 'XiyeLabelTemplateAdd',
        hidden: true,
        meta: { title: '新增模板', icon: 'edit', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/template/edit/:templateId',
        component: () => import('@/views/xiye/label/template-edit.vue'),
        name: 'XiyeLabelTemplateEdit',
        hidden: true,
        meta: { title: '编辑模板', icon: 'edit', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/preview/:taskId?',
        component: () => import('@/views/xiye/label/preview.vue'),
        name: 'XiyeLabelPreview',
        hidden: true,
        meta: { title: '标签预览', icon: 'view', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/task/:taskId',
        component: () => import('@/views/xiye/label/detail.vue'),
        name: 'XiyeLabelTaskDetail',
        hidden: true,
        meta: { title: '打印任务详情', icon: 'view', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/result/:taskId/:status',
        component: () => import('@/views/xiye/label/result.vue'),
        name: 'XiyeLabelResult',
        hidden: true,
        meta: { title: '打印结果', icon: 'finish', activeMenu: '/xiye/label' }
      },
      {
        path: 'label/device',
        component: () => import('@/views/xiye/label/device.vue'),
        name: 'XiyeLabelDevice',
        hidden: true,
        meta: { title: '打印设备状态', icon: 'server', activeMenu: '/xiye/label' }
      },
      {
        path: 'order',
        component: () => import('@/views/xiye/order/index.vue'),
        name: 'XiyeOrder',
        roles: merchantSalesRoles,
        meta: { title: '销售订单', icon: 'list' }
      },
      {
        path: 'order/detail/:orderId',
        component: () => import('@/views/xiye/order/detail.vue'),
        name: 'XiyeOrderDetail',
        hidden: true,
        meta: { title: '订单详情', icon: 'view', activeMenu: '/xiye/order' }
      },
      {
        path: 'order/return/:orderId',
        component: () => import('@/views/xiye/order/return.vue'),
        name: 'XiyeOrderReturn',
        hidden: true,
        meta: { title: '退货处理', icon: 'edit', activeMenu: '/xiye/order' }
      },
      {
        path: 'order/return-success/:returnId',
        component: () => import('@/views/xiye/order/return-success.vue'),
        name: 'XiyeOrderReturnSuccess',
        hidden: true,
        meta: { title: '退货成功', icon: 'finish', activeMenu: '/xiye/order' }
      },
      {
        path: 'inventory',
        component: () => import('@/views/xiye/inventory/index.vue'),
        name: 'XiyeInventory',
        roles: merchantOpsRoles,
        meta: { title: '盘点管理', icon: 'table' }
      },
      {
        path: 'inventory/create',
        component: () => import('@/views/xiye/inventory/create.vue'),
        name: 'XiyeInventoryCreate',
        hidden: true,
        meta: { title: '新建盘点', icon: 'edit', activeMenu: '/xiye/inventory' }
      },
      {
        path: 'inventory/scan/:inventoryId',
        component: () => import('@/views/xiye/inventory/scan.vue'),
        name: 'XiyeInventoryScan',
        hidden: true,
        meta: { title: '扫码盘点', icon: 'code', activeMenu: '/xiye/inventory' }
      },
      {
        path: 'inventory/edit/:inventoryId',
        component: () => import('@/views/xiye/inventory/edit.vue'),
        name: 'XiyeInventoryEdit',
        hidden: true,
        meta: { title: '盘点明细', icon: 'table', activeMenu: '/xiye/inventory' }
      },
      {
        path: 'inventory/confirm/:inventoryId',
        component: () => import('@/views/xiye/inventory/confirm.vue'),
        name: 'XiyeInventoryConfirm',
        hidden: true,
        meta: { title: '盘点确认', icon: 'finish', activeMenu: '/xiye/inventory' }
      },
      {
        path: 'inventory/detail/:inventoryId',
        component: () => import('@/views/xiye/inventory/detail.vue'),
        name: 'XiyeInventoryDetail',
        hidden: true,
        meta: { title: '盘点详情', icon: 'view', activeMenu: '/xiye/inventory' }
      },
      {
        path: 'inventory/success/:inventoryId',
        component: () => import('@/views/xiye/inventory/success.vue'),
        name: 'XiyeInventorySuccess',
        hidden: true,
        meta: { title: '盘点成功', icon: 'finish', activeMenu: '/xiye/inventory' }
      },
      {
        path: 'plan',
        component: () => import('@/views/xiye/plan/index.vue'),
        name: 'XiyePlan',
        roles: merchantOwnerRoles,
        meta: { title: '套餐中心', icon: 'rate' }
      },
      {
        path: 'plan/detail',
        component: () => import('@/views/xiye/plan/detail.vue'),
        name: 'XiyePlanDetail',
        hidden: true,
        meta: { title: '当前套餐详情', icon: 'view', activeMenu: '/xiye/plan' }
      },
      {
        path: 'plan/compare',
        component: () => import('@/views/xiye/plan/compare.vue'),
        name: 'XiyePlanCompare',
        hidden: true,
        meta: { title: '套餐对比', icon: 'table', activeMenu: '/xiye/plan' }
      },
      {
        path: 'plan/upgrade',
        component: () => import('@/views/xiye/plan/upgrade.vue'),
        name: 'XiyePlanUpgrade',
        hidden: true,
        meta: { title: '升级套餐', icon: 'rate', activeMenu: '/xiye/plan' }
      },
      {
        path: 'plan/ai-quota',
        component: () => import('@/views/xiye/plan/ai-quota.vue'),
        name: 'XiyePlanAiQuota',
        hidden: true,
        meta: { title: 'AI 额度', icon: 'model', activeMenu: '/xiye/plan' }
      },
      {
        path: 'plan/quota-record',
        component: () => import('@/views/xiye/plan/quota-record.vue'),
        name: 'XiyePlanQuotaRecord',
        hidden: true,
        meta: { title: '额度使用记录', icon: 'log', activeMenu: '/xiye/plan' }
      },
      {
        path: 'plan/benefits',
        component: () => import('@/views/xiye/plan/benefits.vue'),
        name: 'XiyePlanBenefits',
        hidden: true,
        meta: { title: '功能权益', icon: 'skill', activeMenu: '/xiye/plan' }
      },
      {
        path: 'store',
        component: () => import('@/views/xiye/store/index.vue'),
        name: 'XiyeStore',
        roles: merchantOwnerRoles,
        meta: { title: '门店管理', icon: 'company' }
      },
      {
        path: 'staff',
        component: () => import('@/views/xiye/staff/index.vue'),
        name: 'XiyeStaff',
        roles: merchantOwnerRoles,
        meta: { title: '员工管理', icon: 'peoples' }
      },
      {
        path: 'printer',
        component: () => import('@/views/xiye/printer/index.vue'),
        name: 'XiyePrinter',
        roles: merchantOpsRoles,
        meta: { title: '打印设备', icon: 'server' }
      },
      {
        path: 'printer/helper',
        component: () => import('@/views/xiye/printer/helper.vue'),
        name: 'XiyePrinterHelper',
        hidden: true,
        meta: { title: '打印助手绑定', icon: 'server', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/list',
        component: () => import('@/views/xiye/printer/list.vue'),
        name: 'XiyePrinterList',
        hidden: true,
        meta: { title: '打印机列表', icon: 'list', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/add',
        component: () => import('@/views/xiye/printer/add.vue'),
        name: 'XiyePrinterAdd',
        hidden: true,
        meta: { title: '新增打印设备', icon: 'edit', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/detail/:deviceId',
        component: () => import('@/views/xiye/printer/detail.vue'),
        name: 'XiyePrinterDetail',
        hidden: true,
        meta: { title: '打印设备详情', icon: 'view', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/cloud-box',
        component: () => import('@/views/xiye/printer/cloud-box.vue'),
        name: 'XiyePrinterCloudBox',
        hidden: true,
        meta: { title: '云打印盒绑定', icon: 'server', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/test',
        component: () => import('@/views/xiye/printer/test.vue'),
        name: 'XiyePrinterTest',
        hidden: true,
        meta: { title: '测试打印', icon: 'tool', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/logs',
        component: () => import('@/views/xiye/printer/logs.vue'),
        name: 'XiyePrinterLogs',
        hidden: true,
        meta: { title: '打印日志', icon: 'log', activeMenu: '/xiye/printer' }
      },
      {
        path: 'printer/help',
        component: () => import('@/views/xiye/printer/help.vue'),
        name: 'XiyePrinterHelp',
        hidden: true,
        meta: { title: '打印异常帮助', icon: 'question', activeMenu: '/xiye/printer' }
      }
    ]
  },
  {
    path: '/xiye-platform',
    component: Layout,
    hidden: true,
    redirect: '/xiye-platform/dashboard',
    alwaysShow: true,
    name: 'XiyePlatform',
    meta: { title: '西野序平台', icon: 'company' },
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/xiye/platform/dashboard/index.vue'),
        name: 'XiyePlatformDashboard',
        meta: { title: '平台看板', icon: 'chart' }
      },
      {
        path: 'merchant',
        component: () => import('@/views/xiye/platform/merchant/index.vue'),
        name: 'XiyePlatformMerchant',
        meta: { title: '商户管理', icon: 'peoples' }
      },
      {
        path: 'merchant/detail/:merchantId',
        component: () => import('@/views/xiye/platform/merchant/detail.vue'),
        name: 'XiyePlatformMerchantDetail',
        hidden: true,
        meta: { title: '商户详情', icon: 'view', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'merchant/add',
        component: () => import('@/views/xiye/platform/merchant/form.vue'),
        name: 'XiyePlatformMerchantAdd',
        hidden: true,
        meta: { title: '新增商户', icon: 'edit', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'merchant/edit/:merchantId',
        component: () => import('@/views/xiye/platform/merchant/form.vue'),
        name: 'XiyePlatformMerchantEdit',
        hidden: true,
        meta: { title: '编辑商户', icon: 'edit', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'merchant/open-plan/:merchantId',
        component: () => import('@/views/xiye/platform/merchant/open-plan.vue'),
        name: 'XiyePlatformMerchantOpenPlan',
        hidden: true,
        meta: { title: '开通套餐', icon: 'rate', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'merchant/benefit/:merchantId',
        component: () => import('@/views/xiye/platform/merchant/benefit.vue'),
        name: 'XiyePlatformMerchantBenefit',
        hidden: true,
        meta: { title: '商户权益调整', icon: 'skill', activeMenu: '/xiye-platform/merchant' }
      },
      {
        path: 'package',
        component: () => import('@/views/xiye/platform/package/index.vue'),
        name: 'XiyePlatformPackage',
        meta: { title: '套餐管理', icon: 'rate' }
      },
      {
        path: 'package/edit/:packageId',
        component: () => import('@/views/xiye/platform/package/edit.vue'),
        name: 'XiyePlatformPackageEdit',
        hidden: true,
        meta: { title: '套餐编辑', icon: 'edit', activeMenu: '/xiye-platform/package' }
      },
      {
        path: 'benefit',
        component: () => import('@/views/xiye/platform/benefit/index.vue'),
        name: 'XiyePlatformBenefit',
        meta: { title: '权益管理', icon: 'skill' }
      },
      {
        path: 'ai-quota',
        component: () => import('@/views/xiye/platform/ai-quota/index.vue'),
        name: 'XiyePlatformAiQuota',
        meta: { title: 'AI 额度管理', icon: 'model' }
      },
      {
        path: 'ai-quota/record/:merchantId?',
        component: () => import('@/views/xiye/platform/ai-quota/record.vue'),
        name: 'XiyePlatformAiQuotaRecord',
        hidden: true,
        meta: { title: 'AI 额度记录', icon: 'log', activeMenu: '/xiye-platform/ai-quota' }
      },
      {
        path: 'store',
        component: () => import('@/views/xiye/platform/store/index.vue'),
        name: 'XiyePlatformStore',
        meta: { title: '门店管理', icon: 'company' }
      },
      {
        path: 'staff',
        component: () => import('@/views/xiye/platform/staff/index.vue'),
        name: 'XiyePlatformStaff',
        meta: { title: '员工账号管理', icon: 'peoples' }
      },
      {
        path: 'print-helper',
        component: () => import('@/views/xiye/platform/print-helper/index.vue'),
        name: 'XiyePlatformPrintHelper',
        meta: { title: '打印助手管理', icon: 'tool' }
      },
      {
        path: 'print-helper/helpers',
        component: () => import('@/views/xiye/platform/print-helper/helpers.vue'),
        name: 'XiyePlatformPrintHelpers',
        hidden: true,
        meta: { title: '商户打印助手列表', icon: 'tool', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'print-helper/devices',
        component: () => import('@/views/xiye/platform/print-helper/devices.vue'),
        name: 'XiyePlatformPrintDevices',
        hidden: true,
        meta: { title: '打印设备列表', icon: 'server', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'print-helper/cloud-boxes',
        component: () => import('@/views/xiye/platform/print-helper/cloud-boxes.vue'),
        name: 'XiyePlatformCloudBoxes',
        hidden: true,
        meta: { title: '云打印盒列表', icon: 'server', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'print-helper/detail/:deviceId',
        component: () => import('@/views/xiye/platform/print-helper/detail.vue'),
        name: 'XiyePlatformPrintDetail',
        hidden: true,
        meta: { title: '打印设备详情', icon: 'view', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'print-helper/logs',
        component: () => import('@/views/xiye/platform/print-helper/logs.vue'),
        name: 'XiyePlatformPrintLogs',
        hidden: true,
        meta: { title: '打印日志列表', icon: 'log', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'print-helper/offline',
        component: () => import('@/views/xiye/platform/print-helper/offline.vue'),
        name: 'XiyePlatformPrintOffline',
        hidden: true,
        meta: { title: '离线设备提醒', icon: 'warning', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'print-helper/versions',
        component: () => import('@/views/xiye/platform/print-helper/versions.vue'),
        name: 'XiyePlatformPrintVersions',
        hidden: true,
        meta: { title: '打印助手版本管理', icon: 'system', activeMenu: '/xiye-platform/print-helper' }
      },
      {
        path: 'saas-order',
        component: () => import('@/views/xiye/platform/saas-order/index.vue'),
        name: 'XiyePlatformSaasOrder',
        meta: { title: 'SaaS 订单', icon: 'money' }
      },
      {
        path: 'operlog',
        component: () => import('@/views/xiye/platform/operlog/index.vue'),
        name: 'XiyePlatformOperlog',
        meta: { title: '操作日志', icon: 'log' }
      },
      {
        path: 'menu',
        component: () => import('@/views/xiye/platform/menu/index.vue'),
        name: 'XiyePlatformMenu',
        meta: { title: '菜单管理', icon: 'menu' }
      },
      {
        path: 'package-menu',
        component: () => import('@/views/xiye/platform/package-menu/index.vue'),
        name: 'XiyePlatformPackageMenu',
        meta: { title: '套餐菜单配置', icon: 'skill' }
      },
      {
        path: 'config',
        component: () => import('@/views/xiye/platform/config/index.vue'),
        name: 'XiyePlatformConfig',
        meta: { title: '系统配置', icon: 'tool' }
      },
      {
        path: 'ai-config',
        component: () => import('@/views/xiye/platform/ai-config/index.vue'),
        name: 'XiyePlatformAiConfig',
        meta: { title: 'AI接口配置', icon: 'model' }
      }
    ]
  }
];

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes: RouteRecordRaw[] = [];

/**
 * 创建路由
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_CONTEXT_PATH),
  routes: constantRoutes,
  // 刷新时，滚动条位置还原
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  }
});

export default router;
