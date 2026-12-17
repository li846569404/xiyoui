export type GoodsStatus = '正常' | '低库存' | '零库存' | '停用';
export type StockFlowType = '入库' | '销售出库' | '退货入库' | '盘点调整' | '手动调整';
export type WarningType = '低库存' | '零库存' | '滞销' | '需要补货';

export interface GoodsSku {
  id: string;
  skuCode: string;
  barcode: string;
  color: string;
  size: string;
  costPrice: number;
  retailPrice: number;
  tagPrice: number;
  stock: number;
  warningStock: number;
  status: GoodsStatus;
}

export interface GoodsSpu {
  id: string;
  name: string;
  styleNo: string;
  category: string;
  brand: string;
  season: string;
  year: string;
  imageClass: string;
  remark: string;
  status: GoodsStatus;
  skus: GoodsSku[];
}

export interface GoodsQuery {
  keyword: string;
  category: string;
  stockStatus: string;
}

export interface StockFlow {
  id: string;
  type: StockFlowType;
  goodsName: string;
  styleNo: string;
  skuCode: string;
  barcode: string;
  beforeStock: number;
  changeQty: number;
  afterStock: number;
  relatedNo: string;
  operator: string;
  operatedAt: string;
  remark: string;
}

export interface StockWarning {
  id: string;
  type: WarningType;
  goodsName: string;
  styleNo: string;
  skuCode: string;
  color: string;
  size: string;
  stock: number;
  warningStock: number;
  suggestion: string;
}
