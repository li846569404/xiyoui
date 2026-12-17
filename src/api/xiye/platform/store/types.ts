export interface PlatformStoreQuery extends PageQuery {
  merchantName?: string;
  storeName?: string;
  contactPhone?: string;
  status?: string;
}

export interface PlatformStoreForm {
  storeName: string;
  contactName?: string;
  contactPhone?: string;
  address?: string;
  status: string;
  remark?: string;
}

export interface PlatformStoreVO extends PlatformStoreForm {
  storeId: string | number;
  tenantId: string;
  merchantName: string;
  storeCode: string;
  isDefault: string;
  createTime: string;
}
