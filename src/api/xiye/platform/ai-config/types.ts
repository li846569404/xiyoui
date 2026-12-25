export interface AiConnectionVO {
  baseUrl: string;
  apiKey: string;
  apiKeyConfigured: boolean;
}

export interface AiConnectionForm {
  baseUrl: string;
  apiKey: string;
}

export interface AiConfigVO {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  apiKeyConfigured: boolean;
  model: string;
  timeoutSeconds: number;
  maxImageCount: number;
  maxRetryCount: number;
  quotaCostPerRecognize: number;
  prompt: string;
  recordRawResponse: boolean;
}

export interface AiConfigForm {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutSeconds: number;
  maxImageCount: number;
  maxRetryCount: number;
  quotaCostPerRecognize: number;
  prompt: string;
  recordRawResponse: boolean;
}

export interface AiConfigTestVO {
  success: boolean;
  message: string;
  model: string;
  latencyMs: number;
}

export interface OutfitImagePresetItem {
  name: string;
  category?: string;
  color?: string;
  season?: string;
  style?: string;
  sizeName?: string;
}

export interface OutfitImagePreset {
  key: string;
  label: string;
  season?: string;
  occasion?: string;
  style?: string;
  wearingNotes?: string;
  items: OutfitImagePresetItem[];
}

export interface OutfitImageConfigVO {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  apiKeyConfigured: boolean;
  model: string;
  aspectRatio: string;
  imageSize: string;
  maxReferenceImages: number;
  prompt: string;
  defaultPrompt: string;
  promptVersion: string;
  timeoutSeconds: number;
  maxRetryCount: number;
  quotaLimit: number;
  quotaCost: number;
  quotaUsedTotal: number;
  testCount: number;
  testPresets: OutfitImagePreset[];
}

export interface OutfitImageConfigForm {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  aspectRatio: string;
  imageSize: string;
  maxReferenceImages: number;
  prompt: string;
  timeoutSeconds: number;
  maxRetryCount: number;
  quotaLimit: number;
  quotaCost: number;
  resetQuota?: boolean;
}

export interface OutfitImageTestVO {
  success: boolean;
  message: string;
  taskId?: string;
  provider?: string;
  model?: string;
  promptVersion?: string;
  latencyMs?: number;
  usage?: string;
  demo?: boolean;
  imageUrl?: string;
  preset?: string;
  inputImageCount?: number;
  inputItemCount?: number;
}

export interface OutfitImageTaskVO {
  taskId?: string;
  source?: string;
  status?: string;
  provider?: string;
  model?: string;
  promptVersion?: string;
  preset?: string;
  latencyMs?: number;
  inputImageCount?: number;
  inputItemCount?: number;
  demo?: boolean;
  retryCount?: number;
  quotaCost?: number;
  quotaStatus?: string;
  usage?: string;
  errorMessage?: string;
  createTime?: string;
  finishedTime?: string;
}

export interface OutfitImageTaskQuery {
  pageNum?: number;
  pageSize?: number;
}

export interface PortraitReportPreset {
  key: string;
  label: string;
  description?: string;
}

export interface PortraitReportConfigVO {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  apiKeyConfigured: boolean;
  analysisModel: string;
  imageModel: string;
  aspectRatio: string;
  imageSize: string;
  prompt: string;
  defaultPrompt: string;
  promptVersion: string;
  defaultPromptVersion: string;
  maxPromptLength: number;
  timeoutSeconds: number;
  maxRetryCount: number;
  quotaLimit: number;
  quotaCost: number;
  quotaUsedTotal: number;
  testCount: number;
  testPresets: PortraitReportPreset[];
}

export interface PortraitReportConfigForm {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  analysisModel: string;
  imageModel: string;
  aspectRatio: string;
  imageSize: string;
  prompt: string;
  timeoutSeconds: number;
  maxRetryCount: number;
  quotaLimit: number;
  quotaCost: number;
  resetQuota?: boolean;
}

export interface PortraitReportTestForm {
  preset?: string;
  prompt?: string;
  provider?: string;
  baseUrl?: string;
  apiKey?: string;
  analysisModel?: string;
  imageModel?: string;
  imageSize?: string;
  timeoutSeconds?: number;
  preferredSeason?: string;
  pageNo?: number;
}

export interface PortraitReportPageVO {
  pageId?: string;
  pageNo: number;
  pageKey?: string;
  pageTitle: string;
  pageSubtitle?: string;
  promptHeading?: string;
  status: string;
  imageUrl?: string;
  width?: number;
  height?: number;
  attemptCount?: number;
  maxAttempts?: number;
  latencyMs?: number;
  errorMessage?: string;
  finishedTime?: string;
}

export interface PortraitReportTestVO {
  success: boolean;
  message: string;
  seriesId?: string;
  provider?: string;
  analysisModel?: string;
  imageModel?: string;
  promptVersion?: string;
  draftUsed?: boolean;
  demo?: boolean;
  preset?: string;
  seasonName?: string;
  seasonEn?: string;
  subtypeName?: string;
  undertone?: string;
  valueLevel?: string;
  chromaLevel?: string;
  contrastLevel?: string;
  styleKeywords?: string[];
  analysisLatencyMs?: number;
  latencyMs?: number;
  usage?: string;
  pages?: PortraitReportPageVO[];
}

export interface PortraitReportTaskVO {
  seriesId?: string;
  source?: string;
  status?: string;
  progress?: number;
  provider?: string;
  analysisModel?: string;
  imageModel?: string;
  promptVersion?: string;
  draftPrompt?: boolean;
  preset?: string;
  seasonName?: string;
  succeededPages?: number;
  failedPages?: number;
  demo?: boolean;
  quotaCost?: number;
  quotaStatus?: string;
  analysisLatencyMs?: number;
  totalLatencyMs?: number;
  usage?: string;
  errorMessage?: string;
  createTime?: string;
  finishedTime?: string;
}

export interface PortraitReportTaskQuery {
  pageNum?: number;
  pageSize?: number;
}

export interface StyleModelConfigVO {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  apiKeyConfigured: boolean;
  analysisModel: string;
  imageModel: string;
  imageSize: string;
  analysisPrompt: string;
  defaultAnalysisPrompt: string;
  modelPrompt: string;
  defaultModelPrompt: string;
  timeoutSeconds: number;
  maxAttempts: number;
  fallbackFromProperties: boolean;
}

export interface StyleModelConfigForm {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  analysisModel: string;
  imageModel: string;
  imageSize: string;
  analysisPrompt: string;
  modelPrompt: string;
  timeoutSeconds: number;
  maxAttempts: number;
}

export interface StyleReportImageConfigVO {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  apiKeyConfigured: boolean;
  imageModel: string;
  aspectRatio: string;
  imageSize: string;
  prompt: string;
  defaultPrompt: string;
  promptVersion: string;
  defaultPromptVersion: string;
  maxPromptLength: number;
  timeoutSeconds: number;
  maxAttempts: number;
  quotaCost: number;
  testCount: number;
  fallbackFromStyleModel: boolean;
}

export interface StyleReportImageConfigForm {
  enabled: boolean;
  provider: string;
  baseUrl: string;
  apiKey: string;
  imageModel: string;
  aspectRatio: string;
  imageSize: string;
  prompt: string;
  timeoutSeconds: number;
  maxAttempts: number;
  quotaCost: number;
}

export interface StyleReportImageTestForm {
  ossId?: string;
  prompt?: string;
  provider?: string;
  baseUrl?: string;
  apiKey?: string;
  imageModel?: string;
  imageSize?: string;
  timeoutSeconds?: number;
}

export interface StyleReportImageTestVO {
  success: boolean;
  message: string;
  taskId?: string;
  provider?: string;
  imageModel?: string;
  imageSize?: string;
  aspectRatio?: string;
  promptVersion?: string;
  draftUsed?: boolean;
  demo?: boolean;
  width?: number;
  height?: number;
  latencyMs?: number;
  usage?: string;
  errorMessage?: string;
  imageUrl?: string;
  finishedTime?: string;
}
