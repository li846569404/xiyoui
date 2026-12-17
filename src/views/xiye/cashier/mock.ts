import { mockGoods } from '@/views/xiye/goods/mock';
import type { CartItem, HoldOrder, ReturnOrder, SaleOrder, SaleProduct } from './types';

export const saleProducts: SaleProduct[] = mockGoods.flatMap((goods) =>
  goods.skus.map((sku) => ({
    id: sku.id,
    goodsName: goods.name,
    styleNo: goods.styleNo,
    skuCode: sku.skuCode,
    barcode: sku.barcode,
    color: sku.color,
    size: sku.size,
    price: sku.retailPrice,
    stock: sku.stock,
    imageClass: goods.imageClass
  }))
);

const item = (product: SaleProduct, quantity: number, discountRate = 1): CartItem => ({ ...product, quantity, discountRate });

export const saleOrders: SaleOrder[] = [
  {
    id: 'mock-sale-001',
    orderNo: 'SALE-20260616-018',
    storeName: '总店',
    cashier: '林店长',
    soldAt: '2026-06-16 14:22',
    paymentMethod: '微信',
    status: '已完成',
    items: [item(saleProducts[0], 1), item(saleProducts[3], 1, 0.95)],
    originalAmount: 328,
    discountAmount: 10,
    roundingAmount: 0,
    receivableAmount: 318,
    paidAmount: 318,
    remark: '扫码收银 Mock 订单'
  },
  {
    id: 'mock-sale-002',
    orderNo: 'SALE-20260616-021',
    storeName: '银泰店',
    cashier: '陈收银',
    soldAt: '2026-06-16 15:08',
    paymentMethod: '现金',
    status: '部分退货',
    items: [item(saleProducts[6], 1), item(saleProducts[8], 1)],
    originalAmount: 468,
    discountAmount: 20,
    roundingAmount: 0,
    receivableAmount: 448,
    paidAmount: 450,
    remark: '顾客现金付款'
  },
  {
    id: 'mock-sale-003',
    orderNo: 'SALE-20260615-033',
    storeName: '总店',
    cashier: '林店长',
    soldAt: '2026-06-15 18:12',
    paymentMethod: '支付宝',
    status: '已作废',
    items: [item(saleProducts[10], 1)],
    originalAmount: 189,
    discountAmount: 0,
    roundingAmount: 0,
    receivableAmount: 189,
    paidAmount: 189,
    remark: 'Mock 作废订单'
  }
];

export const holdOrders: HoldOrder[] = [
  { id: 'hold-001', holdNo: 'HOLD-001', createdAt: '2026-06-16 15:20', cashier: '林店长', items: [item(saleProducts[1], 1), item(saleProducts[4], 1)], receivableAmount: 328 },
  { id: 'hold-002', holdNo: 'HOLD-002', createdAt: '2026-06-16 15:36', cashier: '陈收银', items: [item(saleProducts[7], 1)], receivableAmount: 299 }
];

export const returnOrders: ReturnOrder[] = [
  { id: 'return-001', returnNo: 'RTN-20260616-001', orderNo: 'SALE-20260616-021', refundMethod: '现金', reason: '尺码不合适', returnedAt: '2026-06-16 16:10', returnedQty: 1, refundAmount: 169 }
];

const saleOrderStorageKey = 'xiye-sale-orders';

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage;

export const getMockSaleOrders = (): SaleOrder[] => {
  if (!canUseStorage()) return saleOrders;
  try {
    const raw = window.localStorage.getItem(saleOrderStorageKey);
    const stored = raw ? (JSON.parse(raw) as SaleOrder[]) : [];
    return [...stored, ...saleOrders];
  } catch {
    return saleOrders;
  }
};

export const saveMockSaleOrder = (order: SaleOrder) => {
  if (!canUseStorage()) return;
  const stored = getMockSaleOrders().filter((item) => item.id !== order.id && !saleOrders.some((mockOrder) => mockOrder.id === item.id));
  window.localStorage.setItem(saleOrderStorageKey, JSON.stringify([order, ...stored]));
};
