import type { DifferenceType, InventoryItem, InventoryOrder, InventoryStatus } from './types';

export const inventoryStores = ['总店', '银泰店', '湖滨店'];
export const inventoryScopes = ['全部商品', '按分类', '自定义商品'];
export const inventoryMethods = ['扫码盘点', '手动录入', '导入盘点表'];

export const formatMoney = (value: number) =>
  `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const createInventoryNo = () => `CHECK-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${Math.floor(Math.random() * 900 + 100)}`;

export const getDifferenceQty = (item: InventoryItem) => (typeof item.actualStock === 'number' ? item.actualStock - item.bookStock : 0);

export const getDifferenceType = (item: InventoryItem): DifferenceType => {
  if (typeof item.actualStock !== 'number') return '未盘';
  const diff = getDifferenceQty(item);
  if (diff > 0) return '盘盈';
  if (diff < 0) return '盘亏';
  return '无差异';
};

export const getDifferenceAmount = (item: InventoryItem) => Math.abs(getDifferenceQty(item) * item.costPrice);

export const getInventorySummary = (order: InventoryOrder) => {
  const totalItems = order.items.length;
  const countedItems = order.items.filter((item) => typeof item.actualStock === 'number').length;
  const uncountedItems = totalItems - countedItems;
  const surplusQty = order.items.reduce((sum, item) => sum + Math.max(0, getDifferenceQty(item)), 0);
  const lossQty = order.items.reduce((sum, item) => sum + Math.abs(Math.min(0, getDifferenceQty(item))), 0);
  const adjustQty = surplusQty - lossQty;
  const diffItems = order.items.filter((item) => getDifferenceType(item) === '盘盈' || getDifferenceType(item) === '盘亏').length;
  return { totalItems, countedItems, uncountedItems, surplusQty, lossQty, adjustQty, diffItems };
};

export const inventoryStatusType = (status: InventoryStatus) => {
  if (status === '已完成') return 'success';
  if (status === '待确认') return 'warning';
  if (status === '已作废') return 'info';
  if (status === '盘点中') return 'primary';
  return '';
};

export const differenceClass = (type: DifferenceType) => {
  if (type === '盘盈') return 'surplus';
  if (type === '盘亏') return 'loss';
  if (type === '未盘') return 'pending';
  return 'normal';
};
