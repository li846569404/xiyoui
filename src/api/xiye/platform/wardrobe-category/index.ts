import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { WardrobeCategoryForm, WardrobeCategoryQuery, WardrobeCategoryVO } from './types';

export function listWardrobeCategoryTree(params?: WardrobeCategoryQuery): AxiosPromise<WardrobeCategoryVO[]> {
  return request({
    url: '/xiye/platform/wardrobe-category/tree',
    method: 'get',
    params
  });
}

export function getWardrobeCategory(categoryId: string): AxiosPromise<WardrobeCategoryVO> {
  return request({
    url: `/xiye/platform/wardrobe-category/${categoryId}`,
    method: 'get'
  });
}

export function addWardrobeCategory(data: WardrobeCategoryForm): AxiosPromise<WardrobeCategoryVO> {
  return request({
    url: '/xiye/platform/wardrobe-category',
    method: 'post',
    data
  });
}

export function updateWardrobeCategory(data: WardrobeCategoryForm): AxiosPromise<WardrobeCategoryVO> {
  return request({
    url: '/xiye/platform/wardrobe-category',
    method: 'put',
    data
  });
}

export function deleteWardrobeCategory(categoryId: string): AxiosPromise<void> {
  return request({
    url: `/xiye/platform/wardrobe-category/${categoryId}`,
    method: 'delete'
  });
}
