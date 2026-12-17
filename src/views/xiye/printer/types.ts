export type PrinterStatus = '在线' | '离线' | '未安装' | '未绑定' | '未配置' | '异常';
export type PrinterDeviceType = '标签打印机' | '小票打印机';
export type PrinterConnection = 'USB' | '网口' | 'Wi-Fi' | '蓝牙' | '云打印盒';
export type PrinterProtocol = 'TSPL' | 'CPCL' | 'ZPL' | 'ESC/POS';
export type PrintLogStatus = '打印中' | '打印成功' | '打印失败' | '待打印';

export interface AccessMethod {
  id: string;
  title: string;
  scenario: string;
  description: string;
  status: string;
}

export interface PrinterDevice {
  id: string;
  name: string;
  type: PrinterDeviceType;
  connection: PrinterConnection;
  storeName: string;
  protocol: PrinterProtocol;
  ip?: string;
  port?: string;
  paper: string;
  isDefault: boolean;
  status: PrinterStatus;
  lastPrintAt: string;
  remark?: string;
}

export interface PrintHelperBinding {
  id: string;
  status: PrinterStatus;
  bindCode: string;
  storeName: string;
  deviceName: string;
  heartbeat: string;
  version: string;
}

export interface CloudPrintBox {
  id: string;
  bindCode: string;
  sn: string;
  merchantName: string;
  storeName: string;
  networkStatus: PrinterStatus;
  status: PrinterStatus;
  heartbeat: string;
}

export interface PrintLog {
  id: string;
  taskNo: string;
  type: '标签' | '小票';
  deviceName: string;
  quantity: number;
  status: PrintLogStatus;
  operator: string;
  startedAt: string;
  finishedAt?: string;
  failReason?: string;
}

export interface PlatformPrintRecord {
  id: string;
  merchantName: string;
  storeName: string;
  helperStatus: PrinterStatus;
  cloudBoxStatus: PrinterStatus;
  labelPrinterStatus: PrinterStatus;
  receiptPrinterStatus: PrinterStatus;
  heartbeat: string;
  version: string;
  todayTasks: number;
  todayFailed: number;
}
