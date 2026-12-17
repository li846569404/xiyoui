import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { OssUploadVO } from '@/api/system/oss/types';

export function uploadMerchantOss(data: FormData): AxiosPromise<OssUploadVO> {
  return request({
    url: '/xiye/merchant/oss/upload',
    method: 'post',
    data
  });
}
