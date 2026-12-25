export interface PlatformCityPinVO {
  postItemId: string;
  x: number;
  y: number;
}

export interface PlatformCityPhotoVO {
  url: string;
  ossId?: string;
  pins: PlatformCityPinVO[];
}

export interface PlatformCityItemVO {
  postItemId: string;
  postId: string;
  name: string;
  category: string;
  imageUrl?: string | null;
  color?: string;
  storeName?: string;
  price?: string | null;
  availability: 'available' | 'sold_out' | 'unavailable' | 'inspiration';
}

export interface PlatformCityAuditLogVO {
  id: string;
  action: string;
  fromStatus?: string;
  toStatus: string;
  operatorId: string;
  operatorName?: string;
  reason?: string;
  createTime?: string;
}

export interface PlatformCityPostVO {
  postId: string;
  authorType: 'merchant' | 'personal';
  authorName: string;
  avatarUrl?: string;
  title: string;
  description?: string;
  cityCode: string;
  cityName?: string;
  publicStoreAddress?: string;
  style?: string;
  occasion?: string;
  season?: string;
  coverUrl: string;
  publishStatus: string;
  auditStatus: 'draft' | 'pending' | 'approved' | 'rejected' | 'offline' | 'withdrawn';
  auditReason?: string;
  auditTime?: string;
  storeId?: string;
  createTime?: string;
  updateTime?: string;
  photos: PlatformCityPhotoVO[];
  items: PlatformCityItemVO[];
  auditLogs?: PlatformCityAuditLogVO[];
}

export interface PlatformCityReviewQuery {
  pageNum: number;
  pageSize: number;
  auditStatus?: string;
  authorType?: string;
  cityCode?: string;
  keyword?: string;
}
