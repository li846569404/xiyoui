import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { MerchantStaffForm, MerchantStaffQuery, MerchantStaffVO } from './types';

export function listMerchantStaff(params: MerchantStaffQuery): AxiosPromise<PageResult<MerchantStaffVO>> {
  return request({
    url: '/xiye/merchant/staff/list',
    method: 'get',
    params
  });
}

export function getMerchantStaff(userId: string | number): AxiosPromise<MerchantStaffVO> {
  return request({
    url: `/xiye/merchant/staff/${userId}`,
    method: 'get'
  });
}

export function addMerchantStaff(data: MerchantStaffForm): AxiosPromise<void> {
  return request({
    url: '/xiye/merchant/staff',
    method: 'post',
    data
  });
}

export function updateMerchantStaff(userId: string | number, data: MerchantStaffForm): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/staff/${userId}`,
    method: 'put',
    data
  });
}

export function changeMerchantStaffStatus(userId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/staff/${userId}/status`,
    method: 'put',
    data: { status }
  });
}

export function resetMerchantStaffPassword(userId: string | number, password: string): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/staff/${userId}/resetPassword`,
    method: 'put',
    data: { password }
  });
}

