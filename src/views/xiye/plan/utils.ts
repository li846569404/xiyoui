import type { PlanPackage, ReminderType } from './types';

export const formatPrice = (value: number) => (value === 0 ? '免费' : `¥${value.toLocaleString('zh-CN')}/年`);

export const percent = (used: number, total: number) => Math.min(100, Math.round((used / total) * 100));

export const remaining = (used: number, total: number) => Math.max(0, total - used);

export const benefitLabels: Record<string, string> = {
  aiInbound: 'AI 入库',
  batchProfit: '批量设置利润',
  labelPrint: '标签打印',
  cashier: '扫码收银',
  inventory: '盘点管理',
  multiStore: '多门店',
  staffPermission: '员工权限',
  advancedReport: '高级报表',
  dataExport: '数据导出',
  printHelper: '打印助手',
  support: '专属客服'
};

export const getUpgradeBenefits = (current: PlanPackage, target: PlanPackage) =>
  Object.keys(benefitLabels).filter((key) => !current.benefits[key] && !!target.benefits[key]);

export const reminderCopy = (type: ReminderType) => {
  const map = {
    expire: { title: '套餐即将到期', content: '专业版剩余 286 天，本阶段仅展示续费入口，真实服务费订单后续由平台总后台管理。' },
    aiQuota: { title: 'AI 额度不足提醒', content: '当前 AI 识别额度剩余 728 次，可联系平台购买加油包。本阶段不接真实支付。' },
    storeFull: { title: '门店额度已满', content: '当前门店额度为 3 / 5，达到上限后需要升级套餐或联系平台调整。' },
    staffFull: { title: '员工额度已满', content: '当前员工账号为 6 / 10，达到上限后需要升级套餐或联系平台调整。' },
    featureLocked: { title: '当前功能未开通', content: '该功能需升级套餐后使用。本阶段仅做前端 Mock 提醒。' }
  };
  return map[type];
};
