import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformDashboardSummary } from './types';

export function getPlatformDashboardSummary(): AxiosPromise<PlatformDashboardSummary> {
  return request({
    url: '/xiye/platform/dashboard/summary',
    method: 'get'
  });
}
