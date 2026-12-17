export interface PlatformPackageQuery extends PageQuery {
  packageCode?: string;
  packageName?: string;
  status?: string;
}

export interface PlatformPackageForm {
  packageId?: string | number;
  packageCode: string;
  packageName: string;
  packageDesc?: string;
  price: number;
  durationDays: number;
  storeLimit: number;
  staffLimit: number;
  goodsLimit: number;
  aiQuota: number;
  labelPrintLimit: number;
  sortOrder: number;
  status: string;
  isDefaultTrial: string;
  featureConfig: string;
  remark?: string;
}

export interface PlatformPackageVO extends PlatformPackageForm {
  packageId: string | number;
  createTime?: string;
}
