import type { LabelTemplate, PrintStatus, PrintTask, PrintableSku } from './types';

export const shopName = '西湖银泰女装店';

export const calcTotalQty = (items: PrintableSku[]) => items.reduce((sum, item) => sum + item.printQty, 0);

export const formatTemplateSize = (template: Pick<LabelTemplate, 'width' | 'height'>) => `${template.width}mm × ${template.height}mm`;

export const createTaskNo = () => `PRINT-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${Math.floor(Math.random() * 900 + 100)}`;

export const statusType = (status: PrintStatus) => {
  if (status === '已打印') {
    return 'success';
  }
  if (status === '打印失败') {
    return 'danger';
  }
  if (status === '打印中') {
    return 'warning';
  }
  if (status === '已取消') {
    return 'info';
  }
  return 'primary';
};

export const firstPrintable = (task?: PrintTask) => task?.items[0];
