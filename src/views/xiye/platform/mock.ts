import type { AiQuotaRecord, OperLogRecord, PackageMenuConfig, PlatformMenuRecord, PlatformMerchant, PlatformPackage, PrintHelperRecord, SaasOrderRecord, StaffRecord, StoreRecord } from './types';

export const platformMetrics = [
  { label: '商户总数', value: '128' },
  { label: '付费商户', value: '36' },
  { label: '试用商户', value: '72' },
  { label: '即将到期', value: '9' },
  { label: '已到期', value: '4' },
  { label: '今日新增', value: '6' },
  { label: '今日活跃门店', value: '84' },
  { label: '今日 AI 识别', value: '1286 次' },
  { label: '今日标签打印', value: '3420 张' },
  { label: '本月套餐收入', value: '¥26,800' }
];

export const merchants: PlatformMerchant[] = [
  { id: 'merchant-001', name: '西湖银泰女装店', contact: '林店长', phone: '13800001111', plan: '专业版', planStatus: '正常', expireDate: '2027-06-15', stores: 3, staff: 6, aiRemain: 728, lastLogin: '2026-06-16 15:20', salesOwner: '周销售', status: '正常', address: '杭州西湖银泰 B1', aiTotal: 1000, aiUsed: 272, labelPrints: 3420, printHelper: '在线' },
  { id: 'merchant-002', name: '湖滨轻奢集合店', contact: '陈老板', phone: '13900002222', plan: '标准版', planStatus: '即将到期', expireDate: '2026-06-28', stores: 2, staff: 5, aiRemain: 86, lastLogin: '2026-06-16 12:08', salesOwner: '许销售', status: '即将到期', address: '杭州湖滨步行街 88 号', aiTotal: 300, aiUsed: 214, labelPrints: 1280, printHelper: '离线' },
  { id: 'merchant-003', name: '城西原创买手店', contact: '王店员', phone: '13700003333', plan: '免费版', planStatus: '试用', expireDate: '2026-07-01', stores: 1, staff: 2, aiRemain: 42, lastLogin: '2026-06-15 18:33', salesOwner: '周销售', status: '试用中', address: '杭州城西银泰 3F', aiTotal: 50, aiUsed: 8, labelPrints: 220, printHelper: '未绑定' },
  { id: 'merchant-004', name: '南山连锁服饰', contact: '赵经理', phone: '13600004444', plan: '连锁版', planStatus: '正常', expireDate: '2027-03-10', stores: 12, staff: 36, aiRemain: 3860, lastLogin: '2026-06-16 16:02', salesOwner: '罗销售', status: '正常', address: '深圳南山科技园', aiTotal: 5000, aiUsed: 1140, labelPrints: 12880, printHelper: '在线' }
];

export const packages: PlatformPackage[] = [
  { id: 'pkg-free', name: '免费版', price: 0, storeLimit: '1', staffLimit: '2', goodsLimit: '200', aiQuota: '50', labelTasks: '100', enabled: true, sort: 1, features: { labelPrint: true, cashier: true } },
  { id: 'pkg-standard', name: '标准版', price: 1999, storeLimit: '2', staffLimit: '5', goodsLimit: '不限', aiQuota: '300', labelTasks: '不限', enabled: true, sort: 2, features: { aiInbound: true, batchProfit: true, labelPrint: true, cashier: true, inventory: true, staffPermission: true, dataExport: true, printHelper: true } },
  { id: 'pkg-professional', name: '专业版', price: 3999, storeLimit: '5', staffLimit: '10', goodsLimit: '不限', aiQuota: '1000', labelTasks: '不限', enabled: true, sort: 3, features: { aiInbound: true, batchProfit: true, labelPrint: true, cashier: true, inventory: true, multiStore: true, staffPermission: true, advancedReport: true, dataExport: true, printHelper: true } },
  { id: 'pkg-chain', name: '连锁版', price: 8999, storeLimit: '20', staffLimit: '50', goodsLimit: '不限', aiQuota: '5000', labelTasks: '不限', enabled: true, sort: 4, features: { aiInbound: true, batchProfit: true, labelPrint: true, cashier: true, inventory: true, multiStore: true, staffPermission: true, advancedReport: true, dataExport: true, printHelper: true } },
  { id: 'pkg-custom', name: '定制版', price: 19999, storeLimit: '定制', staffLimit: '定制', goodsLimit: '不限', aiQuota: '定制', labelTasks: '不限', enabled: false, sort: 5, features: { aiInbound: true, batchProfit: true, labelPrint: true, cashier: true, inventory: true, multiStore: true, staffPermission: true, advancedReport: true, dataExport: true, printHelper: true } }
];

export const stores: StoreRecord[] = [
  { id: 'store-001', merchantName: '西湖银泰女装店', name: '总店', address: '西湖银泰 B1', phone: '0571-88880001', staffCount: 3, todaySales: '¥2,486', todayInbound: 42, printStatus: '在线', status: '营业中' },
  { id: 'store-002', merchantName: '西湖银泰女装店', name: '银泰店', address: '银泰 2F', phone: '0571-88880002', staffCount: 2, todaySales: '¥1,236', todayInbound: 18, printStatus: '在线', status: '营业中' },
  { id: 'store-003', merchantName: '湖滨轻奢集合店', name: '湖滨店', address: '湖滨 88 号', phone: '0571-88880003', staffCount: 5, todaySales: '¥764', todayInbound: 9, printStatus: '离线', status: '营业中' }
];

export const staff: StaffRecord[] = [
  { id: 'staff-001', merchantName: '西湖银泰女装店', name: '林店长', phone: '13800001111', loginAccount: 'lin.manager', storeName: '总店', role: '老板', lastLogin: '2026-06-16 15:20', status: '正常' },
  { id: 'staff-002', merchantName: '西湖银泰女装店', name: '陈收银', phone: '13800002222', loginAccount: 'chen.cashier', storeName: '银泰店', role: '收银员', lastLogin: '2026-06-16 12:20', status: '正常' },
  { id: 'staff-003', merchantName: '湖滨轻奢集合店', name: '王仓管', phone: '13800003333', loginAccount: 'wang.stock', storeName: '湖滨店', role: '仓管', lastLogin: '2026-06-15 19:08', status: '正常' },
  { id: 'staff-004', merchantName: '城西原创买手店', name: '李店员', phone: '13800004444', loginAccount: 'li.shop', storeName: '城西店', role: '店员', lastLogin: '2026-06-12 10:11', status: '禁用' }
];

export const platformMenus: PlatformMenuRecord[] = [
  { id: 'menu-001', name: '平台看板', type: '菜单', side: '平台总后台', routePath: '/xiye-platform/dashboard', componentPath: 'views/xiye/platform/dashboard/index.vue', permission: 'xiye:platform:dashboard:view', icon: 'chart', sort: 1, visible: true, status: '启用' },
  { id: 'menu-002', name: '商户管理', type: '菜单', side: '平台总后台', routePath: '/xiye-platform/merchant', componentPath: 'views/xiye/platform/merchant/index.vue', permission: 'xiye:platform:merchant:list', icon: 'peoples', sort: 2, visible: true, status: '启用' },
  { id: 'menu-003', name: 'AI 入库', type: '菜单', side: '商户端', routePath: '/xiye/ai-inbound', componentPath: 'views/xiye/ai-inbound/index.vue', permission: 'xiye:aiInbound:list', icon: 'upload', sort: 20, visible: true, status: '启用' },
  { id: 'menu-004', name: '标签打印', type: '菜单', side: '商户端', routePath: '/xiye/label', componentPath: 'views/xiye/label/index.vue', permission: 'xiye:label:list', icon: 'pdf', sort: 30, visible: true, status: '启用' },
  { id: 'menu-005', name: '确认入库', type: '按钮', side: '商户端', routePath: '/xiye/ai-inbound', componentPath: '-', permission: 'xiye:aiInbound:confirm', icon: 'finish', sort: 21, visible: false, status: '启用' }
];

export const packageMenuConfigs: PackageMenuConfig[] = [
  { packageName: '免费版', menus: ['工作台', '商品库存', '标签打印', '员工管理'], features: { aiInbound: false, labelPrint: true, cashier: true, inventory: false, multiStore: false, staffManagement: true, dataExport: false, advancedReport: false, printHelper: false } },
  { packageName: '标准版', menus: ['工作台', 'AI 入库', '商品库存', '标签打印', '收银台', '销售订单', '员工管理'], features: { aiInbound: true, labelPrint: true, cashier: true, inventory: true, multiStore: false, staffManagement: true, dataExport: true, advancedReport: false, printHelper: true } },
  { packageName: '专业版', menus: ['工作台', 'AI 入库', '商品库存', '标签打印', '收银台', '销售订单', '盘点管理', '套餐中心', '员工管理', '打印设备'], features: { aiInbound: true, labelPrint: true, cashier: true, inventory: true, multiStore: true, staffManagement: true, dataExport: true, advancedReport: true, printHelper: true } },
  { packageName: '连锁版', menus: ['工作台', 'AI 入库', '商品库存', '标签打印', '收银台', '销售订单', '盘点管理', '套餐中心', '员工管理', '打印设备'], features: { aiInbound: true, labelPrint: true, cashier: true, inventory: true, multiStore: true, staffManagement: true, dataExport: true, advancedReport: true, printHelper: true } }
];

export const printHelpers: PrintHelperRecord[] = [
  { id: 'print-001', merchantName: '西湖银泰女装店', storeName: '总店', deviceName: 'Xiyo Helper A01', bindStatus: '在线', labelPrinter: '在线', receiptPrinter: '在线', heartbeatAt: '2026-06-16 16:28', version: 'v1.2.0' },
  { id: 'print-002', merchantName: '湖滨轻奢集合店', storeName: '湖滨店', deviceName: 'Xiyo Helper B12', bindStatus: '离线', labelPrinter: '离线', receiptPrinter: '在线', heartbeatAt: '2026-06-15 22:10', version: 'v1.1.8' }
];

export const saasOrders: SaasOrderRecord[] = [
  { id: 'order-001', orderNo: 'SaaS-20260616001', merchantName: '西湖银泰女装店', planName: '专业版', amount: '¥3,999', duration: '1 年', payStatus: '已支付', openStatus: '已开通', createdAt: '2026-06-16 10:00', operator: '平台管理员', remark: '新开通' },
  { id: 'order-002', orderNo: 'SaaS-20260615006', merchantName: '湖滨轻奢集合店', planName: '标准版', amount: '¥1,999', duration: '1 年', payStatus: '待支付', openStatus: '待开通', createdAt: '2026-06-15 18:20', operator: '客服小周', remark: '续费待确认' }
];

export const aiQuotaRecords: AiQuotaRecord[] = [
  { id: 'quota-001', merchantName: '西湖银泰女装店', type: '套餐发放', changeQty: 1000, beforeQty: 0, afterQty: 1000, operator: '系统', operatedAt: '2026-06-16 10:00', remark: '专业版开通' },
  { id: 'quota-002', merchantName: '西湖银泰女装店', type: 'AI识别消耗', changeQty: -3, beforeQty: 731, afterQty: 728, operator: '林店长', operatedAt: '2026-06-16 14:20', remark: 'AI 入库识别' },
  { id: 'quota-003', merchantName: '湖滨轻奢集合店', type: '手动增加', changeQty: 100, beforeQty: 86, afterQty: 186, operator: '平台管理员', operatedAt: '2026-06-15 15:20', remark: '客服赠送' }
];

export const operLogs: OperLogRecord[] = [
  { id: 'log-001', operator: '平台管理员', target: '西湖银泰女装店', type: '调整套餐', before: '标准版', after: '专业版', operatedAt: '2026-06-16 10:02', ip: '127.0.0.1', remark: '客户升级' },
  { id: 'log-002', operator: '客服小周', target: '湖滨轻奢集合店', type: '赠送 AI 额度', before: '86', after: '186', operatedAt: '2026-06-15 15:20', ip: '127.0.0.1', remark: '活动赠送' },
  { id: 'log-003', operator: '财务小陈', target: '标准版', type: '修改套餐价格', before: '¥1699', after: '¥1999', operatedAt: '2026-06-14 09:12', ip: '127.0.0.1', remark: '价格调整' }
];

export const growthTrend = [24, 32, 42, 58, 72, 84, 96, 108, 118, 128];
export const packageDistribution = [
  { label: '免费版', value: 58 },
  { label: '标准版', value: 42 },
  { label: '专业版', value: 22 },
  { label: '连锁版', value: 6 }
];
