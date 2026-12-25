import type { RuoYiAjaxResult } from '@/utils/api-types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';
import { getToken } from '@/utils/auth';
import type {
  MaterialAsset,
  MaterialBatch,
  MaterialBatchDetail,
  MaterialCard,
  MaterialDetail,
  MaterialDictionary,
  MaterialGap,
  MaterialImport,
  MaterialImportDetail,
  MaterialImportItem,
  MaterialImportPreview,
  MaterialPlan,
  MaterialPlanRequest,
  MaterialRecipe,
  MaterialSearchResult,
  MaterialTerm,
  MaterialTermMap,
  MaterialTermMap as MaterialTermMapVO,
  MaterialAiConfig,
  MaterialImpact,
  MaterialKind,
  MaterialUsage,
  MaterialVersionLog,
  StylingImportPreview,
  StylingImportResult,
  StylingGenerationPlanRequest,
  StylingCapabilityRequest,
  StylingCapabilityPreview,
  StylingCapabilityResult
} from './types';

export interface MaterialQuery {
  kind: MaterialKind;
  keyword?: string;
  filters?: Record<string, string[]>;
  pageNum?: number;
  pageSize?: number;
  status?: string;
  statuses?: string[];
  sourceType?: string;
  sourceTypes?: string[];
  stylingType?: string;
  stylingSubType?: string;
  qualityStatus?: string;
  missing?: string;
  sourceBatchId?: string;
  includeTest?: boolean;
  sort?: string;
  includeFacets?: boolean;
}

export function searchMaterials(data: MaterialQuery): AxiosPromise<MaterialSearchResult> {
  return request({ url: '/xiye/platform/material/search', method: 'post', data });
}

export function getMaterialDetail(materialId: string): AxiosPromise<MaterialDetail> {
  return request({ url: `/xiye/platform/material/items/${materialId}`, method: 'get' });
}

export function createMaterial(data: Record<string, any>): AxiosPromise<MaterialDetail> {
  return request({ url: '/xiye/platform/material/items', method: 'post', data });
}

export function updateMaterial(materialId: string, data: Record<string, any>): AxiosPromise<MaterialDetail> {
  return request({ url: `/xiye/platform/material/items/${materialId}`, method: 'put', data });
}

export function uploadMaterialAsset(
  materialId: string,
  file: File,
  params: {
    mediaType?: string;
    gender?: string;
    framing?: string;
    viewIndex?: number;
    replaceAssetId?: string;
    primary?: boolean;
  } = {}
): AxiosPromise<any> {
  const form = new FormData();
  form.append('file', file);
  if (params.mediaType) form.append('mediaType', params.mediaType);
  if (params.gender) form.append('gender', params.gender);
  if (params.framing) form.append('framing', params.framing);
  if (params.viewIndex !== undefined) form.append('viewIndex', String(params.viewIndex));
  if (params.replaceAssetId) form.append('replaceAssetId', params.replaceAssetId);
  if (params.primary !== undefined) form.append('primary', String(params.primary));
  return request({
    url: `/xiye/platform/material/items/${materialId}/assets`,
    method: 'post',
    data: form,
    headers: { repeatSubmit: false }
  });
}

export function setMaterialPrimary(materialId: string, assetId: string): AxiosPromise<MaterialDetail> {
  return request({ url: `/xiye/platform/material/items/${materialId}/assets/${assetId}/primary`, method: 'post' });
}

export function setMaterialStatus(materialId: string, status: string, note?: string): AxiosPromise<MaterialDetail> {
  return request({ url: `/xiye/platform/material/items/${materialId}/status`, method: 'post', data: { status, note } });
}

export function reviewMaterial(materialId: string, data: Record<string, any>): AxiosPromise<MaterialDetail> {
  return request({ url: `/xiye/platform/material/items/${materialId}/review`, method: 'post', data });
}

export function recommendMaterialTags(materialId: string): AxiosPromise<any[]> {
  return request({ url: `/xiye/platform/material/items/${materialId}/recommend-tags`, method: 'get' });
}

export function getMaterialDownloadUrl(materialId: string, assetId: string): AxiosPromise<string> {
  return request({ url: `/xiye/platform/material/items/${materialId}/download`, method: 'get', params: { assetId } });
}

export function batchPreviewMaterials(data: Record<string, any>): AxiosPromise<any> {
  return request({ url: '/xiye/platform/material/batch/preview', method: 'post', data });
}

export function batchApplyMaterials(data: Record<string, any>): AxiosPromise<any> {
  return request({ url: '/xiye/platform/material/batch/apply', method: 'post', data });
}

export function getMaterialVersions(materialId: string): AxiosPromise<MaterialVersionLog[]> {
  return request({ url: `/xiye/platform/material/items/${materialId}/versions`, method: 'get' });
}

export function getMaterialImpact(materialId: string): AxiosPromise<MaterialImpact> {
  return request({ url: `/xiye/platform/material/items/${materialId}/impact`, method: 'get' });
}

export function getStylingImportTemplate(): AxiosPromise<{
  templateVersion: string;
  columns: { field: string; label: string; required: boolean; example: string }[];
  csvHeader: string;
}> {
  return request({ url: '/xiye/platform/material/styling/import/template', method: 'get' });
}

export function previewStylingImport(rows: Record<string, any>[]): AxiosPromise<any> {
  return request({ url: '/xiye/platform/material/styling/import/preview', method: 'post', data: { rows } });
}

export function applyStylingImport(batchName: string, rows: Record<string, any>[]): AxiosPromise<any> {
  return request({ url: '/xiye/platform/material/styling/import/apply', method: 'post', data: { batchName, rows } });
}



export function precheckStylingImport(manifest: File | null, pack: File | null, batchName?: string): AxiosPromise<StylingImportPreview> {
  const form = new FormData();
  if (manifest) form.append('manifest', manifest);
  if (pack) form.append('pack', pack);
  if (batchName) form.append('batchName', batchName);
  return request({ url: '/xiye/platform/material/styling/import/precheck', method: 'post', data: form });
}

export function precheckStylingSupplement(pack: File, manifest?: File | null): AxiosPromise<StylingImportPreview> {
  const form = new FormData();
  form.append('pack', pack);
  if (manifest) form.append('manifest', manifest);
  return request({ url: '/xiye/platform/material/styling/import/supplement/precheck', method: 'post', data: form });
}

export function confirmStylingImport(importId: string, pack?: File | null): AxiosPromise<StylingImportResult> {
  const form = new FormData();
  if (pack) form.append('pack', pack);
  return request({ url: `/xiye/platform/material/styling/import/${importId}/confirm`, method: 'post', data: form });
}

export function retryStylingImport(importId: string, itemId?: string): AxiosPromise<StylingImportResult> {
  return request({
    url: `/xiye/platform/material/styling/import/${importId}/retry`,
    method: 'post',
    params: itemId ? { itemId } : {}
  });
}

export function getStylingImportDetail(importId: string): AxiosPromise<StylingImportPreview> {
  return request({ url: `/xiye/platform/material/styling/import/${importId}`, method: 'get' });
}

export function previewStylingCapability(data: StylingCapabilityRequest): AxiosPromise<StylingCapabilityPreview> {
  return request({ url: '/xiye/platform/material/styling/import/capability/preview', method: 'post', data });
}

export function applyStylingCapability(data: StylingCapabilityRequest): AxiosPromise<StylingCapabilityResult> {
  return request({ url: '/xiye/platform/material/styling/import/capability/apply', method: 'post', data });
}

export function planStylingGeneration(data: StylingGenerationPlanRequest): AxiosPromise<MaterialPlan> {
  return request({ url: '/xiye/platform/material/generation/styling/plan', method: 'post', data });
}

export function confirmStylingGenerationCost(batchId: string, expectedCost?: string): AxiosPromise<MaterialBatchDetail> {
  return request({
    url: `/xiye/platform/material/generation/styling/batches/${batchId}/confirm-cost`,
    method: 'post',
    data: { expectedCost }
  });
}

export function getDictionary(kind: MaterialKind, includeCounts = true): AxiosPromise<MaterialDictionary> {
  return request({ url: '/xiye/platform/material/dictionary', method: 'get', params: { kind, includeCounts } });
}

export function addTerm(data: Record<string, any>): AxiosPromise<MaterialTerm> {
  return request({ url: '/xiye/platform/material/dictionary/terms', method: 'post', data });
}

export function updateTerm(termId: string, data: Record<string, any>): AxiosPromise<MaterialTerm> {
  return request({ url: `/xiye/platform/material/dictionary/terms/${termId}`, method: 'put', data });
}

export function deleteTerm(termId: string): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/dictionary/terms/${termId}`, method: 'delete' });
}

export function getTermImpact(termId: string): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/dictionary/terms/${termId}/impact`, method: 'get' });
}

export function migrateTerm(termId: string, data: Record<string, any>): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/dictionary/terms/${termId}/migrate`, method: 'post', data });
}

export function getTermMaps(kind: 'pose' | 'outfit', sourceSystem?: string): AxiosPromise<MaterialTermMap[]> {
  return request({ url: '/xiye/platform/material/dictionary/maps', method: 'get', params: { kind, sourceSystem } });
}

export function saveTermMap(data: Record<string, any>): AxiosPromise<MaterialTermMapVO> {
  return request({ url: '/xiye/platform/material/dictionary/maps', method: 'post', data });
}

export function deleteTermMap(mapId: string): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/dictionary/maps/${mapId}`, method: 'delete' });
}

export function listImports(pageNum = 1, pageSize = 20, status?: string): AxiosPromise<any> {
  return request({ url: '/xiye/platform/material/imports', method: 'get', params: { pageNum, pageSize, status } });
}

export function registerImport(data: Record<string, any>): AxiosPromise<MaterialImport> {
  return request({ url: '/xiye/platform/material/imports/register', method: 'post', data });
}

export function previewImport(importId: string): AxiosPromise<MaterialImportPreview> {
  return request({ url: `/xiye/platform/material/imports/${importId}/preview`, method: 'post' });
}

export function runImport(importId: string, retryFailedOnly = false): AxiosPromise<MaterialImportDetail> {
  return request({
    url: `/xiye/platform/material/imports/${importId}/run`,
    method: 'post',
    params: { retryFailedOnly }
  });
}

export function getImportDetail(importId: string): AxiosPromise<MaterialImportDetail> {
  return request({ url: `/xiye/platform/material/imports/${importId}`, method: 'get' });
}

export function getImportItems(importId: string, params: Record<string, any>): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/imports/${importId}/items`, method: 'get', params });
}

/** ZIP 原始流上传，不走 JSON 加密和 multipart 10MB 限制。 */
export function uploadImportZip(
  file: File,
  onProgress?: (percent: number) => void
): Promise<RuoYiAjaxResult<MaterialImport>> {
  const apiBase = (import.meta.env.VITE_APP_BASE_API || '').replace(/\/$/, '');
  const url = `${apiBase}/xiye/platform/material/imports/upload?fileName=${encodeURIComponent(file.name)}`;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Authorization', `Bearer ${getToken()}`);
    xhr.setRequestHeader('clientid', String(import.meta.env.VITE_APP_CLIENT_ID || ''));
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onerror = () => reject(new Error('导入包上传失败'));
    xhr.onload = () => {
      try {
        const payload = JSON.parse(xhr.responseText || '{}');
        if (payload.code !== 200) {
          reject(new Error(payload.msg || `上传失败（${xhr.status}）`));
          return;
        }
        resolve(payload);
      } catch {
        reject(new Error(`上传响应异常（${xhr.status}）`));
      }
    };
    xhr.send(file);
  });
}

export function getGenerationConfig(): AxiosPromise<MaterialAiConfig> {
  return request({ url: '/xiye/platform/material/generation/config', method: 'get' });
}

export function saveGenerationConfig(data: Record<string, any>): AxiosPromise<MaterialAiConfig> {
  return request({ url: '/xiye/platform/material/generation/config', method: 'put', data });
}

export function planGeneration(data: MaterialPlanRequest): AxiosPromise<MaterialPlan> {
  return request({ url: '/xiye/platform/material/generation/plan', method: 'post', data });
}

export function getGenerationGap(data: MaterialPlanRequest): AxiosPromise<MaterialGap> {
  return request({ url: '/xiye/platform/material/generation/gap', method: 'post', data });
}

export function createGenerationBatch(data: Record<string, any>): AxiosPromise<MaterialBatchDetail> {
  return request({ url: '/xiye/platform/material/generation/batches', method: 'post', data });
}

export function listGenerationBatches(params: Record<string, any>): AxiosPromise<any> {
  return request({ url: '/xiye/platform/material/generation/batches', method: 'get', params });
}

export function getGenerationBatch(batchId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/batches/${batchId}`, method: 'get' });
}

export function startGenerationBatch(batchId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/batches/${batchId}/start`, method: 'post' });
}

export function continueGenerationBatch(batchId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/batches/${batchId}/continue`, method: 'post' });
}

export function pauseGenerationBatch(batchId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/batches/${batchId}/pause`, method: 'post' });
}

export function resumeGenerationBatch(batchId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/batches/${batchId}/resume`, method: 'post' });
}

export function cancelGenerationBatch(batchId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/batches/${batchId}/cancel`, method: 'post' });
}

export function retryGenerationItem(itemId: string, data: Record<string, any> = {}): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/generation/items/${itemId}/retry`, method: 'post', data });
}

export function recognizeGenerationItem(itemId: string): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/generation/items/${itemId}/recognize`, method: 'post' });
}

export function regenerateMaterial(materialId: string): AxiosPromise<MaterialBatchDetail> {
  return request({ url: `/xiye/platform/material/generation/materials/${materialId}/regenerate`, method: 'post' });
}

export function getGenerationUsage(): AxiosPromise<MaterialUsage> {
  return request({ url: '/xiye/platform/material/generation/usage', method: 'get' });
}

export function getGenerationUsageList(batchId?: string): AxiosPromise<MaterialUsage[]> {
  return request({ url: '/xiye/platform/material/generation/usage/list', method: 'get', params: { batchId } });
}

export function listRecipes(kind?: 'pose' | 'outfit'): AxiosPromise<MaterialRecipe[]> {
  return request({ url: '/xiye/platform/material/generation/recipes', method: 'get', params: { kind } });
}

export function saveRecipe(data: Record<string, any>): AxiosPromise<MaterialRecipe> {
  return request({ url: '/xiye/platform/material/generation/recipes', method: 'post', data });
}

export function deleteRecipe(recipeId: string): AxiosPromise<any> {
  return request({ url: `/xiye/platform/material/generation/recipes/${recipeId}`, method: 'delete' });
}
