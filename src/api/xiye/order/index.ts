import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import type { SaleCheckoutBo, SaleCheckoutVO, SaleOrderDetailVO, SaleOrderListVO, SaleOrderQuery, SaleReceiptVO, SaleSkuSearchVO } from './types';

export function checkoutSaleOrder(data: SaleCheckoutBo): AxiosPromise<SaleCheckoutVO> {
  return request({
    url: '/xiye/order/checkout',
    method: 'post',
    data
  });
}

export function listSaleOrder(params: SaleOrderQuery): AxiosPromise<PageResult<SaleOrderListVO>> {
  return request({
    url: '/xiye/order/list',
    method: 'get',
    params
  });
}

export function getSaleOrder(saleId: string | number): AxiosPromise<SaleOrderDetailVO> {
  return request({
    url: `/xiye/order/${saleId}`,
    method: 'get'
  });
}

export function getSaleReceipt(saleId: string | number): AxiosPromise<SaleReceiptVO> {
  return request({
    url: `/xiye/order/${saleId}/receipt`,
    method: 'get'
  });
}

export function getSkuByBarcode(params: { storeId: string | number; barcode: string }): AxiosPromise<SaleSkuSearchVO> {
  return request({
    url: '/xiye/order/skuByBarcode',
    method: 'get',
    params
  });
}

export function searchSaleSku(params: { storeId: string | number; keyword?: string }): AxiosPromise<SaleSkuSearchVO[]> {
  return request({
    url: '/xiye/order/sku/search',
    method: 'get',
    params
  });
}
