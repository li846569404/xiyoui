import request from '@/utils/request';
import type { AxiosPromise } from '@/utils/api-types';
import type { PageResult } from '@/api/types';
import type {
  SelectablePublicGoods,
  StylingPlanAction,
  StylingPlanForm,
  StylingPlanPreflight,
  StylingPlanVo,
  StylingPlacement
} from './types';

const BASE = '/xiye/platform/styling/plans';

export function listStylingPlans(params: {
  keyword?: string;
  auditStatus?: string;
  publishStatus?: string;
  placement?: string;
  pageNum?: number;
  pageSize?: number;
}): AxiosPromise<PageResult<StylingPlanVo>> {
  return request({ url: BASE, method: 'get', params });
}

export function getStylingPlan(planId: string): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}`, method: 'get' });
}

export function createStylingPlan(data: StylingPlanForm): AxiosPromise<StylingPlanVo> {
  return request({ url: BASE, method: 'post', data });
}

export function updateStylingPlan(planId: string, data: StylingPlanForm): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}`, method: 'put', data });
}

export function copyStylingPlan(planId: string): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}/copy`, method: 'post' });
}

export function uploadStylingPlanImage(file: File): AxiosPromise<{
  ossId: string;
  previewUrl: string;
  width?: number;
  height?: number;
}> {
  const form = new FormData();
  form.append('file', file);
  return request({
    url: `${BASE}/upload-image`,
    method: 'post',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data', repeatSubmit: false }
  });
}

export function listSelectablePublicGoods(keyword?: string): AxiosPromise<SelectablePublicGoods[]> {
  return request({ url: `${BASE}/selectable-goods`, method: 'get', params: { keyword } });
}

export function preflightStylingPlan(planId: string): AxiosPromise<StylingPlanPreflight> {
  return request({ url: `${BASE}/${planId}/preflight`, method: 'get' });
}

export function submitStylingPlanReview(planId: string): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}/submit`, method: 'post' });
}

export function reviewStylingPlan(
  planId: string,
  data: { action: 'APPROVE' | 'REJECT'; note?: string; versionNo?: number }
): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}/review`, method: 'post', data });
}

export function publishStylingPlan(
  planId: string,
  data: {
    publishMode?: 'IMMEDIATE' | 'SCHEDULED';
    scheduledPublishTime?: string | null;
    placements?: StylingPlacement[];
    actions?: StylingPlanAction[];
    title?: string;
    titleEn?: string;
    coverOssId?: string | null;
    bannerOssId?: string | null;
    optimisticLock?: number;
  }
): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}/publish`, method: 'post', data });
}

export function cancelStylingPlanSchedule(planId: string): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}/cancel-schedule`, method: 'post' });
}

export function offlineStylingPlan(planId: string, reason?: string): AxiosPromise<StylingPlanVo> {
  return request({ url: `${BASE}/${planId}/offline`, method: 'post', data: { reason } });
}
