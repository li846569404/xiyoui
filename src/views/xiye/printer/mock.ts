import type { AccessMethod, CloudPrintBox, PlatformPrintRecord, PrintHelperBinding, PrintLog, PrinterDevice } from './types';

export const accessMethods: AccessMethod[] = [
  {
    id: 'helper',
    title: 'Windows 打印助手',
    scenario: '适合有 Windows 电脑的门店',
    description: '下载安装“西野序打印助手”，连接 USB / 网口标签机和小票机。',
    status: '推荐'
  },
  {
    id: 'cloud-box',
    title: '云打印盒',
    scenario: '适合 iPad / 手机 / 安卓平板无电脑场景',
    description: '云打印盒连接本地打印机，手机或 iPad 在网页上发起打印，打印盒自动接收云端任务并打印。',
    status: '移动门店'
  },
  {
    id: 'app',
    title: 'App 直连打印机',
    scenario: '适合后续 iPad App / Android App',
    description: '通过 Wi-Fi、蓝牙或局域网连接打印机。当前版本先做 Mock 展示。',
    status: '规划中'
  }
];

export const helperBinding: PrintHelperBinding = {
  id: 'helper-001',
  status: '在线',
  bindCode: 'XY-839201',
  storeName: '总店',
  deviceName: '收银台 1 号',
  heartbeat: '10 秒前',
  version: 'v1.2.0'
};

export const cloudBox: CloudPrintBox = {
  id: 'box-001',
  bindCode: 'BOX-625901',
  sn: 'XYBOX20260616001',
  merchantName: '西湖银泰女装店',
  storeName: '总店',
  networkStatus: '在线',
  status: '在线',
  heartbeat: '18 秒前'
};

export const printerDevices: PrinterDevice[] = [
  { id: 'printer-label-001', name: '西湖银泰-标签打印机', type: '标签打印机', connection: 'USB', storeName: '总店', protocol: 'TSPL', paper: '标签 40×30', isDefault: true, status: '在线', lastPrintAt: '2026-06-16 16:10', remark: '默认商品标签机' },
  { id: 'printer-receipt-001', name: '银泰收银小票机', type: '小票打印机', connection: '网口', storeName: '总店', protocol: 'ESC/POS', ip: '192.168.1.88', port: '9100', paper: '小票 80mm', isDefault: true, status: '离线', lastPrintAt: '2026-06-16 09:18', remark: '收银台小票机' },
  { id: 'printer-label-002', name: '湖滨云盒标签机', type: '标签打印机', connection: '云打印盒', storeName: '湖滨店', protocol: 'TSPL', paper: '标签 50×30', isDefault: false, status: '在线', lastPrintAt: '2026-06-16 15:46' }
];

export const printLogs: PrintLog[] = [
  { id: 'log-001', taskNo: 'PRINT-20260616-001', type: '标签', deviceName: '西湖银泰-标签打印机', quantity: 42, status: '打印成功', operator: '林店长', startedAt: '2026-06-16 11:20', finishedAt: '2026-06-16 11:21' },
  { id: 'log-002', taskNo: 'PRINT-20260616-002', type: '小票', deviceName: '银泰收银小票机', quantity: 1, status: '打印失败', operator: '陈收银', startedAt: '2026-06-16 12:08', finishedAt: '2026-06-16 12:08', failReason: '打印机离线' },
  { id: 'log-003', taskNo: 'PRINT-20260616-003', type: '标签', deviceName: '湖滨云盒标签机', quantity: 18, status: '待打印', operator: '王仓管', startedAt: '2026-06-16 15:40' }
];

export const platformPrintRecords: PlatformPrintRecord[] = [
  { id: 'ops-001', merchantName: '西湖银泰女装店', storeName: '总店', helperStatus: '在线', cloudBoxStatus: '在线', labelPrinterStatus: '在线', receiptPrinterStatus: '离线', heartbeat: '10 秒前', version: 'v1.2.0', todayTasks: 186, todayFailed: 2 },
  { id: 'ops-002', merchantName: '湖滨轻奢集合店', storeName: '湖滨店', helperStatus: '离线', cloudBoxStatus: '未绑定', labelPrinterStatus: '离线', receiptPrinterStatus: '在线', heartbeat: '2026-06-15 22:10', version: 'v1.1.8', todayTasks: 64, todayFailed: 9 },
  { id: 'ops-003', merchantName: '南山连锁服饰', storeName: '南山总店', helperStatus: '在线', cloudBoxStatus: '在线', labelPrinterStatus: '在线', receiptPrinterStatus: '在线', heartbeat: '6 秒前', version: 'v1.2.0', todayTasks: 420, todayFailed: 0 }
];

export const helperVersions = [
  { version: 'v1.2.0', count: 86, status: '最新', releaseAt: '2026-06-12', note: '优化云任务接收稳定性' },
  { version: 'v1.1.8', count: 21, status: '可升级', releaseAt: '2026-05-20', note: '修复部分网口打印机连接问题' },
  { version: 'v1.0.9', count: 6, status: '建议升级', releaseAt: '2026-04-18', note: '旧版本心跳频率较低' }
];
