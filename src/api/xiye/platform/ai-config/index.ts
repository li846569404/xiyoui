import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { AiConfigForm, AiConfigTestVO, AiConfigVO } from './types';

// 获取西野序 AI 接口配置
export function getAiConfig(): AxiosPromise<AiConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig',
    method: 'get'
  });
}

// 保存西野序 AI 接口配置
export function saveAiConfig(data: AiConfigForm): AxiosPromise<AiConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig',
    method: 'put',
    data
  });
}

// 测试西野序 AI 接口连接
export function testAiConfig(data: AiConfigForm): AxiosPromise<AiConfigTestVO> {
  return request({
    url: '/xiye/platform/aiConfig/test',
    method: 'post',
    data
  });
}
