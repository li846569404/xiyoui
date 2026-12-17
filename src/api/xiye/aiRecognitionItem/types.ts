import type { AiRecognitionItemVO } from '@/api/xiye/aiRecognitionTask/types';

export interface AiRecognitionItemUpdateForm {
  itemId: string | number;
  goodsName?: string;
  styleNo?: string;
  colorName?: string;
  sizeName?: string;
  qty: number;
  costPrice: number;
  salePrice: number;
  tagPrice: number;
  remark?: string;
}

export interface AiRecognitionItemBatchUpdateForm {
  taskId: string | number;
  items: AiRecognitionItemUpdateForm[];
}

export type { AiRecognitionItemVO };
