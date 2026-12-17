import type { AiInboundProduct, InboundTask } from './types';

export const mockProducts: AiInboundProduct[] = [
  {
    id: 'sku-001',
    name: '女款短袖',
    styleNo: 'A1023',
    color: '奶白',
    size: 'M',
    quantity: 18,
    costPrice: 49,
    retailPrice: 129,
    tagPrice: 159,
    confidence: 0.94,
    fieldConfidence: { name: 0.96, styleNo: 0.93, color: 0.9, size: 0.97, quantity: 0.95, costPrice: 0.91, retailPrice: 0.89, tagPrice: 0.88 },
    sourceRemark: '进货单第 1 行'
  },
  {
    id: 'sku-002',
    name: '高腰牛仔裤',
    styleNo: 'B5501',
    color: '浅蓝',
    size: 'L',
    quantity: 12,
    costPrice: 86,
    retailPrice: 199,
    tagPrice: 239,
    confidence: 0.82,
    fieldConfidence: { name: 0.88, styleNo: 0.8, color: 0.76, size: 0.92, quantity: 0.86, costPrice: 0.84, retailPrice: 0.89, tagPrice: 0.9 },
    sourceRemark: '颜色疑似浅蓝，请人工确认'
  },
  {
    id: 'sku-003',
    name: '防晒衬衫',
    styleNo: 'C8820',
    color: '雾灰',
    size: 'S',
    quantity: 16,
    costPrice: 63,
    retailPrice: 169,
    tagPrice: 199,
    confidence: 0.91,
    fieldConfidence: { name: 0.94, styleNo: 0.91, color: 0.87, size: 0.93, quantity: 0.9, costPrice: 0.88, retailPrice: 0.89, tagPrice: 0.86 },
    sourceRemark: '进货单第 3 行'
  },
  {
    id: 'sku-004',
    name: '连衣裙',
    styleNo: 'D6633',
    color: '黑色',
    size: 'M',
    quantity: 9,
    costPrice: 118,
    retailPrice: 299,
    tagPrice: 359,
    confidence: 0.79,
    fieldConfidence: { name: 0.85, styleNo: 0.74, color: 0.91, size: 0.81, quantity: 0.78, costPrice: 0.82, retailPrice: 0.86, tagPrice: 0.84 },
    sourceRemark: '尺码和数量置信度偏低'
  },
  {
    id: 'sku-005',
    name: '针织开衫',
    styleNo: 'E7712',
    color: '燕麦',
    size: '均码',
    quantity: 8,
    costPrice: 72,
    retailPrice: 189,
    tagPrice: 229,
    confidence: 0.9,
    fieldConfidence: { name: 0.93, styleNo: 0.9, color: 0.86, size: 0.95, quantity: 0.89, costPrice: 0.87, retailPrice: 0.88, tagPrice: 0.87 },
    sourceRemark: '进货单第 5 行'
  }
];

export const mockTasks: InboundTask[] = [
  {
    id: 'mock-001',
    title: '6月女装补货识别',
    status: '待确认',
    imageCount: 3,
    itemCount: 63,
    confidence: 0.88,
    createdAt: '2026-06-16 10:28',
    source: '手机拍照上传',
    products: mockProducts
  },
  {
    id: 'mock-002',
    title: '银泰店牛仔类补货',
    status: '已入库',
    imageCount: 2,
    itemCount: 36,
    confidence: 0.92,
    createdAt: '2026-06-15 17:42',
    source: '相册上传',
    products: mockProducts.slice(0, 3)
  },
  {
    id: 'mock-003',
    title: '湖滨店夏装补货',
    status: '识别中',
    imageCount: 4,
    itemCount: 0,
    confidence: 0,
    createdAt: '2026-06-16 09:10',
    source: '批量图片上传',
    products: []
  }
];
