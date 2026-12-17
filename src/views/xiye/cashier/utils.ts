import type { CartItem, PaymentMethod, SaleOrder, SaleProduct, SaleTotals } from './types';
import type { PaymentMethodCode, SaleOrderItemVO, SalePaymentVO, SaleReceiptVO, SaleSkuSearchVO } from '@/api/xiye/order/types';

export const storeName = '西湖银泰女装店';
export const cashierName = '林店长';
export const paymentMethods: PaymentMethod[] = ['现金', '微信', '支付宝', '银行卡', '其他'];

export const paymentMethodCodeMap: Record<PaymentMethod, PaymentMethodCode> = {
  现金: 'cash',
  微信: 'wechat',
  支付宝: 'alipay',
  银行卡: 'bank_card',
  其他: 'other'
};

export const paymentMethodTextMap: Record<string, PaymentMethod> = {
  cash: '现金',
  wechat: '微信',
  alipay: '支付宝',
  bank_card: '银行卡',
  other: '其他'
};

export const formatMoney = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const lineSubtotal = (item: CartItem) => Math.round(item.price * item.quantity * item.discountRate * 100) / 100;

export const calcTotals = (items: CartItem[], orderDiscountAmount: number, roundingAmount: number, paidAmount: number): SaleTotals => {
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const originalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountedAmount = items.reduce((sum, item) => sum + lineSubtotal(item), 0);
  const itemDiscountAmount = originalAmount - discountedAmount;
  const receivableAmount = Math.max(0, Math.round((discountedAmount - orderDiscountAmount - roundingAmount) * 100) / 100);
  const changeAmount = Math.max(0, Math.round((paidAmount - receivableAmount) * 100) / 100);
  return { totalQty, originalAmount, itemDiscountAmount, orderDiscountAmount, roundingAmount, receivableAmount, paidAmount, changeAmount };
};

export const findByBarcode = (products: SaleProduct[], barcode: string) => products.find((item) => item.barcode === barcode.trim());

export const canAddToCart = (cart: CartItem[], product: SaleProduct) => {
  const currentQty = cart.find((item) => item.id === product.id)?.quantity || 0;
  return currentQty + 1 <= product.stock;
};

export const createOrderNo = () => `SALE-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${Math.floor(Math.random() * 900 + 100)}`;

export const orderStatusType = (status: SaleOrder['status']) => {
  if (status === '已完成') {
    return 'success';
  }
  if (status === '已作废') {
    return 'info';
  }
  return 'warning';
};

export const toSaleProduct = (item: SaleSkuSearchVO, index = 0): SaleProduct => ({
  id: String(item.skuId),
  skuId: item.skuId,
  spuId: item.spuId,
  goodsName: item.goodsName || '未命名商品',
  styleNo: item.styleNo || '-',
  skuCode: item.skuCode || '-',
  barcode: item.barcode || '-',
  color: item.colorName || '默认颜色',
  size: item.sizeName || '均码',
  price: Number(item.salePrice || 0),
  stock: Number(item.availableQty || 0),
  imageClass: ['cyan', 'green', 'rose', 'amber'][index % 4]
});

export const toReceiptOrder = (receipt: SaleReceiptVO): SaleOrder => {
  const items: CartItem[] = (receipt.items || []).map((item: SaleOrderItemVO, index) => {
    const price = Number(item.salePrice || item.dealPrice || 0);
    const dealPrice = Number(item.dealPrice || price);
    const discountRate = price > 0 ? dealPrice / price : 1;
    return {
      id: String(item.itemId || item.skuId),
      skuId: item.skuId,
      spuId: item.spuId,
      goodsName: item.goodsName || '未命名商品',
      styleNo: item.styleNo || '-',
      skuCode: item.skuCode || '-',
      barcode: item.barcode || '-',
      color: item.colorName || '默认颜色',
      size: item.sizeName || '均码',
      price,
      stock: Number(item.qty || 0),
      imageClass: ['cyan', 'green', 'rose', 'amber'][index % 4],
      quantity: Number(item.qty || 0),
      discountRate
    };
  });
  const payments = receipt.payments || [];
  const firstPayment = payments[0] as SalePaymentVO | undefined;
  return {
    id: receipt.orderNo,
    orderNo: receipt.orderNo,
    storeName: receipt.storeName || storeName,
    cashier: receipt.cashierName || cashierName,
    soldAt: receipt.saleTime || '',
    paymentMethod: paymentMethodTextMap[firstPayment?.paymentMethod || ''] || '其他',
    status: '已完成',
    items,
    originalAmount: Number(receipt.goodsAmount || 0),
    discountAmount: Number(receipt.discountAmount || 0),
    roundingAmount: 0,
    receivableAmount: Number(receipt.receivableAmount || 0),
    paidAmount: Number(receipt.receivedAmount || 0)
  };
};
