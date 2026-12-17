export interface MerchantGoodsQuery extends PageQuery {
  storeId?: string | number;
  allStore?: boolean;
  keyword?: string;
  categoryId?: string | number;
  stockStatus?: string;
}

export interface MerchantGoodsCategoryVO {
  categoryId: string | number;
  parentId?: string | number;
  ancestors?: string;
  categoryName: string;
  status?: string;
  orderNum?: number;
  remark?: string;
}

export interface MerchantGoodsCategoryForm {
  parentId: string | number;
  categoryName: string;
  status?: string;
  orderNum?: number;
  remark?: string;
}

export interface MerchantGoodsForm {
  categoryId?: string | number;
  goodsName: string;
  styleNo: string;
  brand?: string;
  season?: string;
  goodsYear?: string;
  mainImage?: string | number;
  status?: string;
  remark?: string;
}

export interface MerchantGoodsSkuForm {
  skuId?: string | number;
  colorName?: string;
  sizeName?: string;
  costPrice?: number;
  salePrice?: number;
  tagPrice?: number;
  warnStock?: number;
  status?: string;
  remark?: string;
}

export interface MerchantGoodsSkuSaveForm {
  skuList: MerchantGoodsSkuForm[];
}

export interface MerchantGoodsSkuVO {
  skuId: string | number;
  spuId?: string | number;
  goodsName?: string;
  styleNo?: string;
  categoryName?: string;
  skuCode?: string;
  barcode?: string;
  colorName?: string;
  sizeName?: string;
  costPrice?: number;
  salePrice?: number;
  tagPrice?: number;
  warnStock?: number;
  currentQty?: number;
  lockedQty?: number;
  availableQty?: number;
  status?: string;
}

export interface MerchantGoodsVO {
  spuId: string | number;
  goodsName: string;
  styleNo?: string;
  categoryId?: string | number;
  categoryName?: string;
  brand?: string;
  season?: string;
  goodsYear?: string;
  mainImage?: string | number;
  status?: string;
  remark?: string;
  skuCount: number;
  totalStock: number;
  lockedStock: number;
  availableStock: number;
  warningSkuCount: number;
  minSalePrice?: number;
  maxSalePrice?: number;
  minTagPrice?: number;
  maxTagPrice?: number;
  stockStatus: string;
  skus: MerchantGoodsSkuVO[];
}

export interface MerchantStockLogVO {
  logId: string | number;
  storeId?: string | number;
  storeName?: string;
  spuId?: string | number;
  skuId?: string | number;
  goodsName?: string;
  styleNo?: string;
  skuCode?: string;
  barcode?: string;
  colorName?: string;
  sizeName?: string;
  flowType?: string;
  bizType?: string;
  bizId?: string | number;
  bizNo?: string;
  beforeQty?: number;
  changeQty?: number;
  afterQty?: number;
  operatorId?: string | number;
  createTime?: string;
  remark?: string;
}

export interface MerchantStockWarningVO {
  spuId: string | number;
  skuId: string | number;
  warningType: string;
  goodsName?: string;
  styleNo?: string;
  skuCode?: string;
  barcode?: string;
  colorName?: string;
  sizeName?: string;
  currentQty?: number;
  warnStock?: number;
  suggestion?: string;
}
