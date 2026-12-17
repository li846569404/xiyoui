import type { GoodsSpu, StockFlow, StockWarning } from './types';

export const mockGoods: GoodsSpu[] = [
  {
    id: 'goods-001',
    name: '女款短袖',
    styleNo: 'A1023',
    category: '上衣',
    brand: 'Xiyo',
    season: '夏季',
    year: '2026',
    imageClass: 'blue',
    remark: 'AI 入库识别生成，热销基础款。',
    status: '正常',
    skus: [
      { id: 'sku-001-1', skuCode: 'A1023-NB-S', barcode: '693582410231', color: '奶白', size: 'S', costPrice: 49, retailPrice: 129, tagPrice: 159, stock: 18, warningStock: 6, status: '正常' },
      { id: 'sku-001-2', skuCode: 'A1023-NB-M', barcode: '693582410232', color: '奶白', size: 'M', costPrice: 49, retailPrice: 129, tagPrice: 159, stock: 26, warningStock: 6, status: '正常' },
      { id: 'sku-001-3', skuCode: 'A1023-HS-M', barcode: '693582410233', color: '黑色', size: 'M', costPrice: 49, retailPrice: 129, tagPrice: 159, stock: 4, warningStock: 6, status: '低库存' }
    ]
  },
  {
    id: 'goods-002',
    name: '高腰牛仔裤',
    styleNo: 'B5501',
    category: '裤装',
    brand: 'Xiyo',
    season: '四季',
    year: '2026',
    imageClass: 'cyan',
    remark: '银泰店补货款，浅蓝色尺码需关注。',
    status: '低库存',
    skus: [
      { id: 'sku-002-1', skuCode: 'B5501-QL-M', barcode: '693582410241', color: '浅蓝', size: 'M', costPrice: 86, retailPrice: 199, tagPrice: 239, stock: 3, warningStock: 5, status: '低库存' },
      { id: 'sku-002-2', skuCode: 'B5501-QL-L', barcode: '693582410242', color: '浅蓝', size: 'L', costPrice: 86, retailPrice: 199, tagPrice: 239, stock: 0, warningStock: 5, status: '零库存' },
      { id: 'sku-002-3', skuCode: 'B5501-SL-M', barcode: '693582410243', color: '深蓝', size: 'M', costPrice: 86, retailPrice: 199, tagPrice: 239, stock: 9, warningStock: 5, status: '正常' }
    ]
  },
  {
    id: 'goods-003',
    name: '防晒衬衫',
    styleNo: 'C8820',
    category: '上衣',
    brand: 'Xiyo',
    season: '夏季',
    year: '2026',
    imageClass: 'green',
    remark: '轻薄防晒款，适合湖滨店陈列。',
    status: '正常',
    skus: [
      { id: 'sku-003-1', skuCode: 'C8820-WH-S', barcode: '693582410251', color: '雾灰', size: 'S', costPrice: 63, retailPrice: 169, tagPrice: 199, stock: 16, warningStock: 5, status: '正常' },
      { id: 'sku-003-2', skuCode: 'C8820-WH-M', barcode: '693582410252', color: '雾灰', size: 'M', costPrice: 63, retailPrice: 169, tagPrice: 199, stock: 14, warningStock: 5, status: '正常' },
      { id: 'sku-003-3', skuCode: 'C8820-MB-M', barcode: '693582410253', color: '米白', size: 'M', costPrice: 63, retailPrice: 169, tagPrice: 199, stock: 8, warningStock: 5, status: '正常' }
    ]
  },
  {
    id: 'goods-004',
    name: '连衣裙',
    styleNo: 'D6633',
    category: '裙装',
    brand: 'Xiyo',
    season: '夏季',
    year: '2026',
    imageClass: 'rose',
    remark: '黑色 M 码库存偏低，适合补货。',
    status: '低库存',
    skus: [
      { id: 'sku-004-1', skuCode: 'D6633-BK-M', barcode: '693582410261', color: '黑色', size: 'M', costPrice: 118, retailPrice: 299, tagPrice: 359, stock: 2, warningStock: 5, status: '低库存' },
      { id: 'sku-004-2', skuCode: 'D6633-BK-L', barcode: '693582410262', color: '黑色', size: 'L', costPrice: 118, retailPrice: 299, tagPrice: 359, stock: 7, warningStock: 5, status: '正常' }
    ]
  },
  {
    id: 'goods-005',
    name: '针织开衫',
    styleNo: 'E7712',
    category: '外套',
    brand: 'Xiyo',
    season: '春秋',
    year: '2026',
    imageClass: 'amber',
    remark: '滞销观察款，建议搭配促销。',
    status: '正常',
    skus: [
      { id: 'sku-005-1', skuCode: 'E7712-YM-F', barcode: '693582410271', color: '燕麦', size: '均码', costPrice: 72, retailPrice: 189, tagPrice: 229, stock: 28, warningStock: 6, status: '正常' },
      { id: 'sku-005-2', skuCode: 'E7712-KQ-F', barcode: '693582410272', color: '卡其', size: '均码', costPrice: 72, retailPrice: 189, tagPrice: 229, stock: 23, warningStock: 6, status: '正常' }
    ]
  }
];

export const stockFlows: StockFlow[] = [
  { id: 'flow-001', type: '入库', goodsName: '女款短袖', styleNo: 'A1023', skuCode: 'A1023-NB-M', barcode: '693582410232', beforeStock: 8, changeQty: 18, afterStock: 26, relatedNo: 'AI-IN-20260616001', operator: '林店长', operatedAt: '2026-06-16 10:38', remark: 'AI 入库确认' },
  { id: 'flow-002', type: '销售出库', goodsName: '高腰牛仔裤', styleNo: 'B5501', skuCode: 'B5501-QL-L', barcode: '693582410242', beforeStock: 1, changeQty: -1, afterStock: 0, relatedNo: 'SALE-20260616018', operator: '陈收银', operatedAt: '2026-06-16 14:22', remark: '扫码收银出库' },
  { id: 'flow-003', type: '退货入库', goodsName: '防晒衬衫', styleNo: 'C8820', skuCode: 'C8820-MB-M', barcode: '693582410253', beforeStock: 7, changeQty: 1, afterStock: 8, relatedNo: 'RTN-20260615003', operator: '林店长', operatedAt: '2026-06-15 18:10', remark: '顾客退货' },
  { id: 'flow-004', type: '盘点调整', goodsName: '连衣裙', styleNo: 'D6633', skuCode: 'D6633-BK-M', barcode: '693582410261', beforeStock: 3, changeQty: -1, afterStock: 2, relatedNo: 'CHECK-20260614001', operator: '王店员', operatedAt: '2026-06-14 21:05', remark: '盘点差异调整' },
  { id: 'flow-005', type: '手动调整', goodsName: '针织开衫', styleNo: 'E7712', skuCode: 'E7712-YM-F', barcode: '693582410271', beforeStock: 30, changeQty: -2, afterStock: 28, relatedNo: 'ADJ-20260613002', operator: '林店长', operatedAt: '2026-06-13 11:20', remark: '样衣损耗' }
];

export const stockWarnings: StockWarning[] = [
  { id: 'warn-001', type: '低库存', goodsName: '女款短袖', styleNo: 'A1023', skuCode: 'A1023-HS-M', color: '黑色', size: 'M', stock: 4, warningStock: 6, suggestion: '建议补货 12 件' },
  { id: 'warn-002', type: '零库存', goodsName: '高腰牛仔裤', styleNo: 'B5501', skuCode: 'B5501-QL-L', color: '浅蓝', size: 'L', stock: 0, warningStock: 5, suggestion: '热销尺码优先补货' },
  { id: 'warn-003', type: '滞销', goodsName: '针织开衫', styleNo: 'E7712', skuCode: 'E7712-YM-F', color: '燕麦', size: '均码', stock: 28, warningStock: 6, suggestion: '建议搭配促销' },
  { id: 'warn-004', type: '需要补货', goodsName: '连衣裙', styleNo: 'D6633', skuCode: 'D6633-BK-M', color: '黑色', size: 'M', stock: 2, warningStock: 5, suggestion: '建议补货 8 件' }
];
