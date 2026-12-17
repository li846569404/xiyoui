export type InboundStep = 'home' | 'upload' | 'recognizing' | 'confirm' | 'success';

export type ConfidenceMap = Partial<Record<'name' | 'styleNo' | 'color' | 'size' | 'quantity' | 'costPrice' | 'retailPrice' | 'tagPrice', number>>;

export interface AiInboundProduct {
  id: string;
  name: string;
  styleNo: string;
  color: string;
  size: string;
  quantity: number;
  costPrice: number;
  retailPrice: number;
  tagPrice: number;
  confidence: number;
  fieldConfidence: ConfidenceMap;
  sourceRemark: string;
  manualEdited?: boolean;
}

export interface InboundSummary {
  totalQuantity: number;
  totalCost: number;
  totalRetail: number;
  grossProfit: number;
  avgProfitRate: number;
}

export interface InboundConfirmResult {
  inboundId: string | number;
  inboundNo: string;
  totalQty: number;
  totalCostAmount: number;
  createdSpuCount: number;
  createdSkuCount: number;
  stockChangedCount: number;
}

export type PriceMode = 'fixed' | 'rate' | 'multiple';
export type TailRule = 'none' | 'to9' | 'to99' | 'round10';
export type TagRule = 'same' | 'up20' | 'custom';
export type ManualApplyMode = 'all' | 'untouched';

export interface ProfitRule {
  priceMode: PriceMode;
  fixedAmount: number;
  targetRate: number;
  multiple: number;
  tailRule: TailRule;
  tagRule: TagRule;
  tagMultiple: number;
}

export interface InboundTask {
  id: string;
  title: string;
  status: '待确认' | '已入库' | '识别中';
  imageCount: number;
  itemCount: number;
  confidence: number;
  createdAt: string;
  source: string;
  products: AiInboundProduct[];
}
