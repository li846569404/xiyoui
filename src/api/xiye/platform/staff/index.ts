import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformStaffForm, PlatformStaffQuery, PlatformStaffVO } from './types';

export function listPlatformStaff(params: PlatformStaffQuery): AxiosPromise<PageResult<PlatformStaffVO>> {
  return request({
    url: '/xiye/platform/staff/list',
    method: 'get',
    params
  });
}

export function getPlatformStaff(userId: string | number): AxiosPromise<PlatformStaffVO> {
  return request({
    url: `/xiye/platform/staff/${userId}`,
    method: 'get'
  });
}

export function addPlatformStaff(data: PlatformStaffForm): AxiosPromise<void> {
  return request({
    url: '/xiye/platform/staff',
    method: 'post',
    data
  });
}

export function updatePlatformStaff(userId: string | number, data: PlatformStaffForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/staff/${userId}`,
    method: 'put',
    data
  });
}

export function changePlatformStaffStatus(userId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/staff/${userId}/status`,
    method: 'put',
    data: { status }
  });
}

export function resetPlatformStaffPassword(userId: string | number, password: string): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/staff/${userId}/resetPassword`,
    method: 'put',
    data: { password }
  });
}
