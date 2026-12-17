export interface PlatformAiQuotaQuery extends PageQuery {
  merchantName?: string;
  packageCode?: string;
  quotaLevel?: string;
  status?: string;
}

export interface PlatformAiQuotaVO {
  tenantId: string;
  merchantName: string;
  packageCode: string;
  packageName: string;
  aiTotalQuota: number;
  aiUsedQuota: number;
  aiRemainQuota: number;
  todayUsedQuota: number;
  monthUsedQuota: number;
  status: string;
  expireTime: string;
}

export interface AiQuotaAdjustForm {
  amount: number;
  remark?: string;
}

export interface AiQuotaRecordQuery extends PageQuery {
  tenantId?: string;
  merchantName?: string;
  changeType?: string;
}

export interface AiQuotaRecordVO {
  recordId: string | number;
  tenantId: string;
  merchantName: string;
  changeType: string;
  bizType: string;
  bizId?: string | number;
  changeAmount: number;
  beforeAmount: number;
  afterAmount: number;
  operatorId?: string | number;
  operatorName: string;
  remark: string;
  createTime: string;
}
