import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { MerchantStoreForm, MerchantStoreQuery, MerchantStoreVO } from './types';

export function listMerchantStore(params: MerchantStoreQuery): AxiosPromise<PageResult<MerchantStoreVO>> {
  return request({
    url: '/xiye/merchant/store/list',
    method: 'get',
    params
  });
}

export function getMerchantStore(storeId: string | number): AxiosPromise<MerchantStoreVO> {
  return request({
    url: `/xiye/merchant/store/${storeId}`,
    method: 'get'
  });
}

export function addMerchantStore(data: MerchantStoreForm): AxiosPromise<void> {
  return request({
    url: '/xiye/merchant/store',
    method: 'post',
    data
  });
}

export function updateMerchantStore(storeId: string | number, data: MerchantStoreForm): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/store/${storeId}`,
    method: 'put',
    data
  });
}

export function changeMerchantStoreStatus(storeId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/store/${storeId}/status`,
    method: 'put',
    data: { status }
  });
}

export function setDefaultMerchantStore(storeId: string | number): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/store/${storeId}/default`,
    method: 'put'
  });
}

