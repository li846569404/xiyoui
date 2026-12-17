export interface MerchantStaffQuery extends PageQuery {
  keyword?: string;
  storeId?: string | number;
  staffRole?: string;
  status?: string;
}

export interface MerchantStaffForm {
  storeId: string | number | undefined;
  nickName: string;
  phoneNumber?: string;
  userName: string;
  password?: string;
  staffRole: string;
  status?: string;
  remark?: string;
}

export interface MerchantStaffVO {
  userId: string | number;
  bindId: string | number;
  userName: string;
  nickName: string;
  phoneNumber?: string;
  storeId?: string | number;
  storeName?: string;
  staffRole: string;
  staffRoleName: string;
  isOwner: string;
  status: string;
  lastLoginTime?: string;
  remark?: string;
}

