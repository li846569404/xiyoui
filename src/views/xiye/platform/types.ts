export type MerchantStatus = '试用中' | '正常' | '即将到期' | '已到期' | '已停用';
export type PlanStatus = '试用' | '正常' | '即将到期' | '已到期';
export type DeviceStatus = '在线' | '离线' | '未绑定';
export type OrderPayStatus = '已支付' | '待支付' | '已取消';
export type OpenStatus = '已开通' | '待开通' | '已关闭';

export interface PlatformMerchant {
  id: string;
  name: string;
  contact: string;
  phone: string;
  plan: string;
  planStatus: PlanStatus;
  expireDate: string;
  stores: number;
  staff: number;
  aiRemain: number;
  lastLogin: string;
  salesOwner: string;
  status: MerchantStatus;
  address: string;
  aiTotal: number;
  aiUsed: number;
  labelPrints: number;
  printHelper: DeviceStatus;
}

export interface PlatformPackage {
  id: string;
  name: string;
  price: number;
  storeLimit: string;
  staffLimit: string;
  goodsLimit: string;
  aiQuota: string;
  labelTasks: string;
  enabled: boolean;
  sort: number;
  features: Record<string, boolean>;
}

export interface StoreRecord {
  id: string;
  merchantName: string;
  name: string;
  address: string;
  phone: string;
  staffCount: number;
  todaySales: string;
  todayInbound: number;
  printStatus: DeviceStatus;
  status: string;
}

export interface StaffRecord {
  id: string;
  merchantName: string;
  name: string;
  phone: string;
  loginAccount: string;
  storeName: string;
  role: '老板' | '店长' | '收银员' | '仓管' | '店员';
  lastLogin: string;
  status: '正常' | '禁用';
}

export interface PlatformMenuRecord {
  id: string;
  name: string;
  type: '目录' | '菜单' | '按钮';
  side: '平台总后台' | '商户端';
  routePath: string;
  componentPath: string;
  permission: string;
  icon: string;
  sort: number;
  visible: boolean;
  status: '启用' | '停用';
}

export interface PackageMenuConfig {
  packageName: string;
  menus: string[];
  features: Record<string, boolean>;
}

export interface PrintHelperRecord {
  id: string;
  merchantName: string;
  storeName: string;
  deviceName: string;
  bindStatus: DeviceStatus;
  labelPrinter: DeviceStatus;
  receiptPrinter: DeviceStatus;
  heartbeatAt: string;
  version: string;
}

export interface SaasOrderRecord {
  id: string;
  orderNo: string;
  merchantName: string;
  planName: string;
  amount: string;
  duration: string;
  payStatus: OrderPayStatus;
  openStatus: OpenStatus;
  createdAt: string;
  operator: string;
  remark: string;
}

export interface OperLogRecord {
  id: string;
  operator: string;
  target: string;
  type: string;
  before: string;
  after: string;
  operatedAt: string;
  ip: string;
  remark: string;
}

export interface AiQuotaRecord {
  id: string;
  merchantName: string;
  type: string;
  changeQty: number;
  beforeQty: number;
  afterQty: number;
  operator: string;
  operatedAt: string;
  remark: string;
}
