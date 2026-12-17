export interface PlatformStaffQuery extends PageQuery {
  tenantId?: string;
  keyword?: string;
  storeId?: string | number;
  staffRole?: string;
  status?: string;
}

export interface PlatformStaffForm {
  tenantId: string;
  storeId: string | number | undefined;
  nickName: string;
  phoneNumber?: string;
  userName: string;
  password?: string;
  staffRole: string;
  status?: string;
  remark?: string;
}

export interface PlatformStaffVO {
  userId: string | number;
  bindId: string | number;
  tenantId: string;
  merchantName: string;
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
