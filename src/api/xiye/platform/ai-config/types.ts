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
