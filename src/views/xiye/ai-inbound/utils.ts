import type { AiInboundProduct, InboundSummary, ManualApplyMode, ProfitRule } from './types';

export const LOW_CONFIDENCE_LIMIT = 0.85;

export const formatMoney = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

export const calcProfit = (item: Pick<AiInboundProduct, 'costPrice' | 'retailPrice'>) => item.retailPrice - item.costPrice;

export const calcProfitRate = (item: Pick<AiInboundProduct, 'costPrice' | 'retailPrice'>) => {
  if (!item.retailPrice) {
    return 0;
  }
  return Math.round((calcProfit(item) / item.retailPrice) * 100);
};

export const calcSummary = (items: AiInboundProduct[]): InboundSummary => {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalCost = items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);
  const totalRetail = items.reduce((sum, item) => sum + item.retailPrice * item.quantity, 0);
  const grossProfit = totalRetail - totalCost;
  const avgProfitRate = totalRetail ? Math.round((grossProfit / totalRetail) * 100) : 0;
  return { totalQuantity, totalCost, totalRetail, grossProfit, avgProfitRate };
};

const applyTailRule = (value: number, tailRule: ProfitRule['tailRule']) => {
  if (tailRule === 'to9') {
    return Math.floor(value / 10) * 10 + 9;
  }
  if (tailRule === 'to99') {
    return Math.floor(value / 100) * 100 + 99;
  }
  if (tailRule === 'round10') {
    return Math.round(value / 10) * 10;
  }
  return Math.round(value);
};

export const applyProfitRule = (items: AiInboundProduct[], rule: ProfitRule, mode: ManualApplyMode): AiInboundProduct[] => {
  return items.map((item) => {
    if (mode === 'untouched' && item.manualEdited) {
      return item;
    }

    let retailPrice = item.retailPrice;
    if (rule.priceMode === 'fixed') {
      retailPrice = item.costPrice + rule.fixedAmount;
    } else if (rule.priceMode === 'rate') {
      retailPrice = item.costPrice / (1 - rule.targetRate / 100);
    } else {
      retailPrice = item.costPrice * rule.multiple;
    }
    retailPrice = applyTailRule(retailPrice, rule.tailRule);

    let tagPrice = retailPrice;
    if (rule.tagRule === 'up20') {
      tagPrice = applyTailRule(retailPrice * 1.2, rule.tailRule);
    } else if (rule.tagRule === 'custom') {
      tagPrice = applyTailRule(retailPrice * rule.tagMultiple, rule.tailRule);
    }

    return {
      ...item,
      retailPrice,
      tagPrice
    };
  });
};
