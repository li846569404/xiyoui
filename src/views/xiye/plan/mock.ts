import type { AiQuotaInfo, AiUsageRecord, BenefitItem, MerchantPlan, PlanPackage } from './types';

export const merchantPlan: MerchantPlan = {
  merchantName: '西湖银泰女装店',
  currentPlan: '专业版',
  status: '正常',
  expireDate: '2027-06-15',
  remainDays: 286,
  storeUsed: 3,
  storeLimit: 5,
  staffUsed: 6,
  staffLimit: 10,
  aiUsed: 272,
  aiTotal: 1000
};

export const planPackages: PlanPackage[] = [
  {
    code: 'free',
    name: '免费版',
    price: 0,
    storeLimit: '1 家',
    staffLimit: '2 人',
    goodsLimit: '200 款',
    aiQuota: '50 次/月',
    labelPrint: '100 张/月',
    benefits: {
      aiInbound: false,
      batchProfit: false,
      labelPrint: true,
      cashier: true,
      inventory: false,
      multiStore: false,
      staffPermission: false,
      advancedReport: false,
      dataExport: false,
      printHelper: false,
      support: false
    }
  },
  {
    code: 'standard',
    name: '标准版',
    price: 1999,
    storeLimit: '2 家',
    staffLimit: '5 人',
    goodsLimit: '不限',
    aiQuota: '300 次/月',
    labelPrint: '不限',
    benefits: {
      aiInbound: true,
      batchProfit: true,
      labelPrint: true,
      cashier: true,
      inventory: true,
      multiStore: false,
      staffPermission: true,
      advancedReport: false,
      dataExport: true,
      printHelper: true,
      support: false
    }
  },
  {
    code: 'professional',
    name: '专业版',
    price: 3999,
    storeLimit: '5 家',
    staffLimit: '10 人',
    goodsLimit: '不限',
    aiQuota: '1000 次/月',
    labelPrint: '不限',
    current: true,
    benefits: {
      aiInbound: true,
      batchProfit: true,
      labelPrint: true,
      cashier: true,
      inventory: true,
      multiStore: true,
      staffPermission: true,
      advancedReport: true,
      dataExport: true,
      printHelper: true,
      support: false
    }
  },
  {
    code: 'chain',
    name: '连锁版',
    price: 8999,
    storeLimit: '20 家',
    staffLimit: '50 人',
    goodsLimit: '不限',
    aiQuota: '5000 次/月',
    labelPrint: '不限',
    recommended: true,
    benefits: {
      aiInbound: true,
      batchProfit: true,
      labelPrint: true,
      cashier: true,
      inventory: true,
      multiStore: true,
      staffPermission: true,
      advancedReport: true,
      dataExport: true,
      printHelper: true,
      support: true
    }
  }
];

export const benefitItems: BenefitItem[] = [
  { key: 'aiInbound', label: 'AI 入库', enabled: true, description: '拍照识别进货单并生成商品库存' },
  { key: 'labelPrint', label: '标签打印', enabled: true, description: '批量打印服装条码标签' },
  { key: 'cashier', label: '扫码收银', enabled: true, description: '记录收款方式并生成销售订单' },
  { key: 'inventory', label: '盘点管理', enabled: true, description: '盘点差异确认后模拟调整库存' },
  { key: 'multiStore', label: '多门店', enabled: true, description: '支持多门店经营视图' },
  { key: 'staffPermission', label: '员工权限', enabled: true, description: '按角色控制员工功能范围' },
  { key: 'advancedReport', label: '高级报表', enabled: true, description: '经营数据分析和趋势洞察' },
  { key: 'dataExport', label: '数据导出', enabled: true, description: '导出商品、订单和库存数据' },
  { key: 'printHelper', label: '打印助手', enabled: true, description: '本地打印助手连接标签机' }
];

export const aiQuotaInfo: AiQuotaInfo = {
  total: 1000,
  used: 272,
  todayUsed: 12,
  monthUsed: 272,
  successRate: 92,
  failedCount: 8
};

export const aiUsageTrend = [18, 32, 24, 46, 38, 52, 41, 36, 58, 44, 63, 49];

export const aiUsageRecords: AiUsageRecord[] = [
  { id: 'quota-001', time: '2026-06-16 10:38', operator: '林店长', imageCount: 3, goodsCount: 18, quotaCost: 3, status: '识别成功', inboundNo: 'AI-IN-20260616001', remark: '夏季上衣入库' },
  { id: 'quota-002', time: '2026-06-16 14:12', operator: '陈收银', imageCount: 2, goodsCount: 9, quotaCost: 2, status: '待确认', inboundNo: 'AI-IN-20260616002', remark: '补货单待确认' },
  { id: 'quota-003', time: '2026-06-15 19:20', operator: '王店员', imageCount: 1, goodsCount: 0, quotaCost: 1, status: '识别失败', inboundNo: '-', remark: '图片模糊' },
  { id: 'quota-004', time: '2026-06-15 11:05', operator: '林店长', imageCount: 6, goodsCount: 31, quotaCost: 6, status: '识别成功', inboundNo: 'AI-IN-20260615003', remark: '牛仔裤补货' }
];
