import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { MerchantContextVO, MerchantStoreVO } from './types';

export function getMerchantContext(): AxiosPromise<MerchantContextVO> {
  return request({
    url: '/xiye/merchant/context',
    method: 'get'
  });
}

export function listMyStores(): AxiosPromise<MerchantStoreVO[]> {
  return request({
    url: '/xiye/merchant/store/myStores',
    method: 'get'
  });
}

