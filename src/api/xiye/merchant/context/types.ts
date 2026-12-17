export interface MerchantStoreVO {
  storeId: string | number;
  tenantId?: string;
  storeName: string;
  storeCode?: string;
  contactName?: string;
  contactPhone?: string;
  address?: string;
  isDefault?: string;
  status?: string;
  remark?: string;
  createTime?: string;
}

export interface MerchantContextVO {
  userId: string | number;
  tenantId: string;
  merchantName: string;
  currentStoreId: string | number;
  currentStoreName: string;
  staffRole: string;
  isOwner: string;
  canAllStore: boolean;
  stores: MerchantStoreVO[];
}
