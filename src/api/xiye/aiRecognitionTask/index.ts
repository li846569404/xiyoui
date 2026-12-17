import request from '@/utils/request';
import type { AxiosPromise } from '@/utils/api-types';
import type {
  AiInboundConfirmForm,
  AiInboundConfirmVO,
  AiRecognizeForm,
  AiRecognizeVO,
  AiRecognitionHistoryVO,
  AiRecognitionOverviewVO,
  AiRecognitionTaskDetailVO
} from './types';

export function recognize(data: AiRecognizeForm): AxiosPromise<AiRecognizeVO> {
  return request({
    url: '/xiye/aiRecognitionTask/recognize',
    method: 'post',
    data
  });
}

export function getTaskDetail(taskId: string | number): AxiosPromise<AiRecognitionTaskDetailVO> {
  return request({
    url: `/xiye/aiRecognitionTask/${taskId}`,
    method: 'get'
  });
}

export function getAiRecognitionOverview(params?: { storeId?: string | number; allStore?: boolean }): AxiosPromise<AiRecognitionOverviewVO> {
  return request({
    url: '/xiye/aiRecognitionTask/overview',
    method: 'get',
    params
  });
}

export function listAiRecognitionHistory(params?: { storeId?: string | number; allStore?: boolean }): AxiosPromise<AiRecognitionHistoryVO[]> {
  return request({
    url: '/xiye/aiRecognitionTask/history',
    method: 'get',
    params
  });
}

export function confirmInbound(taskId: string | number, data: AiInboundConfirmForm): AxiosPromise<AiInboundConfirmVO> {
  return request({
    url: `/xiye/aiRecognitionTask/${taskId}/confirmInbound`,
    method: 'post',
    data
  });
}
