export type PrintSource = '入库单' | '商品' | 'SKU' | '补打标签';
export type PrintStatus = '待打印' | '打印中' | '已打印' | '打印失败' | '已取消';
export type DeviceStatus = '在线' | '离线';

export interface PrintableSku {
  id: string;
  goodsName: string;
  styleNo: string;
  skuCode: string;
  barcode: string;
  color: string;
  size: string;
  retailPrice: number;
  tagPrice: number;
  printQty: number;
}

export interface LabelTemplate {
  id: string;
  name: string;
  width: number;
  height: number;
  showStoreName: boolean;
  showGoodsName: boolean;
  showStyleNo: boolean;
  showColorSize: boolean;
  showRetailPrice: boolean;
  showTagPrice: boolean;
  showBarcode: boolean;
  fontSize: number;
  barcodeHeight: number;
}

export interface PrintTask {
  id: string;
  taskNo: string;
  source: PrintSource;
  templateId: string;
  templateName: string;
  totalQty: number;
  printedQty: number;
  status: PrintStatus;
  creator: string;
  createdAt: string;
  device: string;
  failReason?: string;
  items: PrintableSku[];
}

export interface PrintDevice {
  id: string;
  name: string;
  type: '本地打印助手' | '标签打印机' | '小票打印机';
  status: DeviceStatus;
  storeName: string;
  lastHeartbeat: string;
}
