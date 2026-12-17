export interface AiRecognitionItemVO {
  itemId: string | number;
  tenantId?: string;
  taskId: string | number;
  imageId?: string | number;
  goodsName?: string;
  styleNo?: string;
  colorName?: string;
  sizeName?: string;
  qty: number;
  costPrice: number;
  salePrice: number;
  tagPrice: number;
  confidence?: number;
  confidenceJson?: string;
  manualEdited?: string;
  confirmStatus?: string;
  remark?: string;
}

export interface AiRecognitionImageVO {
  imageId: string | number;
  tenantId?: string;
  taskId: string | number;
  imageSort?: number;
  ossId?: string | number;
  imageUrl?: string;
  status?: string;
  failReason?: string;
  remark?: string;
}

export interface AiRecognizeForm {
  storeId?: string | number;
  sourceType?: string;
  imageOssIds?: Array<string | number>;
  imageUrls?: string[];
  remark?: string;
}

export interface AiRecognizeVO {
  taskId: string | number;
  taskNo: string;
  storeId?: string | number;
  status: string;
  itemCount: number;
  avgConfidence?: number;
  quotaCost?: number;
  items: AiRecognitionItemVO[];
  warnings: string[];
  message?: string;
}

export interface AiRecognitionTaskDetailVO {
  taskId: string | number;
  tenantId?: string;
  storeId?: string | number;
  taskNo: string;
  sourceType?: string;
  imageCount?: number;
  status: string;
  avgConfidence?: number;
  quotaCost?: number;
  operatorId?: string | number;
  confirmTime?: string;
  remark?: string;
  images: AiRecognitionImageVO[];
  items: AiRecognitionItemVO[];
  warnings: string[];
}

export interface AiRecognitionOverviewVO {
  currentStoreId?: string | number;
  currentStoreName?: string;
  aiQuotaTotal: number;
  aiQuotaRemain: number;
  todayRecognizeCount: number;
  waitConfirmCount: number;
  successRate: number;
  averageProcessSeconds?: number;
  averageProcessStatus?: string;
}

export interface AiRecognitionHistoryVO {
  taskId: string | number;
  storeId?: string | number;
  storeName?: string;
  taskNo: string;
  sourceType?: string;
  imageCount?: number;
  itemCount?: number;
  status: string;
  avgConfidence?: number;
  quotaCost?: number;
  createTime?: string;
  remark?: string;
}

export interface AiInboundConfirmForm {
  storeId?: string | number;
  selectedItemIds: Array<string | number>;
  autoCreateGoods?: boolean;
  autoCreateSku?: boolean;
  overwritePrice?: boolean;
  remark?: string;
}

export interface AiInboundConfirmVO {
  inboundId: string | number;
  inboundNo: string;
  totalQty: number;
  totalCostAmount: number;
  createdSpuCount: number;
  createdSkuCount: number;
  stockChangedCount: number;
}
