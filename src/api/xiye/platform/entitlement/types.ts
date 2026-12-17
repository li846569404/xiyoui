export interface PlatformEntitlementQuery extends PageQuery {
  merchantName?: string;
  packageCode?: string;
  status?: string;
  expireStatus?: string;
}

export interface PlatformEntitlementForm {
  packageCode: string;
  packageName: string;
  expireTime: string;
  storeLimit: number;
  staffLimit: number;
  goodsLimit: number;
  aiTotalQuota: number;
  labelPrintLimit: number;
  featureConfig: string;
  status: string;
  remark: string;
}

export interface PlatformEntitlementVO extends PlatformEntitlementForm {
  tenantId: string;
  merchantName: string;
  startTime?: string;
  usedStoreCount: number;
  usedStaffCount: number;
  aiUsedQuota: number;
  aiRemainQuota: number;
}
