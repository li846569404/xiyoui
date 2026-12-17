import type { MerchantStoreVO } from '../context/types';

export interface MerchantStoreQuery extends PageQuery {
  storeName?: string;
  contactPhone?: string;
  status?: string;
}

export interface MerchantStoreForm {
  storeName: string;
  contactName?: string;
  contactPhone?: string;
  address?: string;
  status?: string;
  remark?: string;
}

export type { MerchantStoreVO };

