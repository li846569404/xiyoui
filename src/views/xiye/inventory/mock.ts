import { mockGoods } from '@/views/xiye/goods/mock';
import type { InventoryAdjustment, InventoryItem, InventoryLog, InventoryOrder } from './types';
import { createInventoryNo, getDifferenceQty } from './utils';

const storageKey = 'xiye-inventory-orders';

const baseItems: InventoryItem[] = mockGoods.flatMap((goods) =>
  goods.skus.map((sku) => ({
    id: sku.id,
    goodsName: goods.name,
    styleNo: goods.styleNo,
    skuCode: sku.skuCode,
    barcode: sku.barcode,
    color: sku.color,
    size: sku.size,
    category: goods.category,
    brand: goods.brand,
    imageClass: goods.imageClass,
    bookStock: sku.stock,
    actualStock: undefined,
    retailPrice: sku.retailPrice,
    costPrice: sku.costPrice,
    status: sku.status,
    remark: ''
  }))
);

export const inventorySkuSource = baseItems;

export const mockInventoryOrders: InventoryOrder[] = [
  {
    id: 'mock-check-001',
    inventoryNo: 'CHECK-20260616-001',
    storeName: '总店',
    scope: '全部商品',
    scopeText: '全部商品',
    method: '扫码盘点',
    status: '盘点中',
    creator: '林店长',
    createdAt: '2026-06-16 09:30',
    remark: '月中抽盘',
    items: baseItems.slice(0, 7).map((item, index) => ({
      ...item,
      actualStock: index < 4 ? Math.max(0, item.bookStock + [0, -1, 2, 0][index]) : undefined
    }))
  },
  {
    id: 'mock-check-002',
    inventoryNo: 'CHECK-20260615-003',
    storeName: '银泰店',
    scope: '按分类',
    scopeText: '按分类：上衣',
    method: '手动录入',
    status: '待确认',
    creator: '陈收银',
    createdAt: '2026-06-15 20:10',
    items: baseItems.filter((item) => item.category === '上衣').map((item, index) => ({ ...item, actualStock: Math.max(0, item.bookStock + (index % 2 ? -1 : 1)) }))
  },
  {
    id: 'mock-check-003',
    inventoryNo: 'CHECK-20260614-002',
    storeName: '湖滨店',
    scope: '自定义商品',
    scopeText: '自定义商品：5 个 SKU',
    method: '扫码盘点',
    status: '已完成',
    creator: '王店员',
    createdAt: '2026-06-14 21:05',
    confirmedAt: '2026-06-14 21:42',
    items: baseItems.slice(5, 10).map((item) => ({ ...item, actualStock: item.bookStock }))
  }
];

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage;

export const getInventoryOrders = (): InventoryOrder[] => {
  if (!canUseStorage()) return mockInventoryOrders;
  try {
    const raw = window.localStorage.getItem(storageKey);
    const stored = raw ? (JSON.parse(raw) as InventoryOrder[]) : [];
    return [...stored, ...mockInventoryOrders];
  } catch {
    return mockInventoryOrders;
  }
};

export const saveInventoryOrder = (order: InventoryOrder) => {
  if (!canUseStorage()) return;
  const customOrders = getInventoryOrders().filter((item) => !mockInventoryOrders.some((mock) => mock.id === item.id) && item.id !== order.id);
  window.localStorage.setItem(storageKey, JSON.stringify([order, ...customOrders]));
};

export const buildInventoryOrder = (payload: { storeName: string; scope: string; category?: string; customSkuIds?: string[]; method: string; remark: string }) => {
  let items = inventorySkuSource;
  let scopeText = payload.scope;
  if (payload.scope === '按分类' && payload.category) {
    items = inventorySkuSource.filter((item) => item.category === payload.category);
    scopeText = `按分类：${payload.category}`;
  }
  if (payload.scope === '自定义商品' && payload.customSkuIds?.length) {
    items = inventorySkuSource.filter((item) => payload.customSkuIds?.includes(item.id));
    scopeText = `自定义商品：${items.length} 个 SKU`;
  }
  return {
    id: `created-check-${Date.now()}`,
    inventoryNo: createInventoryNo(),
    storeName: payload.storeName,
    scope: payload.scope as InventoryOrder['scope'],
    scopeText,
    method: payload.method as InventoryOrder['method'],
    status: '盘点中' as InventoryOrder['status'],
    creator: '林店长',
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    remark: payload.remark,
    items: items.map((item) => ({ ...item, actualStock: undefined }))
  };
};

export const createInventoryAdjustments = (order: InventoryOrder): InventoryAdjustment[] =>
  order.items
    .filter((item) => getDifferenceQty(item) !== 0)
    .map((item) => ({
      id: `adj-${order.id}-${item.id}`,
      skuCode: item.skuCode,
      goodsName: item.goodsName,
      beforeStock: item.bookStock,
      changeQty: getDifferenceQty(item),
      afterStock: item.bookStock + getDifferenceQty(item),
      relatedNo: order.inventoryNo,
      operator: '林店长',
      operatedAt: order.confirmedAt || '待确认'
    }));

export const createInventoryLogs = (order: InventoryOrder): InventoryLog[] => [
  { id: `${order.id}-log-1`, action: '创建盘点单', operator: order.creator, operatedAt: order.createdAt, remark: order.scopeText },
  { id: `${order.id}-log-2`, action: '录入盘点明细', operator: '林店长', operatedAt: order.createdAt, remark: `已盘 ${order.items.filter((item) => typeof item.actualStock === 'number').length} 个 SKU` },
  { id: `${order.id}-log-3`, action: order.status === '已完成' ? '确认盘点' : '等待确认', operator: '林店长', operatedAt: order.confirmedAt || '待确认', remark: order.status === '已完成' ? '已模拟生成库存流水' : '尚未调整库存' }
];
