import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { MerchantDashboardQuery, MerchantDashboardSummaryVO } from './types';

export function getMerchantDashboardSummary(params: MerchantDashboardQuery): AxiosPromise<MerchantDashboardSummaryVO> {
  return request({
    url: '/xiye/merchant/dashboard/summary',
    method: 'get',
    params
  });
}

