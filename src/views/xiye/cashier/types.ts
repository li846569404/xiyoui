export type PaymentMethod = '现金' | '微信' | '支付宝' | '银行卡' | '其他';
export type SaleOrderStatus = '已完成' | '部分退货' | '已退货' | '已作废';

export interface SaleProduct {
  id: string;
  skuId?: string | number;
  spuId?: string | number;
  goodsName: string;
  styleNo: string;
  skuCode: string;
  barcode: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  imageClass: string;
}

export interface CartItem extends SaleProduct {
  quantity: number;
  discountRate: number;
}

export interface SaleTotals {
  totalQty: number;
  originalAmount: number;
  itemDiscountAmount: number;
  orderDiscountAmount: number;
  roundingAmount: number;
  receivableAmount: number;
  paidAmount: number;
  changeAmount: number;
}

export interface SaleOrder {
  id: string;
  saleId?: string | number;
  orderNo: string;
  storeName: string;
  cashier: string;
  soldAt: string;
  paymentMethod: PaymentMethod;
  status: SaleOrderStatus;
  items: CartItem[];
  originalAmount: number;
  discountAmount: number;
  roundingAmount: number;
  receivableAmount: number;
  paidAmount: number;
  remark?: string;
}

export interface HoldOrder {
  id: string;
  holdNo: string;
  createdAt: string;
  cashier: string;
  items: CartItem[];
  receivableAmount: number;
}

export interface ReturnOrder {
  id: string;
  returnNo: string;
  orderNo: string;
  refundMethod: PaymentMethod;
  reason: string;
  returnedAt: string;
  returnedQty: number;
  refundAmount: number;
}
