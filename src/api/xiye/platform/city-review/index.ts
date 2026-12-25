import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformCityPostVO, PlatformCityReviewQuery } from './types';

export function listPlatformCityPosts(params: PlatformCityReviewQuery): AxiosPromise<PageResult<PlatformCityPostVO>> {
  return request({
    url: '/xiye/platform/city-post/list',
    method: 'get',
    params
  });
}

export function getPlatformCityPost(postId: string): AxiosPromise<PlatformCityPostVO> {
  return request({
    url: `/xiye/platform/city-post/${postId}`,
    method: 'get'
  });
}

export function approvePlatformCityPost(postId: string, reason?: string): AxiosPromise<PlatformCityPostVO> {
  return request({
    url: `/xiye/platform/city-post/${postId}/approve`,
    method: 'post',
    data: { reason }
  });
}

export function rejectPlatformCityPost(postId: string, reason: string): AxiosPromise<PlatformCityPostVO> {
  return request({
    url: `/xiye/platform/city-post/${postId}/reject`,
    method: 'post',
    data: { reason }
  });
}

export function offlinePlatformCityPost(postId: string, reason: string): AxiosPromise<PlatformCityPostVO> {
  return request({
    url: `/xiye/platform/city-post/${postId}/offline`,
    method: 'post',
    data: { reason }
  });
}
