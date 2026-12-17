export type PlanCode = 'free' | 'standard' | 'professional' | 'chain';
export type ReminderType = 'expire' | 'aiQuota' | 'storeFull' | 'staffFull' | 'featureLocked';
export type UsageStatus = '识别成功' | '识别失败' | '待确认';

export interface MerchantPlan {
  merchantName: string;
  currentPlan: string;
  status: string;
  expireDate: string;
  remainDays: number;
  storeUsed: number;
  storeLimit: number;
  staffUsed: number;
  staffLimit: number;
  aiUsed: number;
  aiTotal: number;
}

export interface PlanPackage {
  code: PlanCode;
  name: string;
  price: number;
  storeLimit: string;
  staffLimit: string;
  goodsLimit: string;
  aiQuota: string;
  labelPrint: string;
  benefits: Record<string, boolean | string>;
  recommended?: boolean;
  current?: boolean;
}

export interface BenefitItem {
  key: string;
  label: string;
  enabled: boolean;
  description: string;
}

export interface AiQuotaInfo {
  total: number;
  used: number;
  todayUsed: number;
  monthUsed: number;
  successRate: number;
  failedCount: number;
}

export interface AiUsageRecord {
  id: string;
  time: string;
  operator: string;
  imageCount: number;
  goodsCount: number;
  quotaCost: number;
  status: UsageStatus;
  inboundNo: string;
  remark: string;
}
