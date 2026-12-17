import type { GoodsQuery, GoodsSku, GoodsSpu, GoodsStatus } from './types';

export const formatMoney = (value: number) => `¥${value.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}`;

export const totalStock = (goods: GoodsSpu) => goods.skus.reduce((sum, sku) => sum + sku.stock, 0);

export const skuCount = (goods: GoodsSpu) => goods.skus.length;

export const priceRange = (skus: GoodsSku[], key: 'retailPrice' | 'tagPrice' | 'costPrice') => {
  const prices = skus.map((sku) => sku[key]);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatMoney(min) : `${formatMoney(min)}-${formatMoney(max)}`;
};

export const resolveGoodsStatus = (goods: GoodsSpu): GoodsStatus => {
  if (goods.status === '停用') {
    return '停用';
  }
  if (goods.skus.every((sku) => sku.stock === 0)) {
    return '零库存';
  }
  if (goods.skus.some((sku) => sku.stock <= sku.warningStock)) {
    return '低库存';
  }
  return '正常';
};

export const filterGoods = (goodsList: GoodsSpu[], query: GoodsQuery) => {
  const keyword = query.keyword.trim().toLowerCase();
  return goodsList.filter((goods) => {
    const matchesKeyword =
      !keyword ||
      goods.name.toLowerCase().includes(keyword) ||
      goods.styleNo.toLowerCase().includes(keyword) ||
      goods.skus.some((sku) => sku.barcode.includes(keyword) || sku.skuCode.toLowerCase().includes(keyword));
    const matchesCategory = !query.category || goods.category === query.category;
    const matchesStatus = !query.stockStatus || resolveGoodsStatus(goods) === query.stockStatus;
    return matchesKeyword && matchesCategory && matchesStatus;
  });
};

export const allSkus = (goodsList: GoodsSpu[]) => goodsList.flatMap((goods) => goods.skus.map((sku) => ({ ...sku, goodsId: goods.id, goodsName: goods.name, styleNo: goods.styleNo, category: goods.category })));

export const statusType = (status: GoodsStatus) => {
  if (status === '正常') {
    return 'success';
  }
  if (status === '停用') {
    return 'info';
  }
  return 'warning';
};
