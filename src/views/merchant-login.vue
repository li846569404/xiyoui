<template>
  <LoginLayout
    :background-image="merchantBg"
    brand-title="门店工作台"
    brand-subtitle="MERCHANT WORKSPACE"
    form-title="商户登录"
    form-subtitle="使用店主或店员账号登录"
    primary-color="#251C18"
    primary-hover-color="#392B24"
    primary-active-color="#1A1310"
  >
    <el-form
      ref="loginRef"
      :model="loginForm"
      :rules="loginRules"
      label-position="top"
      hide-required-asterisk
      @submit.prevent="handleLogin"
    >
      <el-form-item label="账号" prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          autocomplete="username"
          placeholder="请输入账号"
          @keyup.enter="handleLogin"
        >
          <template #prefix>
            <span class="login-field-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
            </span>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="密码" prop="password">
        <el-input
          v-model="loginForm.password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          placeholder="请输入密码"
          @keyup.enter="handleLogin"
        >
          <template #prefix>
            <span class="login-field-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </span>
          </template>
          <template #suffix>
            <button
              type="button"
              class="login-password-toggle"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <svg
                v-if="showPassword"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 3l18 18" />
                <path d="M10.58 10.58a3 3 0 0 0 4.24 4.24" />
                <path d="M9.88 5.09A10.94 10.94 0 0 1 12 4.88c6.2 0 10 7.12 10 7.12a18.5 18.5 0 0 1-3.17 4.27" />
                <path d="M6.61 6.61A18.5 18.5 0 0 0 2 12s3.8 7.12 10 7.12c1.61 0 3.1-.35 4.44-.95" />
              </svg>
            </button>
          </template>
        </el-input>
      </el-form-item>

      <div class="login-meta-row">
        <el-checkbox v-model="loginForm.rememberMe">记住账号</el-checkbox>
      </div>

      <el-form-item class="login-submit-item">
        <el-button
          :loading="loading"
          :disabled="loading"
          type="primary"
          class="login-submit-btn"
          @click.prevent="handleLogin"
        >
          {{ loading ? '登录中...' : '登录' }}
        </el-button>
      </el-form-item>
    </el-form>
  </LoginLayout>
</template>

<script setup lang="ts">
import { to } from 'await-to-js';
import type { LoginData } from '@/api/types';
import merchantBg from '@/assets/images/login/merchant-bg.webp';
import LoginLayout from '@/components/LoginLayout/index.vue';
import { useUserStore } from '@/store/modules/user';

const userStore = useUserStore();
const router = useRouter();

const loginForm = ref<LoginData>({
  username: '',
  password: '',
  rememberMe: false
} as LoginData);

const loginRules: ElFormRules = {
  username: [{ required: true, trigger: 'blur', message: '请输入账号' }],
  password: [{ required: true, trigger: 'blur', message: '请输入密码' }]
};

const loading = ref(false);
const showPassword = ref(false);
const redirect = ref('/xiye/dashboard');
const loginRef = ref<ElFormInstance>();

watch(
  () => router.currentRoute.value,
  (route) => {
    const target = route.query?.redirect;
    redirect.value = typeof target === 'string' && target ? decodeURIComponent(target) : '/xiye/dashboard';
  },
  { immediate: true }
);

const restoreRemembered = () => {
  localStorage.removeItem('merchant_password');
  const username = localStorage.getItem('merchant_username');
  const rememberMe = localStorage.getItem('merchant_remember_me') === 'true';
  if (rememberMe && username) {
    loginForm.value.username = username;
    loginForm.value.rememberMe = true;
  } else {
    loginForm.value.username = '';
    loginForm.value.rememberMe = false;
  }
  loginForm.value.password = '';
};

const persistRemembered = () => {
  localStorage.removeItem('merchant_password');
  if (loginForm.value.rememberMe) {
    localStorage.setItem('merchant_username', String(loginForm.value.username || '').trim());
    localStorage.setItem('merchant_remember_me', 'true');
  } else {
    localStorage.removeItem('merchant_username');
    localStorage.removeItem('merchant_remember_me');
  }
};

const handleLogin = () => {
  if (loading.value) {
    return;
  }
  loginRef.value?.validate(async (valid) => {
    if (!valid) {
      return;
    }
    loading.value = true;
    persistRemembered();
    const [err] = await to(userStore.login(loginForm.value));
    loading.value = false;
    if (err) {
      return;
    }
    await router.push(redirect.value || '/xiye/dashboard');
  });
};

onMounted(() => {
  restoreRemembered();
});
</script>
