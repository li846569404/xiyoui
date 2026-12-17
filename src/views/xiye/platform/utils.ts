import type { DeviceStatus, MerchantStatus, OpenStatus, OrderPayStatus, PlanStatus } from './types';

export const formatCurrency = (value: number) => `¥${value.toLocaleString('zh-CN')}`;

export const statusType = (status: MerchantStatus | PlanStatus | DeviceStatus | OrderPayStatus | OpenStatus | string) => {
  if (['正常', '在线', '已支付', '已开通'].includes(status)) return 'success';
  if (['试用中', '试用', '即将到期', '待支付', '待开通'].includes(status)) return 'warning';
  if (['已到期', '离线', '已取消', '已关闭'].includes(status)) return 'danger';
  return 'info';
};

export const featureLabels: Record<string, string> = {
  aiInbound: 'AI 入库',
  batchProfit: '批量设置利润',
  labelPrint: '标签打印',
  cashier: '扫码收银',
  inventory: '盘点管理',
  multiStore: '多门店',
  staffPermission: '员工权限',
  advancedReport: '高级报表',
  dataExport: '数据导出',
  printHelper: '打印助手'
};
