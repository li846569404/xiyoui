import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { PlatformWardrobeQuery, PlatformWardrobeVO } from './types';

const base = '/xiye/platform/wardrobe';

export function listPlatformWardrobe(params: PlatformWardrobeQuery): AxiosPromise<PageResult<PlatformWardrobeVO>> {
  return request({ url: base + '/list', method: 'get', params });
}

export function getPlatformWardrobe(itemId: string): AxiosPromise<PlatformWardrobeVO> {
  return request({ url: base + '/' + itemId, method: 'get' });
}

export function listPlatformWardrobeCategories(): AxiosPromise<string[]> {
  return request({ url: base + '/categories', method: 'get' });
}

export function flagPlatformWardrobe(itemId: string, flagged: boolean): AxiosPromise<void> {
  return request({ url: base + '/' + itemId + '/flag', method: 'put', params: { flagged } });
}
