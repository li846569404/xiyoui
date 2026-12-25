export type OutfitSlot = 'top' | 'bottom' | 'outer' | 'dress' | 'shoes' | 'bag' | 'accessory' | 'other';

export interface WardrobeCategoryVO {
  categoryId: string;
  parentId: string;
  categoryName: string;
  categoryCode?: string;
  outfitSlot: OutfitSlot;
  sortOrder: number;
  status: '0' | '1';
  remark?: string;
  createTime?: string;
  updateTime?: string;
  children?: WardrobeCategoryVO[];
}

export interface WardrobeCategoryForm {
  categoryId?: string;
  parentId: string;
  categoryName: string;
  categoryCode?: string;
  outfitSlot: OutfitSlot;
  sortOrder: number;
  status: '0' | '1';
  remark?: string;
}

export interface WardrobeCategoryQuery {
  keyword?: string;
  status?: '' | '0' | '1';
}
