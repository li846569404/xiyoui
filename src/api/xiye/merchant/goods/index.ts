import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type {
  MerchantGoodsCategoryForm,
  MerchantGoodsCategoryVO,
  MerchantGoodsForm,
  MerchantGoodsQuery,
  MerchantGoodsSkuSaveForm,
  MerchantGoodsSkuVO,
  MerchantGoodsVO,
  MerchantStockLogVO,
  MerchantStockWarningVO
} from './types';

export function listMerchantGoods(params: MerchantGoodsQuery): AxiosPromise<PageResult<MerchantGoodsVO>> {
  return request({
    url: '/xiye/merchant/goods/list',
    method: 'get',
    params
  });
}

export function getMerchantGoods(spuId: string | number, params: Omit<MerchantGoodsQuery, keyof PageQuery>): AxiosPromise<MerchantGoodsVO> {
  return request({
    url: `/xiye/merchant/goods/${spuId}`,
    method: 'get',
    params
  });
}

export function listMerchantGoodsCategory(): AxiosPromise<MerchantGoodsCategoryVO[]> {
  return request({
    url: '/xiye/merchant/goods/category/list',
    method: 'get'
  });
}

export function getMerchantGoodsCategory(categoryId: string | number): AxiosPromise<MerchantGoodsCategoryVO> {
  return request({
    url: `/xiye/merchant/goods/category/${categoryId}`,
    method: 'get'
  });
}

export function addMerchantGoodsCategory(data: MerchantGoodsCategoryForm): AxiosPromise<string | number> {
  return request({
    url: '/xiye/merchant/goods/category',
    method: 'post',
    data
  });
}

export function updateMerchantGoodsCategory(categoryId: string | number, data: MerchantGoodsCategoryForm): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/goods/category/${categoryId}`,
    method: 'put',
    data
  });
}

export function changeMerchantGoodsCategoryStatus(categoryId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/goods/category/${categoryId}/status`,
    method: 'put',
    data: { status }
  });
}

export function delMerchantGoodsCategory(categoryId: string | number): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/goods/category/${categoryId}`,
    method: 'delete'
  });
}

export function addMerchantGoods(data: MerchantGoodsForm): AxiosPromise<string | number> {
  return request({
    url: '/xiye/merchant/goods',
    method: 'post',
    data
  });
}

export function updateMerchantGoods(spuId: string | number, data: MerchantGoodsForm): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/goods/${spuId}`,
    method: 'put',
    data
  });
}

export function changeMerchantGoodsStatus(spuId: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/goods/${spuId}/status`,
    method: 'put',
    data: { status }
  });
}

export function saveMerchantGoodsSku(spuId: string | number, data: MerchantGoodsSkuSaveForm): AxiosPromise<void> {
  return request({
    url: `/xiye/merchant/goods/${spuId}/sku`,
    method: 'put',
    data
  });
}

export function listMerchantGoodsSku(params: MerchantGoodsQuery): AxiosPromise<PageResult<MerchantGoodsSkuVO>> {
  return request({
    url: '/xiye/merchant/goods/sku/list',
    method: 'get',
    params
  });
}

export function listMerchantStockLog(params: MerchantGoodsQuery): AxiosPromise<PageResult<MerchantStockLogVO>> {
  return request({
    url: '/xiye/merchant/goods/stockLog/list',
    method: 'get',
    params
  });
}

export function listMerchantStockWarning(params: Omit<MerchantGoodsQuery, keyof PageQuery>): AxiosPromise<MerchantStockWarningVO[]> {
  return request({
    url: '/xiye/merchant/goods/stockWarning/list',
    method: 'get',
    params
  });
}
