import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformEntitlementForm, PlatformEntitlementQuery, PlatformEntitlementVO } from './types';

export function listEntitlement(params: PlatformEntitlementQuery): AxiosPromise<PageResult<PlatformEntitlementVO>> {
  return request({
    url: '/xiye/platform/entitlement/list',
    method: 'get',
    params
  });
}

export function getEntitlement(tenantId: string): AxiosPromise<PlatformEntitlementVO> {
  return request({
    url: `/xiye/platform/entitlement/${tenantId}`,
    method: 'get'
  });
}

export function updateEntitlement(tenantId: string, data: PlatformEntitlementForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/entitlement/${tenantId}`,
    method: 'put',
    data
  });
}
