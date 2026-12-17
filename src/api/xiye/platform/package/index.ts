import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformPackageForm, PlatformPackageQuery, PlatformPackageVO } from './types';

export function listPackage(params: PlatformPackageQuery): AxiosPromise<PageResult<PlatformPackageVO>> {
  return request({
    url: '/xiye/platform/package/list',
    method: 'get',
    params
  });
}

export function getPackage(packageId: string | number): AxiosPromise<PlatformPackageVO> {
  return request({
    url: `/xiye/platform/package/${packageId}`,
    method: 'get'
  });
}

export function addPackage(data: PlatformPackageForm): AxiosPromise<void> {
  return request({
    url: '/xiye/platform/package',
    method: 'post',
    data
  });
}

export function updatePackage(packageId: string | number, data: PlatformPackageForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/package/${packageId}`,
    method: 'put',
    data
  });
}

export function changePackageStatus(packageId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/package/${packageId}/status`,
    method: 'put',
    data: { status }
  });
}

export function delPackage(packageId: string | number): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/package/${packageId}`,
    method: 'delete'
  });
}
