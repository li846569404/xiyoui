export interface MerchantDashboardQuery {
  storeId?: string | number;
  allStore?: boolean;
}

export interface MerchantDashboardSummaryVO {
  currentStoreId?: string | number;
  currentStoreName?: string;
  todaySaleAmount: number;
  todaySaleOrderCount: number;
  todaySaleQty: number;
  todayInboundQty: number;
  skuCount: number;
  stockTotalQty: number;
  stockWarningCount: number;
  aiTodayRecognizeCount: number;
  aiRemainQuota: number;
  todayLabelPrintCount: number;
  pendingStockCheckCount: number;
  printerStatus: string;
  sources: Record<string, string>;
}

