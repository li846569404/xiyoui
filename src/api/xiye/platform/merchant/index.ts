import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type {
  PlatformMerchantEditForm,
  PlatformMerchantQuery,
  PlatformMerchantRegisterForm,
  PlatformMerchantRegisterVO,
  PlatformMerchantStatusForm,
  PlatformMerchantVO
} from './types';

// 查询平台商户列表
export function listMerchant(params: PlatformMerchantQuery): AxiosPromise<PageResult<PlatformMerchantVO>> {
  return request({
    url: '/xiye/platform/merchant/list',
    method: 'get',
    params
  });
}

// 查询平台商户详情
export function getMerchant(id: string | number): AxiosPromise<PlatformMerchantVO> {
  return request({
    url: `/xiye/platform/merchant/${id}`,
    method: 'get'
  });
}

// 平台注册开通OOTD商户
export function registerMerchant(data: PlatformMerchantRegisterForm): AxiosPromise<PlatformMerchantRegisterVO> {
  return request({
    url: '/xiye/platform/merchant/register',
    method: 'post',
    data
  });
}

// 修改平台商户基础信息
export function updateMerchant(id: string | number, data: PlatformMerchantEditForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/merchant/${id}`,
    method: 'put',
    data
  });
}

// 修改平台商户状态
export function changeMerchantStatus(id: string | number, data: PlatformMerchantStatusForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/merchant/${id}/status`,
    method: 'put',
    data
  });
}
