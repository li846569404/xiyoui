export type MaterialKind = 'pose' | 'outfit' | 'styling';
export type MaterialStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'OFFLINE' | 'ARCHIVED';
export type MaterialSource = 'OPEN_PACK' | 'OWN_AUTHORIZED' | 'MERCHANT_AUTHORIZED' | 'AI_ORIGINAL';

export type StylingType = 'makeup' | 'hair' | 'hair_color' | 'accessory';
export type StylingIntensity = 'natural' | 'standard' | 'bold';

export interface StylingLipSwatch {
  hex: string;
  name?: string;
  disabled?: boolean;
}

export interface StylingMaterialExt {
  stylingType: StylingType;
  subType?: string;
  mutexGroup?: string;
  lipColorHex?: string;
  lipColorName?: string;
  lipPalette?: StylingLipSwatch[];
  defaultIntensity?: StylingIntensity;
  makeupDetail?: Record<string, any>;
  hairDetail?: Record<string, any>;
  hairColorHex?: string;
  hairColorName?: string;
  accessoryDetail?: Record<string, any>;
  colorCard?: boolean;
  tryOnMode?: 'DISPLAY_ONLY' | 'TEXT_ONLY' | 'PRODUCT_REF';
  productRefMissing?: boolean;
  positivePrompt?: string;
  negativePrompt?: string;
  refUsage?: 'text_only' | 'product_ref' | 'preview_only';
  refPriority?: number;
  allowPublicPreview?: boolean;
  allowModelRef?: boolean;
  allowCommercial?: boolean;
  hotspots?: Record<string, any>[];
  pendingVersionNo?: number | null;
  pendingStatus?: string | null;
  pendingDraft?: Record<string, any> | null;
  optimisticLock?: number;
  submitReview?: boolean;
}

export interface MaterialVersionLog {
  logId: string;
  materialId: string;
  versionNo: number;
  action: string;
  summary?: string;
  reviewStatus?: string;
  reviewNote?: string;
  actorId?: string;
  actorName?: string;
  createTime?: string;
}

export interface MaterialImpact {
  materialId: string;
  referencedPlanCount: number;
  canPhysicalDelete: boolean;
  impactedPlans: {
    planId: string;
    planCode: string;
    title: string;
    publishStatus: string;
    placements: string[];
  }[];
}

export interface MaterialFacetOption {
  termId: string;
  code: string;
  label: string;
  labelEn?: string;
  parentId?: string;
  parentCode?: string | null;
  sortOrder?: number;
  count: number;
  selected: boolean;
  enabled: boolean;
}

export interface MaterialFacetGroup {
  key: string;
  name: string;
  multiSelect: boolean;
  displayScope: 'top' | 'sidebar' | string;
  sortOrder?: number;
  options: MaterialFacetOption[];
}

export interface MaterialTag {
  termId?: string;
  code: string;
  label: string;
  labelEn?: string;
  dimensionId?: string;
  dimensionKey?: string;
  dimensionName?: string;
  parentCode?: string | null;
  relationSource?: string;
  confidence?: string;
  confirmed?: string;
}

export interface MaterialCard {
  materialId: string;
  libraryKind: MaterialKind;
  externalId: string;
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  sourceType: MaterialSource;
  sourceName?: string;
  licenseName?: string;
  attribution?: string;
  status: MaterialStatus;
  qualityStatus?: string;
  duplicateStatus?: string;
  isTest?: boolean;
  version?: number;
  sourceOrder?: number;
  sortOrder?: number;
  assetCount?: number;
  currentAssetCount?: number;
  coverUrl?: string;
  coverThumbUrl?: string;
  coverAssetId?: string;
  coverMediaType?: string;
  coverFormat?: string;
  tags?: MaterialTag[];
  missingFields?: string;
  updateTime?: string;
  publishedTime?: string;
  stylingExt?: StylingMaterialExt;
  favorited?: boolean;
  productRefUrl?: string;
  wearPreviewUrl?: string;
}

export interface MaterialSearchResult {
  kind: MaterialKind;
  total: number;
  matched?: number;
  pageNum: number;
  pageSize: number;
  rows: MaterialCard[];
  facets: MaterialFacetGroup[];
  appliedFilters: Record<string, string[]>;
  keyword?: string;
  status?: MaterialStatus | '';
  sourceType?: MaterialSource | '';
  statusCounts?: Record<string, number>;
  sourceCounts?: Record<string, number>;
  stylingTypeCounts?: Record<string, number>;
}

export interface MaterialLicense {
  licenseId: string;
  sourceType: string;
  sourceName: string;
  version?: string;
  licenseName: string;
  licenseUrl?: string;
  attribution: string;
  attributionUrl?: string;
  modificationNote?: string;
  evidence?: string;
  managementPreview?: boolean;
  publicPreview?: boolean;
  downloadAllowed?: boolean;
  inferenceAllowed?: boolean;
  validFrom?: string;
  validTo?: string;
  status?: string;
}

export interface MaterialAsset {
  assetId: string;
  materialId: string;
  versionNo: number;
  mediaType: string;
  gender: string;
  framing: string;
  imageFormat: string;
  viewIndex: number;
  ossId: string;
  originalName?: string;
  fileSize?: number;
  width?: number;
  height?: number;
  sha256?: string;
  phash?: string;
  mediaStatus?: string;
  isPrimary?: boolean;
  metadataJson?: string;
  url?: string;
  thumbUrl?: string;
  downloadUrl?: string;
  previewKind?: string;
}

export interface MaterialVersion {
  versionNo: number;
  current: boolean;
  createTime?: string;
  assets: MaterialAsset[];
}

export interface MaterialDetail {
  summary: MaterialCard;
  license?: MaterialLicense;
  sourceRaw?: string;
  prompt?: string;
  promptEn?: string;
  currentAssets: MaterialAsset[];
  assets: MaterialAsset[];
  versions: MaterialVersion[];
  tags: MaterialTag[];
  missingMediaTypes: string[];
  similar: {
    materialId: string;
    externalId: string;
    title: string;
    libraryKind: MaterialKind;
    coverUrl?: string;
    status?: string;
    sharedTags: number;
    reason?: string;
  }[];
  reviewHistory: {
    reviewId: string;
    action: string;
    note?: string;
    actorName?: string;
    beforeStatus?: string;
    afterStatus?: string;
    createTime?: string;
  }[];
  qualityReport?: string;
  duplicateStatus?: string;
  previousId?: string;
  nextId?: string;
  downloadPermission?: string;
  stylingExt?: StylingMaterialExt;
  versionLogs?: MaterialVersionLog[];
  referencedPlanCount?: number;
}

export interface MaterialTerm {
  termId: string;
  dimensionId: string;
  libraryKind?: MaterialKind;
  code: string;
  label: string;
  labelEn?: string;
  parentId?: string;
  parentCode?: string | null;
  sortOrder?: number;
  status: '0' | '1';
  aliases?: string;
  sourceLabel?: string;
  remark?: string;
  usageCount?: number | null;
}

export interface MaterialDimension {
  dimensionId: string;
  libraryKind: MaterialKind;
  key: string;
  name: string;
  multiSelect: boolean;
  displayScope: string;
  sortOrder?: number;
  status: string;
  remark?: string;
  terms: MaterialTerm[];
}

export interface MaterialDictionary {
  kind: MaterialKind;
  dimensions: MaterialDimension[];
}

export interface MaterialTermMap {
  mapId: string;
  libraryKind: MaterialKind;
  dimensionId: string;
  dimensionKey?: string;
  sourceSystem: string;
  sourceTerm: string;
  localTermId?: string;
  localTermCode?: string;
  localTermLabel?: string;
  status: string;
  remark?: string;
}

export interface MaterialImport {
  importId: string;
  sourceType: string;
  importMode?: string;
  packName?: string;
  fileName?: string;
  fileSha256?: string;
  fileSize?: number;
  manifestVersion?: string;
  status: string;
  totalFiles?: number;
  totalRecords?: number;
  poseRecords?: number;
  outfitRecords?: number;
  stylingRecords?: number;
  processedRecords?: number;
  successRecords?: number;
  skippedRecords?: number;
  failedRecords?: number;
  missingFiles?: number;
  errorMessage?: string;
  startedAt?: string;
  finishedAt?: string;
  createTime?: string;
  expectedSha256?: string;
  shaMatched?: boolean;
}

export interface MaterialImportPreview {
  importId?: string;
  packVersion?: string;
  packDate?: string;
  sourceSystem?: string;
  licenseName?: string;
  attribution?: string;
  fileSha256?: string;
  shaMatched?: boolean;
  totalFiles?: number;
  totalRecords?: number;
  poseRecords?: number;
  outfitRecords?: number;
  newRecords?: number;
  existingRecords?: number;
  missingFiles?: number;
  unreferencedFiles?: number;
  duplicateFiles?: number;
  warnings?: string[];
  unmappedTerms?: string[];
  missingFilePaths?: string[];
  unexpectedFilePaths?: string[];
  duplicateIds?: string[];
}

export interface MaterialImportItem {
  itemId: string;
  importId: string;
  libraryKind: MaterialKind;
  externalId: string;
  status: string;
  action?: string;
  message?: string;
  errorDetail?: string;
  assetCount?: number;
  retryCount?: number;
}

export interface MaterialImportDetail {
  batch: MaterialImport;
  preview?: MaterialImportPreview;
  items: MaterialImportItem[];
  itemTotal: number;
}

export interface MaterialPlanItem {
  planKey: string;
  sequence?: number;
  title: string;
  brief: string;
  prompt: string;
  targetTerms: string[];
  variables?: Record<string, any>;
  outputs: string[];
  costEstimate?: string;
  targetLabel?: string;
  duplicate?: boolean;
  duplicateHint?: string;
  locked?: boolean;
}

export interface MaterialPlanRequest {
  kind: MaterialKind;
  name?: string;
  targetTotal?: number | null;
  count?: number | null;
  filters?: Record<string, string[]>;
  sampleOnly?: boolean;
  advanced?: Record<string, any>;
}

export interface MaterialPlan {
  kind: MaterialKind;
  name?: string;
  targetTotal?: number;
  requestedCount: number;
  existingPublished?: number;
  pendingOrRunning?: number;
  gap?: number;
  items: MaterialPlanItem[];
  recordCount: number;
  imageFileCount: number;
  visionCallCount: number;
  modelCallCount: number;
  estimatedCost?: string | null;
  currency?: string;
  priceUnit?: string;
  modelReady?: boolean;
  blockers: string[];
  maxBatchSize: number;
  estimatedDuplicateCount: number;
  recipe?: MaterialPlanRequest;
  sampleOnly?: boolean;
  planHash?: string;
}

export interface MaterialGap {
  kind: MaterialKind;
  targetTotal: number;
  published: number;
  pendingReview: number;
  inProduction: number;
  gap: number;
  matched: number;
  filters?: Record<string, string[]>;
  byFamily?: Record<string, number>;
}

export interface MaterialBatch {
  batchId: string;
  name: string;
  libraryKind: MaterialKind;
  status: string;
  provider?: string;
  imageModel?: string;
  visionModel?: string;
  imageSize?: string;
  targetTotal?: number;
  requestedCount?: number;
  plannedCount?: number;
  pendingCount?: number;
  runningCount?: number;
  succeededCount?: number;
  failedCount?: number;
  cancelledCount?: number;
  sampleOnly?: '0' | '1';
  parentBatchId?: string;
  costEstimate?: string;
  costConfirmed?: string;
  styleOptionsJson?: string;
  costActual?: string;
  currency?: string;
  budgetLimit?: string;
  errorMessage?: string;
  startedAt?: string;
  finishedAt?: string;
  createTime?: string;
}

export interface MaterialGenerationItem {
  itemId: string;
  batchId: string;
  planKey: string;
  sequence?: number;
  title: string;
  brief?: string;
  prompt: string;
  targetTerms: string[];
  outputs: string[];
  status: string;
  attemptCount?: number;
  maxRetries?: number;
  nextRetryAt?: string;
  leaseUntil?: string;
  errorCode?: string;
  errorMessage?: string;
  billingUncertain?: boolean;
  qualityStatus?: string;
  qualityReport?: string;
  materialId?: string;
  targetMaterialId?: string;
  targetVersion?: number;
  materialStatus?: string;
  materialTitle?: string;
  coverUrl?: string;
  costEstimate?: string;
  costActual?: string;
  currency?: string;
  model?: string;
}

export interface MaterialBatchDetail {
  batch: MaterialBatch;
  items: MaterialGenerationItem[];
  recipe?: MaterialPlanRequest;
  styleOptions?: Record<string, any>;
  canStart: boolean;
  blockers: string[];
}

export interface MaterialAiConfig {
  configId: string;
  enabled: boolean;
  provider: string;
  baseUrl?: string;
  apiKeyMasked?: string;
  apiKeyConfigured?: boolean;
  textModel?: string;
  imageModel?: string;
  visionModel?: string;
  imageSize?: string;
  posePrompt?: string;
  outfitPrompt?: string;
  visionPrompt?: string;
  imagePrice?: string;
  editPrice?: string;
  visionPrice?: string;
  currency?: string;
  priceUnit?: string;
  batchBudget?: string;
  dailyBudget?: string;
  batchLimit?: number;
  dailyCallLimit?: number;
  maxConcurrency?: number;
  timeoutSeconds?: number;
  maxRetries?: number;
  autoReplenish?: string;
  promptVersion?: string;
  updateTime?: string;
  modelReady?: boolean;
  priceReady?: boolean;
  budgetReady?: boolean;
  blockers?: string[];
}

export interface MaterialUsage {
  usageId?: string;
  batchId?: string;
  itemId?: string;
  provider?: string;
  operation?: string;
  model?: string;
  quantity?: number;
  unitPrice?: string;
  amount?: string;
  currency?: string;
  status?: string;
  requestKey?: string;
  note?: string;
  createTime?: string;
  settledAt?: string;
  dailyUsed?: string;
  dailyReserved?: string;
  batchBudget?: string;
  dailyBudget?: string;
  priceUnit?: string;
}

export interface MaterialRecipe {
  recipeId: string;
  name: string;
  libraryKind: MaterialKind;
  body: Record<string, any>;
  createTime?: string;
}

export interface StylingImportRow {
  itemId: string;
  rowIndex?: number;
  externalId: string;
  title?: string;
  stylingType?: string;
  subType?: string;
  sourceType?: string;
  status: string;
  action?: string;
  message?: string;
  errors?: string[];
  imageFile?: string;
  colorCard?: boolean;
  materialId?: string;
  tryOnMode?: string;
  tryOnEnabled?: boolean;
  productRefMissing?: boolean;
  materialVersion?: number;
}

export interface StylingImportPreview {
  importId: string;
  mode: string;
  status: string;
  total: number;
  createCount: number;
  conflictCount: number;
  skipCount: number;
  invalidCount: number;
  missingImageCount: number;
  colorCardCount: number;
  displayOnlyCount?: number;
  textTryOnCount?: number;
  productRefCount?: number;
  tryOnEnabledCount?: number;
  missingProductRefCount?: number;
  unreferencedImageCount?: number;
  canImport: boolean;
  rows: StylingImportRow[];
}

export interface StylingImportResult {
  importId: string;
  status: string;
  total: number;
  createdCount: number;
  supplementedCount: number;
  skippedCount: number;
  failedCount: number;
  colorCardCount: number;
  displayOnlyCount?: number;
  textTryOnCount?: number;
  productRefCount?: number;
  tryOnEnabledCount?: number;
  missingProductRefCount?: number;
  rows: StylingImportRow[];
}

export interface StylingGenerationPlanRequest {
  name?: string;
  mode?: 'ALL_MISSING' | 'SELECTED';
  stylingType?: string;
  keyword?: string;
  materialIds?: string[];
  settings?: Record<string, any>;
}


export interface StylingCapabilityItem {
  externalId: string;
  version?: number;
}

export interface StylingCapabilityRow {
  materialId?: string;
  externalId: string;
  title?: string;
  stylingType?: string;
  subType?: string;
  version?: number;
  currentMode?: string;
  capability?: string;
  targetMode?: string;
  status: string;
  message?: string;
  licenseAllowed?: boolean;
  hasProductRef?: boolean;
  productRefMissing?: boolean;
  colorCard?: boolean;
}

export interface StylingCapabilityPreview {
  mode: string;
  total: number;
  readyCount: number;
  skipCount: number;
  invalidCount: number;
  displayOnlyCount: number;
  textTryOnCount: number;
  productRefCount: number;
  missingProductRefCount: number;
  rows: StylingCapabilityRow[];
}

export interface StylingCapabilityResult {
  mode: string;
  appliedCount: number;
  skippedCount: number;
  failedCount: number;
  rows: StylingCapabilityRow[];
}

export interface StylingCapabilityRequest {
  mode: 'TEXT_ONLY' | 'PRODUCT_REF' | 'DISPLAY_ONLY';
  allDrafts?: boolean;
  items?: StylingCapabilityItem[];
}
