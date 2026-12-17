import { mockGoods } from '@/views/xiye/goods/mock';
import type { LabelTemplate, PrintDevice, PrintTask, PrintableSku } from './types';

export const printableSkus: PrintableSku[] = mockGoods.flatMap((goods) =>
  goods.skus.map((sku) => ({
    id: sku.id,
    goodsName: goods.name,
    styleNo: goods.styleNo,
    skuCode: sku.skuCode,
    barcode: sku.barcode,
    color: sku.color,
    size: sku.size,
    retailPrice: sku.retailPrice,
    tagPrice: sku.tagPrice,
    printQty: 1
  }))
);

export const labelTemplates: LabelTemplate[] = [
  {
    id: 'tpl-3020',
    name: '小号价格标签',
    width: 30,
    height: 20,
    showStoreName: true,
    showGoodsName: true,
    showStyleNo: true,
    showColorSize: true,
    showRetailPrice: true,
    showTagPrice: false,
    showBarcode: true,
    fontSize: 9,
    barcodeHeight: 18
  },
  {
    id: 'tpl-4030',
    name: '标准服装标签',
    width: 40,
    height: 30,
    showStoreName: true,
    showGoodsName: true,
    showStyleNo: true,
    showColorSize: true,
    showRetailPrice: true,
    showTagPrice: true,
    showBarcode: true,
    fontSize: 10,
    barcodeHeight: 24
  },
  {
    id: 'tpl-5030',
    name: '吊牌增强标签',
    width: 50,
    height: 30,
    showStoreName: true,
    showGoodsName: true,
    showStyleNo: true,
    showColorSize: true,
    showRetailPrice: true,
    showTagPrice: true,
    showBarcode: true,
    fontSize: 11,
    barcodeHeight: 26
  },
  {
    id: 'tpl-6040',
    name: '大号陈列标签',
    width: 60,
    height: 40,
    showStoreName: true,
    showGoodsName: true,
    showStyleNo: true,
    showColorSize: true,
    showRetailPrice: true,
    showTagPrice: true,
    showBarcode: true,
    fontSize: 12,
    barcodeHeight: 30
  }
];

export const printTasks: PrintTask[] = [
  {
    id: 'mock-print-001',
    taskNo: 'PRINT-20260616-001',
    source: '商品',
    templateId: 'tpl-4030',
    templateName: '标准服装标签',
    totalQty: 42,
    printedQty: 42,
    status: '已打印',
    creator: '林店长',
    createdAt: '2026-06-16 11:20',
    device: '西湖银泰-标签打印机',
    items: printableSkus.slice(0, 3).map((item) => ({ ...item, printQty: 14 }))
  },
  {
    id: 'mock-print-002',
    taskNo: 'PRINT-20260616-002',
    source: '入库单',
    templateId: 'tpl-3020',
    templateName: '小号价格标签',
    totalQty: 18,
    printedQty: 0,
    status: '待打印',
    creator: '林店长',
    createdAt: '2026-06-16 14:05',
    device: '西湖银泰-标签打印机',
    items: printableSkus.slice(3, 6).map((item) => ({ ...item, printQty: 6 }))
  },
  {
    id: 'mock-print-003',
    taskNo: 'PRINT-20260615-009',
    source: '补打标签',
    templateId: 'tpl-5030',
    templateName: '吊牌增强标签',
    totalQty: 8,
    printedQty: 2,
    status: '打印失败',
    creator: '陈收银',
    createdAt: '2026-06-15 18:42',
    device: '西湖银泰-标签打印机',
    failReason: '打印机离线',
    items: printableSkus.slice(6, 8).map((item) => ({ ...item, printQty: 4 }))
  }
];

export const printDevices: PrintDevice[] = [
  { id: 'dev-helper', name: '西野序本地打印助手', type: '本地打印助手', status: '在线', storeName: '总店', lastHeartbeat: '2026-06-16 15:28:12' },
  { id: 'dev-label', name: '西湖银泰-标签打印机', type: '标签打印机', status: '在线', storeName: '总店', lastHeartbeat: '2026-06-16 15:27:48' },
  { id: 'dev-receipt', name: '银泰收银小票机', type: '小票打印机', status: '离线', storeName: '总店', lastHeartbeat: '2026-06-16 09:18:33' }
];
