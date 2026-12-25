export interface PlatformWardrobeQuery extends PageQuery {
  userId?: string;
  customer?: string;
  keyword?: string;
  category?: string;
  aiImport?: boolean;
  flagged?: boolean;
}

export interface PlatformWardrobeVO {
  itemId: string;
  userId: string;
  nickName?: string;
  itemName: string;
  category: string;
  subCategory?: string;
  color?: string;
  brand?: string;
  sizeName?: string;
  season?: string;
  occasion?: string;
  style?: string;
  material?: string;
  fitType?: string;
  tags?: string;
  aiImport: boolean;
  imageSourceType?: string;
  aiCompleted?: boolean;
  flagged: boolean;
  createTime?: string;
  imageUrl?: string;
}
