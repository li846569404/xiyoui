export type BannerJumpType =
  | 'none'
  | 'wardrobe'
  | 'outfit'
  | 'city'
  | 'square'
  | 'city_post'
  | 'public_store'
  | 'styling_plan';

export type BannerDisplayStatus = 'disabled' | 'pending' | 'active' | 'ended';

export interface HomeBannerQuery {
  pageNum: number;
  pageSize: number;
  bannerName?: string;
  status?: string;
  displayStatus?: string;
}

export interface HomeBannerVO {
  bannerId: string;
  bannerName: string;
  imageOssId: string;
  imageUrl?: string;
  imageDescription?: string;
  jumpType: BannerJumpType;
  targetId?: string | null;
  targetName?: string | null;
  targetValid?: boolean;
  sortOrder: number;
  startTime?: string | null;
  endTime?: string | null;
  status: '0' | '1';
  displayStatus: BannerDisplayStatus;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export interface HomeBannerForm {
  bannerId?: string;
  bannerName: string;
  imageOssId: string;
  imageDescription?: string;
  jumpType: BannerJumpType;
  targetId?: string | null;
  sortOrder: number;
  startTime?: string | null;
  endTime?: string | null;
  status: '0' | '1';
  remark?: string;
}

export interface HomeBannerUploadResult {
  ossId: string;
  previewUrl: string;
  width?: number;
  height?: number;
  service?: string;
}

export interface BannerTargetOption {
  targetId: string;
  title: string;
  subtitle?: string;
  coverUrl?: string;
  cityCode?: string;
}

export interface HomeBannerPublicItem {
  bannerId: string;
  imageUrl: string;
  jumpType: BannerJumpType;
  targetId?: string | null;
  imageDescription?: string;
}
