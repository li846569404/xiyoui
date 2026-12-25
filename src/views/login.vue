<template>
  <LoginLayout
    :background-image="platformBg"
    :brand-title="t('login.platformBrandTitle')"
    brand-subtitle="PLATFORM CONSOLE"
    :form-title="t('login.adminTitle')"
    :form-subtitle="t('login.adminSubtitle')"
    primary-color="#11284D"
    primary-hover-color="#1B3965"
    primary-active-color="#0B1C38"
  >
    <template #top-right>
      <el-dropdown trigger="click" @command="handleLanguageChange">
        <button type="button" class="platform-lang-trigger">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9.5" />
            <path d="M2.5 12h19" />
            <path d="M12 2.5a14.5 14.5 0 0 1 0 19" />
            <path d="M12 2.5a14.5 14.5 0 0 0 0 19" />
          </svg>
          <span>{{ currentLanguageLabel }}</span>
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item :disabled="appStore.language === 'zh_CN'" command="zh_CN">简体中文</el-dropdown-item>
            <el-dropdown-item :disabled="appStore.language === 'en_US'" command="en_US">English</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>

    <el-form
      ref="loginRef"
      :model="loginForm"
      :rules="loginRules"
      label-position="top"
      hide-required-asterisk
      @submit.prevent="handleLogin"
    >
      <el-form-item :label="t('login.accountLabel')" prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          autocomplete="username"
          :placeholder="t('login.accountPlaceholder')"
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

      <el-form-item :label="t('login.passwordLabel')" prop="password">
        <el-input
          v-model="loginForm.password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          :placeholder="t('login.passwordPlaceholder')"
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

      <el-form-item v-if="captchaEnabled" :label="t('login.codeLabel')" prop="code" class="platform-captcha-item">
        <div class="platform-captcha-row">
          <el-input
            v-model="loginForm.code"
            autocomplete="off"
            :placeholder="t('login.codePlaceholder')"
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <span class="login-field-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3 4 7v5c0 5 3.5 8.5 8 9.5 4.5-1 8-4.5 8-9.5V7l-8-4Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
            </template>
          </el-input>
          <button type="button" class="platform-captcha-box" :title="t('login.codeLabel')" @click="getCode">
            <img v-if="codeUrl" :src="codeUrl" alt="captcha" class="platform-captcha-img" />
          </button>
        </div>
      </el-form-item>

      <div class="login-meta-row">
        <el-checkbox v-model="loginForm.rememberMe">{{ t('login.rememberAccount') }}</el-checkbox>
        <div class="platform-meta-links">
          <router-link class="platform-merchant-link" to="/merchant-login">
            <span>{{ t('login.merchantLogin') }}</span>
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </router-link>
          <router-link v-if="register" class="platform-merchant-link" to="/register">
            {{ t('login.switchRegisterPage') }}
          </router-link>
        </div>
      </div>

      <el-form-item class="login-submit-item">
        <el-button
          :loading="loading"
          :disabled="loading"
          type="primary"
          class="login-submit-btn"
          @click.prevent="handleLogin"
        >
          {{ loading ? t('login.submitting') : t('login.submit') }}
        </el-button>
      </el-form-item>
    </el-form>
  </LoginLayout>
</template>

<script setup lang="ts">
import { to } from 'await-to-js';
import { useI18n } from 'vue-i18n';
import { getCodeImg } from '@/api/login';
import type { LoginData } from '@/api/types';
import platformBg from '@/assets/images/login/platform-bg.webp';
import LoginLayout from '@/components/LoginLayout/index.vue';
import { useAppStore } from '@/store/modules/app';
import { useUserStore } from '@/store/modules/user';

const appStore = useAppStore();
const userStore = useUserStore();
const router = useRouter();
const { t, locale } = useI18n();

const currentLanguageLabel = computed(() => (appStore.language === 'en_US' ? 'English' : '简体中文'));

const languageSuccessMessage: Record<string, string> = {
  zh_CN: '切换语言成功！',
  en_US: 'Switch Language Successful!'
};

const handleLanguageChange = (lang: string) => {
  locale.value = lang;
  appStore.changeLanguage(lang);
  ElMessage.success(languageSuccessMessage[lang] || '切换语言成功！');
};

const loginForm = ref<LoginData>({
  username: '',
  password: '',
  rememberMe: false,
  code: '',
  uuid: ''
} as LoginData);

const loginRules = computed<ElFormRules>(() => ({
  username: [
    {
      required: true,
      trigger: 'blur',
      message: t('login.rule.username.required')
    }
  ],
  password: [
    {
      required: true,
      trigger: 'blur',
      message: t('login.rule.password.required')
    }
  ],
  code: [
    {
      required: true,
      trigger: 'change',
      message: t('login.rule.code.required')
    }
  ]
}));

const codeUrl = ref('');
const loading = ref(false);
const showPassword = ref(false);
const captchaEnabled = ref(false);
const register = ref(false);
const redirect = ref('/');
const loginRef = ref<ElFormInstance>();

watch(
  () => router.currentRoute.value,
  (newRoute) => {
    const target = newRoute.query?.redirect;
    redirect.value = typeof target === 'string' && target ? decodeURIComponent(target) : '/';
  },
  { immediate: true }
);

const handleLogin = () => {
  if (loading.value) {
    return;
  }
  loginRef.value?.validate(async (valid: boolean) => {
    if (!valid) {
      return;
    }
    loading.value = true;
    localStorage.removeItem('password');
    if (loginForm.value.rememberMe) {
      localStorage.setItem('username', String(loginForm.value.username || '').trim());
      localStorage.setItem('rememberMe', 'true');
    } else {
      localStorage.removeItem('username');
      localStorage.removeItem('rememberMe');
    }
    const [err] = await to(userStore.login(loginForm.value));
    if (!err) {
      const redirectUrl = redirect.value || '/';
      await router.push(redirectUrl);
      loading.value = false;
    } else {
      loading.value = false;
      if (captchaEnabled.value) {
        await getCode();
      }
    }
  });
};

const getCode = async () => {
  const [err, res] = await to(getCodeImg());
  if (err || !res?.data) {
    captchaEnabled.value = false;
    return;
  }
  const { data } = res;
  captchaEnabled.value = data.captchaEnabled === undefined ? true : data.captchaEnabled;
  if (captchaEnabled.value) {
    loginForm.value.code = '';
    codeUrl.value = 'data:image/gif;base64,' + data.img;
    loginForm.value.uuid = data.uuid;
  }
};

const getLoginData = () => {
  const username = localStorage.getItem('username');
  const rememberMe = localStorage.getItem('rememberMe') === 'true';
  localStorage.removeItem('password');
  loginForm.value.username = rememberMe && username ? username : '';
  loginForm.value.password = '';
  loginForm.value.rememberMe = rememberMe && Boolean(username);
};

onMounted(() => {
  getCode();
  getLoginData();
});
</script>

<style lang="scss" scoped>
.platform-lang-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 4px;
  border: none;
  background: transparent;
  color: #4b5563;
  font-size: 14px;
  font-weight: 400;
  line-height: 1;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: #11284d;
  }
}

.platform-meta-links {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.platform-merchant-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #11284d;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.4;
  transition: color 0.2s ease;

  &:hover {
    color: #1b3965;
  }
}

.platform-captcha-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 124px;
  gap: 12px;
  width: 100%;
}

.platform-captcha-box {
  height: 52px;
  padding: 0;
  border: 1px solid #d6d6d6;
  border-radius: 8px;
  background-color: #ffffff;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.2s ease;

  &:hover {
    border-color: #11284d;
  }
}

.platform-captcha-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
