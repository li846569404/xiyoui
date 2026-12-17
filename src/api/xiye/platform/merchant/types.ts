export interface PlatformMerchantQuery extends PageQuery {
  merchantName?: string;
  contactName?: string;
  contactPhone?: string;
  ownerUsername?: string;
  packageCode?: string;
  status?: string;
  expireStatus?: string;
  beginTime?: string;
  endTime?: string;
}

export interface PlatformMerchantRegisterForm {
  merchantName: string;
  contactName: string;
  contactPhone: string;
  ownerUsername: string;
  ownerPassword: string;
  defaultStoreName: string;
  defaultStoreAddress: string;
  packageCode: string;
  packageName: string;
  expireTime: string;
  storeLimit: number;
  staffLimit: number;
  aiQuota: number;
  status: string;
  remark: string;
}

export interface PlatformMerchantEditForm {
  merchantName: string;
  contactName: string;
  contactPhone: string;
  packageCode: string;
  packageName: string;
  expireTime: string;
  storeLimit: number;
  staffLimit: number;
  aiQuota: number;
  status: string;
  remark: string;
}

export interface PlatformMerchantStatusForm {
  status: string;
}

export interface PlatformMerchantRegisterVO {
  tenantId: string;
  merchantName: string;
  ownerUserId: string | number;
  ownerUsername: string;
  defaultStoreId: string | number;
  defaultStoreName: string;
  packageName: string;
  expireTime: string;
  status: string;
}

export interface PlatformMerchantVO {
  id: string | number;
  tenantId: string;
  merchantName: string;
  contactName: string;
  contactPhone: string;
  ownerUserId: string | number;
  ownerUsername: string;
  defaultStoreId: string | number;
  defaultStoreName: string;
  packageCode: string;
  packageName: string;
  expireTime: string;
  storeLimit: number;
  usedStoreCount: number;
  staffLimit: number;
  usedStaffCount: number;
  aiQuota: number;
  aiUsedQuota: number;
  aiRemainQuota: number;
  status: string;
  createTime: string;
  remark: string;
}
