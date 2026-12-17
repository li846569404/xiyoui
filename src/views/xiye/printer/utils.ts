import type { PrinterStatus } from './types';

export const statusTone = (status: PrinterStatus | string) => {
  if (status === '在线' || status === '打印成功' || status === '最新') return 'success';
  if (status === '异常' || status === '打印中' || status === '可升级') return 'warning';
  if (status === '离线' || status === '打印失败' || status === '建议升级') return 'danger';
  return 'info';
};

export const statusClass = (status: PrinterStatus | string) => {
  if (status === '在线' || status === '打印成功' || status === '最新') return 'is-online';
  if (status === '异常' || status === '打印中' || status === '可升级') return 'is-warning';
  if (status === '离线' || status === '打印失败' || status === '建议升级') return 'is-offline';
  return 'is-muted';
};
