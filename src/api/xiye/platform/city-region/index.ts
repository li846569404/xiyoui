import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { CityRegionForm, CityRegionQuery, CityRegionVO } from './types';

export function listCityRegions(query?: CityRegionQuery): AxiosPromise<CityRegionVO[]> {
  return request({ url: '/xiye/platform/city-post/regions', method: 'get', params: query });
}

export function listEnabledCityRegions(): AxiosPromise<CityRegionVO[]> {
  return request({ url: '/xiye/city/post/regions', method: 'get' });
}

export function getCityRegion(regionId: string): AxiosPromise<CityRegionVO> {
  return request({ url: `/xiye/platform/city-post/regions/${regionId}`, method: 'get' });
}

export function addCityRegion(data: CityRegionForm) {
  return request({ url: '/xiye/platform/city-post/regions', method: 'post', data });
}

export function updateCityRegion(data: CityRegionForm) {
  return request({ url: '/xiye/platform/city-post/regions', method: 'put', data });
}

export function setDefaultCityRegion(regionId: string) {
  return request({ url: `/xiye/platform/city-post/regions/${regionId}/default`, method: 'put' });
}
