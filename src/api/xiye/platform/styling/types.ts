import type { StylingMaterialExt } from '../material/types';

export type StylingPlanAuditStatus = 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
export type StylingPlanPublishStatus = 'UNPUBLISHED' | 'SCHEDULED' | 'PUBLISHED' | 'OFFLINE';
export type StylingPlacement = 'inspiration' | 'home_recommend' | 'home_banner';
export type StylingPlanAction = 'beautyOnly' | 'fullLook';

export interface StylingPlanItemPayload {
  sourceType: 'material_outfit' | 'material_styling' | 'public_goods' | 'city_post_item';
  refId: string;
  refVersion?: number | null;
  slotType: string;
  itemRole: 'garment' | 'styling' | 'accessory';
  fullSet?: boolean;
  titleSnapshot: string;
  imageOssId?: string | null;
  refUsage?: string | null;
  extra?: Record<string, any>;
  sortOrder?: number;
}

export interface StylingPlanItemVo {
  planItemId?: string;
  sourceType: 'material_outfit' | 'material_styling' | 'public_goods' | 'city_post_item';
  refId: string;
  refVersion?: number | null;
  slotType: string;
  slotLabel?: string;
  itemRole: 'garment' | 'styling' | 'accessory';
  fullSet?: boolean;
  title: string;
  titleEn?: string;
  imageOssId?: string | null;
  imageUrl?: string;
  refUsage?: string | null;
  liveStatus?: string;
  liveVersion?: number | null;
  available?: boolean;
  issueMessage?: string | null;
  storeId?: string | null;
  storeName?: string | null;
  price?: number | string | null;
  stylingExt?: StylingMaterialExt | null;
  extra?: Record<string, any>;
  sortOrder?: number;
}

export interface StylingPlanCheckItem {
  key: string;
  label: string;
  passed: boolean;
  level: 'ok' | 'warning' | 'error';
  message: string;
  fixTarget?: string;
}

export interface StylingPlanPreflight {
  passed: boolean;
  canPublish: boolean;
  canSubmitReview: boolean;
  checks: StylingPlanCheckItem[];
}

export interface StylingPlanAuditLog {
  logId: string;
  versionNo: number;
  action: string;
  beforeStatus?: string;
  afterStatus?: string;
  note?: string;
  actorName?: string;
  createTime?: string;
}

export interface StylingPlanVo {
  planId: string;
  planCode: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  description?: string;
  coverOssId?: string | null;
  coverUrl?: string;
  bannerOssId?: string | null;
  bannerUrl?: string;
  currentVersion: number;
  publishedVersion?: number | null;
  auditStatus: StylingPlanAuditStatus;
  publishStatus: StylingPlanPublishStatus;
  publishMode: 'IMMEDIATE' | 'SCHEDULED';
  scheduledPublishTime?: string | null;
  publishedTime?: string | null;
  offlineTime?: string | null;
  placements: StylingPlacement[];
  actions: StylingPlanAction[];
  bannerId?: string | null;
  sortOrder: number;
  styleTags: string[];
  occasionTags: string[];
  reviewNote?: string | null;
  offlineReason?: string | null;
  optimisticLock?: number;
  itemCount?: number;
  favorited?: boolean;
  updateTime?: string;
  createTime?: string;
  items?: StylingPlanItemVo[];
  preflight?: StylingPlanPreflight;
  auditLogs?: StylingPlanAuditLog[];
}

export interface StylingPlanForm {
  planCode?: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  description?: string;
  coverOssId?: string | null;
  bannerOssId?: string | null;
  placements?: StylingPlacement[];
  actions?: StylingPlanAction[];
  publishMode?: 'IMMEDIATE' | 'SCHEDULED';
  scheduledPublishTime?: string | null;
  sortOrder?: number;
  styleTags?: string[];
  occasionTags?: string[];
  optimisticLock?: number;
  items?: StylingPlanItemPayload[];
}

export interface SelectablePublicGoods {
  sourceType: 'public_goods';
  refId: string;
  title: string;
  category?: string;
  slotType: string;
  itemRole: 'garment' | 'accessory';
  imageOssId?: string | null;
  imageUrl?: string;
  storeId?: string | null;
  storeName?: string | null;
  price?: number | string | null;
}
