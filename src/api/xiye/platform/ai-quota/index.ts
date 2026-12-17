import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { AiQuotaAdjustForm, AiQuotaRecordQuery, AiQuotaRecordVO, PlatformAiQuotaQuery, PlatformAiQuotaVO } from './types';

export function listAiQuota(params: PlatformAiQuotaQuery): AxiosPromise<PageResult<PlatformAiQuotaVO>> {
  return request({
    url: '/xiye/platform/aiQuota/list',
    method: 'get',
    params
  });
}

export function getAiQuota(tenantId: string): AxiosPromise<PlatformAiQuotaVO> {
  return request({
    url: `/xiye/platform/aiQuota/${tenantId}`,
    method: 'get'
  });
}

export function grantAiQuota(tenantId: string, data: AiQuotaAdjustForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/aiQuota/${tenantId}/grant`,
    method: 'post',
    data
  });
}

export function deductAiQuota(tenantId: string, data: AiQuotaAdjustForm): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/aiQuota/${tenantId}/deduct`,
    method: 'post',
    data
  });
}

export function listAiQuotaRecord(params: AiQuotaRecordQuery): AxiosPromise<PageResult<AiQuotaRecordVO>> {
  return request({
    url: '/xiye/platform/aiQuota/record/list',
    method: 'get',
    params
  });
}
