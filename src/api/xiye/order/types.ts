import type { PageResult } from '@/api/types';

export type PaymentMethodCode = 'cash' | 'wechat' | 'alipay' | 'bank_card' | 'other';

export interface SaleSkuSearchVO {
  skuId: string | number;
  spuId: string | number;
  goodsName?: string;
  styleNo?: string;
  skuCode?: string;
  barcode?: string;
  colorName?: string;
  sizeName?: string;
  costPrice?: number;
  salePrice?: number;
  tagPrice?: number;
  currentQty?: number;
  lockedQty?: number;
  availableQty?: number;
  status?: string;
}

export interface SaleCheckoutItem {
  skuId: string | number;
  qty: number;
  unitDiscountAmount?: number;
  remark?: string;
}

export interface SaleCheckoutPayment {
  paymentMethod: PaymentMethodCode;
  paymentAmount: number;
  externalTradeNo?: string;
  remark?: string;
}

export interface SaleCheckoutBo {
  storeId: string | number;
  clientRequestNo: string;
  items: SaleCheckoutItem[];
  orderDiscountAmount?: number;
  roundAmount?: number;
  payments: SaleCheckoutPayment[];
  remark?: string;
}

export interface SaleCheckoutVO {
  saleId: string | number;
  orderNo: string;
  orderStatus: string;
  totalQty: number;
  goodsAmount: number;
  discountAmount: number;
  receivableAmount: number;
  receivedAmount: number;
  changeAmount: number;
  grossProfitAmount: number;
  receiptData?: SaleReceiptVO;
}

export interface SaleOrderQuery extends PageQuery {
  storeId?: string | number;
  allStore?: boolean;
  orderNo?: string;
  keyword?: string;
  orderStatus?: string;
  paymentMethod?: PaymentMethodCode;
  beginTime?: string;
  endTime?: string;
}

export interface SaleOrderListVO {
  saleId: string | number;
  storeId?: string | number;
  storeName?: string;
  orderNo: string;
  orderStatus: string;
  cashierName?: string;
  totalQty: number;
  receivableAmount: number;
  receivedAmount: number;
  discountAmount?: number;
  grossProfitAmount?: number;
  paymentMethods?: string;
  saleTime?: string;
  remark?: string;
}

export interface SaleOrderItemVO {
  itemId: string | number;
  saleId?: string | number;
  spuId?: string | number;
  skuId: string | number;
  goodsName: string;
  styleNo?: string;
  skuCode?: string;
  barcode?: string;
  colorName?: string;
  sizeName?: string;
  qty: number;
  tagPrice?: number;
  salePrice?: number;
  unitDiscountAmount?: number;
  dealPrice?: number;
  lineAmount?: number;
  costPrice?: number;
  costAmount?: number;
  grossProfitAmount?: number;
  remark?: string;
}

export interface SalePaymentVO {
  paymentId: string | number;
  saleId?: string | number;
  paymentMethod: PaymentMethodCode;
  paymentAmount: number;
  externalTradeNo?: string;
  paymentTime?: string;
  remark?: string;
}

export interface SaleOrderDetailVO extends SaleOrderListVO {
  goodsAmount?: number;
  itemDiscountAmount?: number;
  orderDiscountAmount?: number;
  roundAmount?: number;
  changeAmount?: number;
  costAmount?: number;
  items: SaleOrderItemVO[];
  payments: SalePaymentVO[];
}

export interface SaleReceiptVO {
  storeName?: string;
  orderNo: string;
  cashierName?: string;
  saleTime?: string;
  totalQty: number;
  goodsAmount?: number;
  discountAmount?: number;
  receivableAmount: number;
  receivedAmount: number;
  changeAmount?: number;
  items: SaleOrderItemVO[];
  payments: SalePaymentVO[];
}

export type SaleOrderPageResult = PageResult<SaleOrderListVO>;
