import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type {
  AiConfigForm,
  AiConfigTestVO,
  AiConnectionForm,
  AiConnectionVO,
  AiConfigVO,
  OutfitImageConfigForm,
  OutfitImageConfigVO,
  OutfitImageTaskQuery,
  OutfitImageTaskVO,
  OutfitImageTestVO,
  PortraitReportConfigForm,
  PortraitReportConfigVO,
  PortraitReportTaskQuery,
  PortraitReportTaskVO,
  PortraitReportTestForm,
  PortraitReportTestVO,
  StyleModelConfigForm,
  StyleModelConfigVO,
  StyleReportImageConfigForm,
  StyleReportImageConfigVO,
  StyleReportImageTestForm,
  StyleReportImageTestVO
} from './types';

export function getAiConnection(): AxiosPromise<AiConnectionVO> {
  return request({ url: '/xiye/platform/aiConfig/connection', method: 'get' });
}

export function saveAiConnection(data: AiConnectionForm): AxiosPromise<AiConnectionVO> {
  return request({ url: '/xiye/platform/aiConfig/connection', method: 'put', data });
}

// 获取OOTD AI 接口配置
export function getAiConfig(): AxiosPromise<AiConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig',
    method: 'get'
  });
}

// 保存OOTD AI 接口配置
export function saveAiConfig(data: AiConfigForm): AxiosPromise<AiConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig',
    method: 'put',
    data
  });
}

// 测试OOTD AI 接口连接
export function testAiConfig(data: AiConfigForm): AxiosPromise<AiConfigTestVO> {
  return request({
    url: '/xiye/platform/aiConfig/test',
    method: 'post',
    data
  });
}

// 获取 AI 穿搭生图模型与策略配置
export function getOutfitImageConfig(): AxiosPromise<OutfitImageConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/outfitImage',
    method: 'get'
  });
}

// 保存 AI 穿搭生图模型与策略配置
export function saveOutfitImageConfig(data: OutfitImageConfigForm): AxiosPromise<OutfitImageConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/outfitImage',
    method: 'put',
    data
  });
}

// 使用内置测试素材真实试生成
export function testOutfitImageConfig(data: { preset?: string }): AxiosPromise<OutfitImageTestVO> {
  return request({
    url: '/xiye/platform/aiConfig/outfitImage/test',
    method: 'post',
    timeout: 1800000,
    data
  });
}

// 脱敏生图任务记录
export function getOutfitImageTasks(params: OutfitImageTaskQuery): AxiosPromise<PageResult<OutfitImageTaskVO>> {
  return request({
    url: '/xiye/platform/aiConfig/outfitImage/tasks',
    method: 'get',
    params
  });
}

// 获取人物报告三连图模型与策略配置
export function getPortraitReportConfig(): AxiosPromise<PortraitReportConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/portraitReport',
    method: 'get'
  });
}

// 保存人物报告三连图模型与策略配置
export function savePortraitReportConfig(data: PortraitReportConfigForm): AxiosPromise<PortraitReportConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/portraitReport',
    method: 'put',
    data
  });
}

// 恢复人物报告默认完整提示词并保存
export function restorePortraitReportDefaultPrompt(): AxiosPromise<PortraitReportConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/portraitReport/restoreDefaultPrompt',
    method: 'post'
  });
}

// 使用授权样图试生成人物报告三连图（支持未保存草稿验证）
export function testPortraitReportConfig(data: PortraitReportTestForm): AxiosPromise<PortraitReportTestVO> {
  return request({
    url: '/xiye/platform/aiConfig/portraitReport/test',
    method: 'post',
    timeout: 1800000,
    data
  });
}

// 脱敏人物报告任务记录
export function getPortraitReportTasks(params: PortraitReportTaskQuery): AxiosPromise<PageResult<PortraitReportTaskVO>> {
  return request({
    url: '/xiye/platform/aiConfig/portraitReport/tasks',
    method: 'get',
    params
  });
}

// 获取五官风格分析与个人模特配置
export function getStyleModelConfig(): AxiosPromise<StyleModelConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleModel',
    method: 'get'
  });
}

// 保存五官风格分析与个人模特配置
export function saveStyleModelConfig(data: StyleModelConfigForm): AxiosPromise<StyleModelConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleModel',
    method: 'put',
    data
  });
}

// 恢复五官风格默认提示词并保存
export function restoreStyleModelDefaultPrompt(): AxiosPromise<StyleModelConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleModel/restoreDefaultPrompt',
    method: 'post'
  });
}

// 测试五官风格模型连接
export function testStyleModelConfig(data: StyleModelConfigForm): AxiosPromise<AiConfigTestVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleModel/test',
    method: 'post',
    timeout: 1800000,
    data
  });
}

// 获取五官美学升级报告单图模型与策略配置
export function getStyleReportImageConfig(): AxiosPromise<StyleReportImageConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleReportImage',
    method: 'get'
  });
}

// 保存五官美学升级报告单图配置
export function saveStyleReportImageConfig(data: StyleReportImageConfigForm): AxiosPromise<StyleReportImageConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleReportImage',
    method: 'put',
    data
  });
}

// 恢复五官美学升级报告单图默认完整提示词并保存
export function restoreStyleReportImageDefaultPrompt(): AxiosPromise<StyleReportImageConfigVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleReportImage/restoreDefaultPrompt',
    method: 'post'
  });
}

// 上传平台授权测试照片（私有存储，仅平台管理员）
export function uploadStyleReportImageTestPhoto(data: FormData): AxiosPromise<{ ossId: string }> {
  return request({
    url: '/xiye/platform/aiConfig/styleReportImage/test-upload',
    method: 'post',
    data
  });
}

// 使用上传的授权照片真实试生成一张 4:3 报告图（支持未保存草稿）
export function testStyleReportImageConfig(data: StyleReportImageTestForm): AxiosPromise<StyleReportImageTestVO> {
  return request({
    url: '/xiye/platform/aiConfig/styleReportImage/test',
    method: 'post',
    timeout: 1800000,
    data
  });
}
