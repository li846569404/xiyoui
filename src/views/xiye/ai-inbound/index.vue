<template>
  <div class="ai-inbound-shell">
    <InboundHero v-if="step === 'home'" :overview="overview" @start="step = 'upload'" @history="router.push('/xiye/ai-inbound/history')" />

    <UploadRecognizer v-else-if="step === 'upload'" @back="step = 'home'" @recognize="startRecognize" />

    <RecognizingState v-else-if="step === 'recognizing'" :progress="recognizeProgress" @show-result="showResult" />

    <ConfirmProducts
      v-else-if="step === 'confirm'"
      :products="products"
      :summary="summary"
      :confirming="confirming"
      @back="step = 'upload'"
      @batch="profitVisible = true"
      @edit="openEdit"
      @save="saveAllProducts"
      @remove="removeProduct"
      @confirm="confirmInbound"
    />

    <InboundSuccess
      v-else
      :summary="summary"
      :result="confirmResult"
      @restart="restart"
      @print="router.push('/xiye/label/create')"
      @view-stock="router.push('/xiye/goods')"
      @view-order="showInboundOrderTip"
    />

    <ProfitRuleDrawer v-model="profitVisible" @apply="handleProfitRule" />
    <ProductEditDrawer v-model="editVisible" :product="editingProduct" @save="saveProduct" />
  </div>
</template>

<script setup name="XiyeAiInbound" lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import InboundHero from './components/InboundHero.vue';
import UploadRecognizer from './components/UploadRecognizer.vue';
import RecognizingState from './components/RecognizingState.vue';
import ConfirmProducts from './components/ConfirmProducts.vue';
import ProfitRuleDrawer from './components/ProfitRuleDrawer.vue';
import ProductEditDrawer from './components/ProductEditDrawer.vue';
import InboundSuccess from './components/InboundSuccess.vue';
import { confirmInbound as confirmInboundApi, getAiRecognitionOverview, getTaskDetail, recognize } from '@/api/xiye/aiRecognitionTask';
import { batchUpdateItems } from '@/api/xiye/aiRecognitionItem';
import type { AiRecognitionItemVO, AiRecognitionOverviewVO, AiRecognizeForm } from '@/api/xiye/aiRecognitionTask/types';
import type { AiInboundProduct, InboundConfirmResult, InboundStep, ManualApplyMode, ProfitRule } from './types';
import { applyProfitRule, calcSummary } from './utils';
import { useMerchantContextStore } from '@/store/modules/merchantContext';

const router = useRouter();
const merchantContext = useMerchantContextStore();

const step = ref<InboundStep>('home');
const recognizeProgress = ref(0);
const products = ref<AiInboundProduct[]>([]);
const profitVisible = ref(false);
const editVisible = ref(false);
const editingProduct = ref<AiInboundProduct>();
const currentTaskId = ref<string | number>();
const currentStoreId = ref<string | number>();
const confirmResult = ref<InboundConfirmResult>();
const confirming = ref(false);
const warnings = ref<string[]>([]);
const overview = ref<AiRecognitionOverviewVO>({
  aiQuotaTotal: 0,
  aiQuotaRemain: 0,
  todayRecognizeCount: 0,
  waitConfirmCount: 0,
  successRate: 0,
  averageProcessSeconds: 0,
  averageProcessStatus: 'not_ready'
});
let timer: number | undefined;

const summary = computed(() => calcSummary(products.value));

const startRecognize = async (payload: AiRecognizeForm) => {
  step.value = 'recognizing';
  recognizeProgress.value = 18;
  warnings.value = [];
  products.value = [];
  currentTaskId.value = undefined;
  currentStoreId.value = payload.storeId;
  confirmResult.value = undefined;
  window.clearInterval(timer);
  timer = window.setInterval(() => {
    recognizeProgress.value = Math.min(92, recognizeProgress.value + 8);
  }, 360);
  try {
    const res = await recognize(payload);
    currentTaskId.value = res.data.taskId;
    currentStoreId.value = res.data.storeId || payload.storeId;
    warnings.value = res.data.warnings || [];
    products.value = (res.data.items || []).map(mapItemToProduct);
    recognizeProgress.value = 100;
    window.clearInterval(timer);
    timer = undefined;
    if (res.data.status === 'failed') {
      ElMessage.error(res.data.message || 'AI 识别失败');
      step.value = 'upload';
      return;
    }
    if (warnings.value.length > 0) {
      ElMessage.warning(warnings.value[0]);
    } else {
      ElMessage.success(res.data.message || 'AI 识别完成');
    }
    step.value = 'confirm';
  } catch (error: any) {
    window.clearInterval(timer);
    timer = undefined;
    recognizeProgress.value = 0;
    step.value = 'upload';
    ElMessage.error(error?.message || 'AI 识别失败，请稍后重试');
  }
};

const showResult = () => {
  if (!currentTaskId.value) {
    ElMessage.info('AI 正在识别，请稍候');
    return;
  }
  step.value = 'confirm';
};

const handleProfitRule = async (rule: ProfitRule) => {
  profitVisible.value = false;
  let mode: ManualApplyMode = 'all';
  const hasManualEdited = products.value.some((item) => item.manualEdited);
  if (hasManualEdited) {
    try {
      await ElMessageBox.confirm('已存在单独修改过的商品，本次批量规则如何应用？', '批量设置利润', {
        distinguishCancelAndClose: true,
        confirmButtonText: '覆盖全部',
        cancelButtonText: '只应用未修改商品',
        type: 'warning'
      });
      mode = 'all';
    } catch (action) {
      if (action === 'cancel') {
        mode = 'untouched';
      } else {
        return;
      }
    }
  }
  products.value = applyProfitRule(products.value, rule, mode);
  ElMessage.success(mode === 'all' ? '已应用到全部商品' : '已应用到未修改商品');
};

const openEdit = (product: AiInboundProduct) => {
  editingProduct.value = product;
  editVisible.value = true;
};

const saveProduct = (product: AiInboundProduct) => {
  products.value = products.value.map((item) => (item.id === product.id ? product : item));
  ElMessage.success('已保存单个商品修改');
};

const persistProducts = async (showMessage = true) => {
  if (!currentTaskId.value) {
    ElMessage.warning('请先完成 AI 识别');
    return false;
  }
  if (products.value.length === 0) {
    ElMessage.warning('暂无可保存的识别明细');
    return false;
  }
  const res = await batchUpdateItems({
    taskId: currentTaskId.value,
    items: products.value.map((item) => ({
      itemId: item.id,
      goodsName: item.name,
      styleNo: item.styleNo,
      colorName: item.color,
      sizeName: item.size,
      qty: item.quantity,
      costPrice: item.costPrice,
      salePrice: item.retailPrice,
      tagPrice: item.tagPrice,
      remark: item.sourceRemark
    }))
  });
  products.value = res.data.map(mapItemToProduct);
  if (showMessage) {
    ElMessage.success('人工校对结果已保存');
  }
  return true;
};

const saveAllProducts = () => persistProducts(true);

const removeProduct = (id: string) => {
  products.value = products.value.filter((item) => item.id !== id);
  ElMessage.info('已从本次确认列表移除，保存时不会提交该行');
};

const validateProducts = () => {
  if (!currentTaskId.value) {
    ElMessage.warning('请先完成 AI 识别');
    return false;
  }
  if (!currentStoreId.value) {
    ElMessage.warning('缺少门店信息，请重新上传识别');
    return false;
  }
  if (products.value.length === 0) {
    ElMessage.warning('暂无可确认入库的识别明细');
    return false;
  }
  const invalidName = products.value.find((item) => !item.name?.trim());
  if (invalidName) {
    ElMessage.warning('存在商品名称为空的明细，请补充后再确认入库');
    return false;
  }
  const invalidQty = products.value.find((item) => !Number.isFinite(item.quantity) || item.quantity <= 0);
  if (invalidQty) {
    ElMessage.warning('入库数量必须大于 0');
    return false;
  }
  const invalidPrice = products.value.find((item) => item.costPrice < 0 || item.retailPrice < 0 || item.tagPrice < 0);
  if (invalidPrice) {
    ElMessage.warning('成本价、零售价、吊牌价不能小于 0');
    return false;
  }
  return true;
};

const refreshTaskStoreId = async () => {
  if (!currentTaskId.value) {
    return undefined;
  }
  const res = await getTaskDetail(currentTaskId.value);
  currentStoreId.value = res.data.storeId || currentStoreId.value;
  return currentStoreId.value;
};

const confirmInbound = async () => {
  if (!validateProducts()) {
    return;
  }
  confirming.value = true;
  try {
    const saved = await persistProducts(false);
    const taskStoreId = await refreshTaskStoreId();
    if (!saved || !currentTaskId.value || !taskStoreId) {
      return;
    }
    const res = await confirmInboundApi(currentTaskId.value, {
      storeId: taskStoreId,
      selectedItemIds: products.value.map((item) => item.id),
      autoCreateGoods: true,
      autoCreateSku: true,
      overwritePrice: false,
      remark: 'AI识别确认入库'
    });
    confirmResult.value = {
      inboundId: res.data.inboundId,
      inboundNo: res.data.inboundNo,
      totalQty: Number(res.data.totalQty || 0),
      totalCostAmount: Number(res.data.totalCostAmount || 0),
      createdSpuCount: Number(res.data.createdSpuCount || 0),
      createdSkuCount: Number(res.data.createdSkuCount || 0),
      stockChangedCount: Number(res.data.stockChangedCount || 0)
    };
    ElMessage.success('确认入库成功，库存已更新');
    step.value = 'success';
  } catch (error: any) {
    ElMessage.error(error?.message || '确认入库失败，请稍后重试');
  } finally {
    confirming.value = false;
  }
};

const restart = () => {
  products.value = [];
  warnings.value = [];
  currentTaskId.value = undefined;
  currentStoreId.value = undefined;
  confirmResult.value = undefined;
  recognizeProgress.value = 0;
  step.value = 'home';
  loadOverview().catch(() => undefined);
};

const showInboundOrderTip = () => {
  if (confirmResult.value?.inboundNo) {
    ElMessage.info(`入库单 ${confirmResult.value.inboundNo} 已生成，入库单详情页后续接入。`);
  } else {
    ElMessage.info('入库单详情页后续接入。');
  }
};

const loadOverview = async () => {
  if (!merchantContext.context) {
    await merchantContext.loadContext();
  }
  const res = await getAiRecognitionOverview({
    storeId: merchantContext.currentStoreId,
    allStore: merchantContext.allStore
  });
  overview.value = res.data;
};

const mapItemToProduct = (item: AiRecognitionItemVO): AiInboundProduct => {
  const fieldConfidence = parseFieldConfidence(item.confidenceJson);
  return {
    id: String(item.itemId),
    name: item.goodsName || '',
    styleNo: item.styleNo || '',
    color: item.colorName || '',
    size: item.sizeName || '',
    quantity: Number(item.qty || 1),
    costPrice: Number(item.costPrice || 0),
    retailPrice: Number(item.salePrice || 0),
    tagPrice: Number(item.tagPrice || 0),
    confidence: Number(item.confidence || 0),
    fieldConfidence,
    sourceRemark: item.remark || '',
    manualEdited: item.manualEdited === 'Y'
  };
};

const parseFieldConfidence = (text?: string) => {
  if (!text) {
    return {};
  }
  try {
    const value = JSON.parse(text);
    return {
      name: value.goodsName,
      styleNo: value.styleNo,
      color: value.colorName,
      size: value.sizeName,
      quantity: value.qty,
      costPrice: value.costPrice,
      retailPrice: value.salePrice,
      tagPrice: value.tagPrice
    };
  } catch {
    return {};
  }
};

onBeforeUnmount(() => {
  window.clearInterval(timer);
});

watch(
  () => [merchantContext.currentStoreValue, merchantContext.context?.tenantId],
  () => {
    if (step.value === 'home' && merchantContext.context) {
      loadOverview().catch(() => undefined);
    }
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.ai-inbound-shell {
  display: grid;
  gap: 18px;
  min-height: 100%;
}
</style>
