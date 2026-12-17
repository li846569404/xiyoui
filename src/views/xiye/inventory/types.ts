export type InventoryStatus = '草稿' | '盘点中' | '待确认' | '已完成' | '已作废';
export type InventoryScope = '全部商品' | '按分类' | '自定义商品';
export type InventoryMethod = '扫码盘点' | '手动录入' | '导入盘点表';
export type DifferenceType = '盘盈' | '盘亏' | '无差异' | '未盘';

export interface InventoryItem {
  id: string;
  goodsName: string;
  styleNo: string;
  skuCode: string;
  barcode: string;
  color: string;
  size: string;
  category: string;
  brand: string;
  imageClass: string;
  bookStock: number;
  actualStock?: number;
  retailPrice: number;
  costPrice: number;
  status: string;
  remark?: string;
}

export interface InventoryOrder {
  id: string;
  inventoryNo: string;
  storeName: string;
  scope: InventoryScope;
  scopeText: string;
  method: InventoryMethod;
  status: InventoryStatus;
  creator: string;
  createdAt: string;
  remark?: string;
  items: InventoryItem[];
  confirmedAt?: string;
}

export interface InventoryAdjustment {
  id: string;
  skuCode: string;
  goodsName: string;
  beforeStock: number;
  changeQty: number;
  afterStock: number;
  relatedNo: string;
  operator: string;
  operatedAt: string;
}

export interface InventoryLog {
  id: string;
  action: string;
  operator: string;
  operatedAt: string;
  remark: string;
}
