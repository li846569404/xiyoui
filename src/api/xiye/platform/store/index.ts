import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformStoreForm, PlatformStoreQuery, PlatformStoreVO } from './types';

export function listPlatformStore(params: PlatformStoreQuery): AxiosPromise<PageResult<PlatformStoreVO>> {
  return request({
    url: '/xiye/platform/store/list',
    method: 'get',
    params
  });
}

export function getPlatformStore(storeId: string | number): AxiosPromise<PlatformStoreVO> {
  return request({
    url: `/xiye/platform/store/${storeId}`,
    method: 'get'
  });
}

export function updatePlatformStore(storeId: string | number, data: PlatformStoreForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/store/${storeId}`,
    method: 'put',
    data
  });
}

export function changePlatformStoreStatus(storeId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/store/${storeId}/status`,
    method: 'put',
    data: { status }
  });
}
