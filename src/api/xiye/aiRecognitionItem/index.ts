import request from '@/utils/request';
import type { AxiosPromise } from '@/utils/api-types';
import type { AiRecognitionItemBatchUpdateForm, AiRecognitionItemVO } from './types';

export function batchUpdateItems(data: AiRecognitionItemBatchUpdateForm): AxiosPromise<AiRecognitionItemVO[]> {
  return request({
    url: '/xiye/aiRecognitionItem/batchUpdate',
    method: 'put',
    data
  });
}
