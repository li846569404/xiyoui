import type { MerchantStockLogVO } from '@/api/xiye/merchant/goods/types';
import type { SaleOrderListVO } from '@/api/xiye/order/types';

export const money = (n: number) => '¥' + Number(n).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
export const dayKey = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
export function datesThrough(today: Date, length: number) {
  return Array.from({ length }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - length + 1 + i);
    return dayKey(d);
  });
}

// Use cents internally. An order can have several tenders, so keep mixed sales in their own bucket.
export function aggregateSales(orders: SaleOrderListVO[], days: string[]) {
  const sums = new Map<string, number>();
  const payments = new Map<string, number>();
  const counts = new Map<string, number>();
  const qty = new Map<string, number>();
  const names: Record<string, string> = { wechat: '微信', alipay: '支付宝', cash: '现金', bank_card: '银行卡' };
  for (const order of orders) {
    if (!['paid', 'part_refunded'].includes(order.orderStatus)) continue;
    const day = order.saleTime?.slice(0, 10);
    if (!day) continue;
    const fee = Math.round(Number(order.receivableAmount) * 100);
    sums.set(day, (sums.get(day) || 0) + fee);
    counts.set(day, (counts.get(day) || 0) + 1);
    qty.set(day, (qty.get(day) || 0) + Number(order.totalQty));
    if (day >= days[0] && day <= days[days.length - 1] && fee > 0) {
      const channel = order.paymentMethods || '';
      const label = channel.includes(',') ? '组合支付' : names[channel] || '其他';
      payments.set(label, (payments.get(label) || 0) + fee);
    }
  }
  const amounts = days.map(d => (sums.get(d) || 0) / 100);
  const series = { amounts, counts: days.map(d => counts.get(d) || 0), qty: days.map(d => qty.get(d) || 0) };
  const total = [...payments.values()].reduce((sum, value) => sum + value, 0);
  const colors = ['#e15b3e', '#eda566', '#80a295', '#abb8ce', '#c2abc6', '#bdaf9e'];
  const split = [...payments]
    .toSorted((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({
      name,
      color: colors[i],
      value: value / 100,
      percent: total ? (value * 100) / total : 0
    }));
  return { ...series, split, total: total / 100 };
}

export function rankSales(flows: MerchantStockLogVO[]) {
  const result = new Map<string, { id: string; name: string; style: string; spec: string; sold: number }>();
  for (const flow of flows) {
    if (flow.bizType !== 'sale' || Number(flow.changeQty) >= 0) continue;
    const id = String(flow.skuId);
    const entry = result.get(id) || {
      id,
      name: flow.goodsName || '未命名商品',
      style: flow.styleNo || flow.skuCode || '—',
      spec: [flow.colorName, flow.sizeName].filter(Boolean).join(' / '),
      sold: 0
    };
    entry.sold += Math.abs(Number(flow.changeQty));
    result.set(id, entry);
  }
  return [...result.values()].toSorted((a, b) => b.sold - a.sold).slice(0, 5);
}
