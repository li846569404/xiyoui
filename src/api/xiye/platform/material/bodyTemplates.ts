import request from '@/utils/request';
import type { AxiosPromise } from '@/utils/api-types';
import type { PageResult } from '@/api/types';

export type BodyView = 'front' | 'side' | 'back';
export type BodyPart = 'shoulder' | 'abdomen' | 'hips' | 'thighs';

export interface BodyTemplateAsset {
  assetId?: string;
  viewKey: BodyView;
  url?: string;
  thumbUrl?: string;
  width?: number;
  height?: number;
  fileSize?: number;
  sha256?: string;
}

export interface BodyTemplate {
  templateId: string;
  code: string;
  name: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'OFFLINE' | 'ARCHIVED';
  draftVersion?: number;
  publishedVersion?: number;
  versionNo?: number;
  revision?: number;
  gender: 'FEMALE' | 'MALE' | 'UNSPECIFIED';
  bodyType: 'SLIM' | 'LEAN' | 'BALANCED' | 'ATHLETIC' | 'FULL' | 'PLUS';
  features: string[];
  tags: string[];
  heightMin?: number;
  heightMax?: number;
  weightMin?: number;
  weightMax?: number;
  defaults: Partial<Record<BodyPart, string>>;
  viewNotes: Partial<Record<BodyView, string>>;
  promptFront?: string;
  promptSide?: string;
  promptBack?: string;
  promptKeep?: string;
  promptAvoid?: string;
  adviceFit?: string;
  adviceCut?: string;
  advicePants?: string;
  advicePreference?: string;
  adviceReason?: string;
  sortOrder: number;
  recommendAllowed: boolean;
  sourceName?: string;
  licenseName?: string;
  licenseScope?: string;
  licenseValidTo?: string;
  inferenceAllowed?: boolean;
  views: Partial<Record<BodyView, BodyTemplateAsset>>;
  recommended?: boolean;
  recommendReason?: string;
}

export interface BodyTemplateQuery {
  pageNum: number;
  pageSize: number;
  keyword?: string;
  status?: string;
  gender?: string;
  bodyType?: string;
}

export interface BodyTemplateImport {
  batchId: string;
  requestId: string;
  status: string;
  fileName: string;
  totalRows: number;
  validRows: number;
  errorRows: number;
  importedRows: number;
  errorMessage?: string;
  items: {
    itemId: string;
    rowNo: number;
    code?: string;
    name?: string;
    status: string;
    message?: string;
    templateId?: string;
  }[];
}

const url = '/xiye/platform/material/body-templates';

export function listBodyTemplates(params: BodyTemplateQuery): AxiosPromise<PageResult<BodyTemplate>> {
  return request({ url: `${url}/list`, method: 'get', params });
}

export function getBodyTemplate(id: string): AxiosPromise<BodyTemplate> {
  return request({ url: `${url}/${id}`, method: 'get' });
}

export function createBodyTemplate(data: Partial<BodyTemplate>): AxiosPromise<BodyTemplate> {
  return request({ url, method: 'post', data });
}

export function updateBodyTemplate(id: string, data: Partial<BodyTemplate>): AxiosPromise<BodyTemplate> {
  return request({ url: `${url}/${id}`, method: 'put', data, headers: { repeatSubmit: false } });
}

export function uploadBodyTemplateView(id: string, view: BodyView, file: File): AxiosPromise<BodyTemplate> {
  const data = new FormData();
  data.append('file', file);
  return request({ url: `${url}/${id}/assets/${view}`, method: 'post', data, headers: { repeatSubmit: false } });
}

export function removeBodyTemplateView(id: string, view: BodyView): AxiosPromise<BodyTemplate> {
  return request({ url: `${url}/${id}/assets/${view}`, method: 'delete' });
}

export function previewBodyTemplate(id: string, overrides: Partial<Record<BodyPart, string>>): AxiosPromise<{ prompt: string; summary: string; generationTriggered: boolean }> {
  return request({ url: `${url}/${id}/preview`, method: 'post', data: overrides });
}

export function bodyTemplateAction(id: string, action: 'publish' | 'submit' | 'offline' | 'archive' | 'copy'): AxiosPromise<BodyTemplate> {
  return request({ url: `${url}/${id}/${action}`, method: 'post' });
}

export function batchBodyTemplates(ids: string[], action: string): AxiosPromise<{ templateId: string; success: boolean; status?: string; message?: string }[]> {
  return request({ url: `${url}/batch`, method: 'post', data: { ids, action } });
}

export function getBodyTemplateCsv(): AxiosPromise<string> {
  return request({ url: `${url}/imports/template`, method: 'get' });
}

export function precheckBodyTemplateImport(manifest: File, pack: File, requestId: string): AxiosPromise<BodyTemplateImport> {
  const data = new FormData();
  data.append('manifest', manifest);
  data.append('pack', pack);
  data.append('requestId', requestId);
  return request({ url: `${url}/imports/precheck`, method: 'post', data, headers: { repeatSubmit: false }, timeout: 120000 });
}

export function confirmBodyTemplateImport(batchId: string): AxiosPromise<BodyTemplateImport> {
  return request({ url: `${url}/imports/${batchId}/confirm`, method: 'post' });
}

export function getBodyTemplateImportErrors(batchId: string): AxiosPromise<string> {
  return request({ url: `${url}/imports/${batchId}/errors`, method: 'get' });
}
