<template>
  <div class="cashier-page">
    <section class="cashier-hero">
      <div>
        <p>西野序 · 衣令</p>
        <h1>收银台</h1>
        <span>扫码或搜索商品，确认收款后生成真实销售订单并扣减库存。</span>
      </div>
      <div class="hero-actions">
        <el-button size="large" @click="holdCurrent">挂单 / 取单</el-button>
        <el-button size="large" @click="router.push('/xiye/order')">销售订单</el-button>
      </div>
    </section>

    <section class="scan-card">
      <div class="scan-input">
        <el-input v-model="barcode" size="large" placeholder="输入商品条码，回车加入购物车" clearable @keyup.enter="handleScan">
          <template #prefix>
            <el-icon><FullScreen /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" size="large" @click="handleScan">加入购物车</el-button>
      </div>
      <div class="quick-products">
        <button v-for="product in quickProducts" :key="product.id" type="button" @click="addProduct(product)">
          {{ product.goodsName }} · {{ product.color }}{{ product.size }}
        </button>
        <el-button text type="primary" @click="openSearch">搜索更多商品</el-button>
      </div>
    </section>

    <section class="cashier-grid">
      <div class="cart-card">
        <div class="section-head">
          <div>
            <h2>购物车</h2>
            <span>{{ cart.length ? `已加入 ${summary.totalQty} 件商品` : '等待扫码或搜索商品' }}</span>
          </div>
          <el-button :disabled="!cart.length" @click="clearCart">清空</el-button>
        </div>

        <el-empty v-if="!cart.length" description="购物车为空，先扫码加入商品" />

        <div v-else class="cart-list">
          <article v-for="item in cart" :key="item.id" class="cart-item">
            <span class="product-thumb" :class="item.imageClass"></span>
            <div class="item-main">
              <strong>{{ item.goodsName }}</strong>
              <span>{{ item.styleNo }} · {{ item.barcode }}</span>
              <span>{{ item.color }} / {{ item.size }} · 库存 {{ item.stock }}</span>
            </div>
            <div class="item-controls">
              <el-input-number v-model="item.quantity" :min="1" :max="item.stock" controls-position="right" @change="checkQuantity(item)" />
              <el-select v-model="item.discountRate" placeholder="折扣">
                <el-option label="无折扣" :value="1" />
                <el-option label="95 折" :value="0.95" />
                <el-option label="9 折" :value="0.9" />
                <el-option label="85 折" :value="0.85" />
              </el-select>
            </div>
            <div class="item-price">
              <span>{{ formatMoney(item.price) }}</span>
              <strong>{{ formatMoney(lineSubtotal(item)) }}</strong>
              <el-button text type="danger" @click="removeItem(item.id)">删除</el-button>
            </div>
          </article>
        </div>
      </div>

      <aside class="settle-card">
        <h2>结算</h2>
        <div class="summary-list">
          <span>商品原价</span>
          <strong>{{ formatMoney(summary.originalAmount) }}</strong>
          <span>单品优惠</span>
          <strong>-{{ formatMoney(summary.itemDiscountAmount) }}</strong>
          <span>整单优惠</span>
          <el-input-number v-model="orderDiscountAmount" :min="0" :precision="2" :step="5" controls-position="right" />
          <span>抹零</span>
          <el-input-number v-model="roundingAmount" :min="0" :precision="2" :step="1" controls-position="right" />
        </div>
        <div class="pay-box">
          <span>应收金额</span>
          <strong>{{ formatMoney(summary.receivableAmount) }}</strong>
        </div>
        <div class="summary-list compact">
          <span>实收金额</span>
          <el-input-number v-model="paidAmount" :min="0" :precision="2" :step="10" controls-position="right" />
          <span>找零金额</span>
          <strong>{{ formatMoney(summary.changeAmount) }}</strong>
          <span>收款方式</span>
          <el-select v-model="paymentMethod">
            <el-option v-for="method in paymentMethods" :key="method" :label="method" :value="method" />
          </el-select>
        </div>
        <div class="settle-actions">
          <el-button size="large" :disabled="!cart.length" @click="holdCurrent">挂单</el-button>
          <el-button type="primary" size="large" :disabled="!cart.length || submitting" :loading="submitting" @click="openCheckout">完成收银</el-button>
        </div>
        <el-alert title="本系统只记录收款方式，不接真实支付。确认后会生成销售订单并扣减当前门店库存。" type="info" :closable="false" />
      </aside>
    </section>

    <ProductSearchDrawer v-model="searchVisible" :products="saleProducts" :loading="productLoading" @search="loadProducts" @select="addProduct" />
    <CheckoutDialog v-model="checkoutVisible" :summary="summary" :loading="submitting" @confirm="confirmCheckout" />
  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import ProductSearchDrawer from './components/ProductSearchDrawer.vue';
import CheckoutDialog from './components/CheckoutDialog.vue';
import { checkoutSaleOrder, getSkuByBarcode, searchSaleSku } from '@/api/xiye/order';
import { useMerchantContextStore } from '@/store/modules/merchantContext';
import type { CartItem, PaymentMethod, SaleProduct } from './types';
import { calcTotals, canAddToCart, formatMoney, lineSubtotal, paymentMethodCodeMap, paymentMethods, toSaleProduct } from './utils';

const router = useRouter();
const merchantContext = useMerchantContextStore();

const barcode = ref('');
const searchVisible = ref(false);
const checkoutVisible = ref(false);
const cart = ref<CartItem[]>([]);
const saleProducts = ref<SaleProduct[]>([]);
const orderDiscountAmount = ref(0);
const roundingAmount = ref(0);
const paidAmount = ref(0);
const paymentMethod = ref<PaymentMethod>('微信');
const productLoading = ref(false);
const submitting = ref(false);

const currentStoreId = computed(() => merchantContext.currentStoreId || merchantContext.context?.currentStoreId);
const quickProducts = computed(() => saleProducts.value.slice(0, 5));
const summary = computed(() => calcTotals(cart.value, orderDiscountAmount.value, roundingAmount.value, paidAmount.value));

watch(
  () => summary.value.receivableAmount,
  (value) => {
    paidAmount.value = value;
  }
);

onMounted(async () => {
  if (!merchantContext.context) {
    await merchantContext.loadContext();
  }
  await loadProducts();
});

watch(
  () => merchantContext.currentStoreId,
  async () => {
    cart.value = [];
    await loadProducts();
  }
);

const requireStoreId = () => {
  if (!currentStoreId.value) {
    throw new Error('请先选择门店');
  }
  return currentStoreId.value;
};

const loadProducts = async (keyword = '') => {
  if (!currentStoreId.value) {
    return;
  }
  productLoading.value = true;
  try {
    const res = await searchSaleSku({ storeId: requireStoreId(), keyword });
    saleProducts.value = (res.data || []).map((item, index) => toSaleProduct(item, index));
  } finally {
    productLoading.value = false;
  }
};

const addProduct = (product: SaleProduct) => {
  if (!canAddToCart(cart.value, product)) {
    ElMessage.warning('库存不足，无法继续加入该商品');
    return;
  }
  const existed = cart.value.find((item) => item.id === product.id);
  if (existed) {
    existed.quantity += 1;
  } else {
    cart.value.push({ ...product, quantity: 1, discountRate: 1 });
  }
  ElMessage.success(`${product.goodsName} 已加入购物车`);
};

const handleScan = async () => {
  if (!barcode.value.trim()) {
    ElMessage.warning('请输入条码');
    return;
  }
  try {
    const res = await getSkuByBarcode({ storeId: requireStoreId(), barcode: barcode.value.trim() });
    addProduct(toSaleProduct(res.data!, 0));
    barcode.value = '';
  } catch {
    // request 拦截器已经提示后端错误，这里不重复刷屏。
  }
};

const checkQuantity = (item: CartItem) => {
  if (item.quantity >= item.stock) ElMessage.warning('已达到当前可售库存上限');
};

const removeItem = (id: string) => {
  cart.value = cart.value.filter((item) => item.id !== id);
};

const clearCart = async () => {
  await ElMessageBox.confirm('确定清空当前购物车吗？', '清空购物车', { type: 'warning' });
  cart.value = [];
  orderDiscountAmount.value = 0;
  roundingAmount.value = 0;
};

const holdCurrent = () => {
  ElMessage.info('挂单 / 取单真实接口暂未接入，当前先走销售结账闭环');
};

const openCheckout = () => {
  if (!cart.value.length) {
    ElMessage.warning('购物车为空，不能结算');
    return;
  }
  checkoutVisible.value = true;
};

const openSearch = async () => {
  searchVisible.value = true;
  await loadProducts();
};

const confirmCheckout = async (payload: { paymentMethod: PaymentMethod; paidAmount: number; remark: string }) => {
  if (payload.paidAmount < summary.value.receivableAmount) {
    ElMessage.warning('实收金额不能小于应收金额');
    return;
  }
  submitting.value = true;
  try {
    const res = await checkoutSaleOrder({
      storeId: requireStoreId(),
      clientRequestNo: `WEB-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      items: cart.value.map((item) => ({
        skuId: item.skuId || item.id,
        qty: item.quantity,
        unitDiscountAmount: Math.max(0, Math.round((item.price - item.price * item.discountRate) * 100) / 100)
      })),
      orderDiscountAmount: orderDiscountAmount.value,
      roundAmount: roundingAmount.value,
      payments: [
        {
          paymentMethod: paymentMethodCodeMap[payload.paymentMethod],
          paymentAmount: payload.paidAmount,
          remark: payload.remark
        }
      ],
      remark: payload.remark
    });
    ElMessage.success(`${res.data?.orderNo || '销售订单'} 已生成，库存已扣减`);
    checkoutVisible.value = false;
    cart.value = [];
    orderDiscountAmount.value = 0;
    roundingAmount.value = 0;
    await loadProducts();
    router.push(`/xiye/cashier/success/${res.data?.saleId}`);
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped lang="scss">
.cashier-page {
  min-height: calc(100vh - 84px);
  padding: 24px;
  background: #f6f8fb;
}

.cashier-hero,
.scan-card,
.cart-card,
.settle-card {
  background: rgb(255 255 255 / 96%);
  border: 1px solid #edf0f5;
  border-radius: 28px;
  box-shadow: 0 18px 45px rgb(16 24 40 / 7%);
}

.cashier-hero {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 28px;
  margin-bottom: 18px;

  p,
  span {
    margin: 0;
    color: #667085;
  }

  h1 {
    margin: 8px 0;
    font-size: 30px;
    color: #101828;
  }
}

.hero-actions,
.scan-input,
.settle-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.scan-card {
  padding: 22px;
  margin-bottom: 18px;
}

.scan-input {
  :deep(.el-input) {
    flex: 1;
  }
}

.quick-products {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;

  button {
    padding: 9px 12px;
    font-size: 13px;
    color: #475467;
    cursor: pointer;
    background: #f8fafc;
    border: 1px solid #edf2f7;
    border-radius: 999px;
  }
}

.cashier-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 18px;
}

.cart-card,
.settle-card {
  padding: 22px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;

  h2 {
    margin: 0 0 6px;
    color: #101828;
  }

  span {
    color: #667085;
  }
}

.cart-list {
  display: grid;
  gap: 12px;
}

.cart-item {
  display: grid;
  grid-template-columns: 62px 1fr 260px 118px;
  gap: 14px;
  align-items: center;
  padding: 14px;
  border: 1px solid #edf0f5;
  border-radius: 22px;
}

.product-thumb {
  width: 62px;
  height: 62px;
  border-radius: 20px;
  background: linear-gradient(135deg, #eaf3ff, #f7fbff);

  &.cyan {
    background: linear-gradient(135deg, #dff7fb, #f8ffff);
  }

  &.green {
    background: linear-gradient(135deg, #e2f7ee, #fbfffd);
  }

  &.rose {
    background: linear-gradient(135deg, #ffe9ef, #fff9fb);
  }

  &.amber {
    background: linear-gradient(135deg, #fff1d8, #fffaf0);
  }
}

.item-main,
.item-controls,
.item-price {
  display: grid;
  gap: 8px;
}

.item-main span {
  font-size: 12px;
  color: #7d8797;
}

.item-price {
  justify-items: end;

  span {
    color: #667085;
  }

  strong {
    color: #111827;
  }
}

.settle-card {
  position: sticky;
  top: 84px;
  align-self: start;

  h2 {
    margin: 0 0 18px;
    color: #101828;
  }
}

.summary-list {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 14px;
  align-items: center;
  color: #667085;

  strong {
    color: #111827;
  }

  &.compact {
    margin-top: 18px;
  }
}

.pay-box {
  display: grid;
  gap: 6px;
  padding: 22px;
  margin: 20px 0 10px;
  background: linear-gradient(135deg, #f8fbff, #fff);
  border: 1px solid #edf2f7;
  border-radius: 24px;

  span {
    color: #667085;
  }

  strong {
    font-size: 34px;
    color: #101828;
  }
}

.settle-actions {
  margin: 20px 0;

  .el-button {
    flex: 1;
  }
}

@media (max-width: 1180px) {
  .cashier-grid {
    grid-template-columns: 1fr;
  }

  .settle-card {
    position: static;
  }
}

@media (max-width: 760px) {
  .cashier-page {
    padding: 14px;
  }

  .cashier-hero {
    flex-direction: column;
    padding: 22px;
  }

  .hero-actions,
  .scan-input,
  .settle-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .cart-item {
    grid-template-columns: 54px 1fr;
  }

  .product-thumb {
    width: 54px;
    height: 54px;
  }

  .item-controls,
  .item-price {
    grid-column: 1 / -1;
    justify-items: stretch;
  }
}
</style>
