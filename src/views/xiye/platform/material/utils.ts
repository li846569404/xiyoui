import type { MaterialKind, MaterialStatus, MaterialTerm } from '@/api/xiye/platform/material/types';

export const sourceLabels: Record<string, string> = {
  OPEN_PACK: '官方开源包',
  OWN_AUTHORIZED: '平台自制',
  MERCHANT_AUTHORIZED: '商家授权',
  AI_ORIGINAL: 'AI 原创',
  OFFICIAL: '官方来源'
};

export const statusLabels: Record<string, string> = {
  DRAFT: '草稿',
  PENDING_REVIEW: '待审核',
  PUBLISHED: '已上架',
  REJECTED: '已驳回',
  OFFLINE: '已下架',
  ARCHIVED: '已归档',
  QUEUED: '排队中',
  RUNNING: '生成中',
  PAUSED: '已暂停',
  COMPLETED: '已完成',
  FAILED: '失败',
  CANCELLED: '已取消',
  PENDING: '待执行',
  SUCCEEDED: '成功',
  SKIPPED: '跳过',
  UPLOADED: '已上传',
  PREVIEWED: '已预检'
};

export const statusTypes: Record<string, 'success' | 'warning' | 'info' | 'danger' | 'primary'> = {
  DRAFT: 'info',
  PENDING_REVIEW: 'warning',
  PUBLISHED: 'success',
  REJECTED: 'danger',
  OFFLINE: 'info',
  ARCHIVED: 'info',
  QUEUED: 'warning',
  RUNNING: 'primary',
  PAUSED: 'warning',
  COMPLETED: 'success',
  FAILED: 'danger',
  CANCELLED: 'info',
  PENDING: 'warning',
  SUCCEEDED: 'success',
  SKIPPED: 'info',
  UPLOADED: 'warning',
  PREVIEWED: 'primary'
};

export const mediaLabels: Record<string, string> = {
  WHITE_MODEL: '白模',
  LINE_ART: '线稿',
  SKELETON: '骨架',
  KEYPOINTS: '关键点',
  OUTFIT_VIEW: '整套视图',
  ORIGINAL: '原图',
  OTHER: '其他'
};

export const kindLabels: Record<MaterialKind, string> = {
  pose: '姿势',
  outfit: '服装',
  styling: '妆造'
};

export const sourceTagType: Record<string, 'success' | 'warning' | 'primary' | 'info'> = {
  OPEN_PACK: 'success',
  OWN_AUTHORIZED: 'primary',
  AI_ORIGINAL: 'warning'
};

export function label(value?: string): string {
  if (!value) return '';
  return statusLabels[value] || sourceLabels[value] || mediaLabels[value] || value;
}

export function statusType(value?: string): 'success' | 'warning' | 'info' | 'danger' | 'primary' {
  if (!value) return 'info';
  return statusTypes[value] || 'info';
}

export function mediaLabel(value?: string): string {
  return value ? mediaLabels[value] || value : '';
}

export function money(value?: string | number | null, currency = 'CNY'): string {
  if (value === null || value === undefined || value === '') return '未配置';
  const num = Number(value);
  if (!Number.isFinite(num)) return '未配置';
  return `${num.toFixed(2)} ${currency}`;
}

export function moneyRaw(value?: string | number | null): string {
  if (value === null || value === undefined || value === '') return '';
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  return num.toFixed(2);
}

export function parseJson<T = any>(value?: string | null, fallback?: T): T | typeof fallback {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function prettyJson(value?: string | null): string {
  if (!value) return '';
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

export function sortTermsByDimension(terms: MaterialTerm[]): MaterialTerm[] {
  return terms.toSorted((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

export function filterHierarchy(terms: MaterialTerm[], parentCode?: string | null): MaterialTerm[] {
  if (!parentCode) return terms;
  return terms.filter((term) => term.parentCode === parentCode);
}

export function orderLabel(code: string): string {
  if (code === 'source') return '来源顺序';
  if (code === 'sort') return '运营排序';
  if (code === 'updated') return '最近更新';
  if (code === 'title') return '标题';
  return code;
}
