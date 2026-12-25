import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type {
  BannerTargetOption,
  HomeBannerForm,
  HomeBannerPublicItem,
  HomeBannerQuery,
  HomeBannerUploadResult,
  HomeBannerVO
} from './types';

export interface HomeBannerPageResult {
  rows: HomeBannerVO[];
  total: number;
}

export function listHomeBanners(params: HomeBannerQuery): AxiosPromise<HomeBannerPageResult> {
  return request({
    url: '/xiye/platform/banner/list',
    method: 'get',
    params
  });
}

export function getHomeBanner(bannerId: string): AxiosPromise<HomeBannerVO> {
  return request({
    url: `/xiye/platform/banner/${bannerId}`,
    method: 'get'
  });
}

export function addHomeBanner(data: HomeBannerForm): AxiosPromise<HomeBannerVO> {
  return request({
    url: '/xiye/platform/banner',
    method: 'post',
    data
  });
}

export function updateHomeBanner(data: HomeBannerForm): AxiosPromise<HomeBannerVO> {
  return request({
    url: '/xiye/platform/banner',
    method: 'put',
    data
  });
}

export function updateHomeBannerStatus(bannerId: string, status: '0' | '1'): AxiosPromise<HomeBannerVO> {
  return request({
    url: '/xiye/platform/banner/status',
    method: 'put',
    data: { bannerId, status }
  });
}

export function updateHomeBannerSort(bannerId: string, sortOrder: number): AxiosPromise<HomeBannerVO> {
  return request({
    url: '/xiye/platform/banner/sort',
    method: 'put',
    data: { bannerId, sortOrder }
  });
}

export function deleteHomeBanners(bannerIds: string | string[]): AxiosPromise<void> {
  const ids = Array.isArray(bannerIds) ? bannerIds.join(',') : bannerIds;
  return request({
    url: `/xiye/platform/banner/${ids}`,
    method: 'delete'
  });
}

export function uploadHomeBannerImage(file: File): AxiosPromise<HomeBannerUploadResult> {
  const formData = new FormData();
  formData.append('file', file);
  return request({
    url: '/xiye/platform/banner/upload',
    method: 'post',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  });
}

export function searchBannerTargets(jumpType: string, keyword?: string): AxiosPromise<BannerTargetOption[]> {
  return request({
    url: '/xiye/platform/banner/targets',
    method: 'get',
    params: { jumpType, keyword: keyword || undefined }
  });
}

export function previewActiveHomeBanners(): AxiosPromise<HomeBannerPublicItem[]> {
  return request({
    url: '/xiye/platform/banner/preview',
    method: 'get'
  });
}
