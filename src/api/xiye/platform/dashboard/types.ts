export interface PlatformDashboardMetrics {
  merchantTotal: number;
  poseTotal: number;
  outfitTotal: number;
  pendingReviewCount: number;
  pendingMaterialReviewCount: number;
  pendingCityReviewCount: number;
  paidMerchantCount: number;
  trialMerchantCount: number;
  expiringMerchantCount: number;
  expiredMerchantCount: number;
  todayNewMerchantCount: number;
  todayActiveStoreCount: number;
  todayAiRecognizeCount: number;
  todayLabelPrintCount: number;
  monthPackageRevenue: number;
}

export interface PlatformDashboardTrendPoint {
  label: string;
  value: number;
}

export interface PlatformDashboardMerchant {
  profileId?: string | number;
  tenantId: string;
  merchantName: string;
  contactName?: string;
  packageCode?: string;
  packageName?: string;
  aiTotalQuota?: number;
  aiUsedQuota?: number;
  aiRemainQuota?: number;
  status: string;
  expireTime?: string;
}

export interface PlatformDashboardTask {
  taskId: string | number;
  taskNo: string;
  tenantId?: string;
  merchantName?: string;
  status: string;
  imageCount?: number;
  quotaCost?: number;
  createTime?: string;
}

export interface PlatformDashboardOfflineAlert {
  tenantId?: string;
  merchantName?: string;
  storeId?: string | number;
  storeName?: string;
  status?: string;
  heartbeatAt?: string;
}

export interface PlatformDashboardSources {
  merchant: 'real' | 'not_ready';
  entitlement: 'real' | 'not_ready';
  ai: 'real' | 'not_ready';
  label: 'real' | 'not_ready';
  sales: 'real' | 'not_ready';
  printHelper: 'real' | 'not_ready';
  saasRevenue: 'real' | 'not_ready';
}

export interface PlatformDashboardSummary {
  metrics: PlatformDashboardMetrics;
  growthTrend: PlatformDashboardTrendPoint[];
  packageDistribution: PlatformDashboardTrendPoint[];
  expiringMerchants: PlatformDashboardMerchant[];
  aiUsageRank: PlatformDashboardMerchant[];
  recentAiTasks: PlatformDashboardTask[];
  offlineHelperAlerts: PlatformDashboardOfflineAlert[];
  sources: PlatformDashboardSources;
}
