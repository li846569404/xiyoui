<template>
  <div class="merchant-login">
    <div class="merchant-login__shell">
      <section class="merchant-login__brand">
        <span class="merchant-login__badge">西野序 · 衣令</span>
        <h1>商户经营工作台</h1>
        <p>
          适用于门店老板、店长、收银员和仓管登录。当前版本已关闭登录验证码，先保证商户端登录和日常操作顺滑。
        </p>
        <div class="merchant-login__highlights">
          <span>AI 入库</span>
          <span>商品库存</span>
          <span>标签打印</span>
          <span>扫码收银</span>
        </div>
      </section>

      <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="merchant-login__form">
        <div class="merchant-login__header">
          <div>
            <p class="merchant-login__eyebrow">Merchant Sign In</p>
            <h2>登录商户端</h2>
            <p class="merchant-login__subtitle">使用老板或店员账号进入西野序门店经营系统。</p>
          </div>
          <router-link class="merchant-login__switch" to="/login">平台管理员登录</router-link>
        </div>

        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            size="large"
            auto-complete="off"
            placeholder="请输入登录账号"
          >
            <template #prefix><svg-icon icon-class="user" class="merchant-login__icon" /></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            size="large"
            auto-complete="off"
            placeholder="请输入登录密码"
            @keyup.enter="handleLogin"
          >
            <template #prefix><svg-icon icon-class="password" class="merchant-login__icon" /></template>
          </el-input>
        </el-form-item>

        <div class="merchant-login__meta">
          <el-checkbox v-model="loginForm.rememberMe">记住账号</el-checkbox>
          <span class="merchant-login__hint">当前已关闭验证码</span>
        </div>

        <el-button :loading="loading" size="large" type="primary" class="merchant-login__submit" @click.prevent="handleLogin">
          <span v-if="!loading">进入商户端</span>
          <span v-else>登录中...</span>
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { to } from 'await-to-js';
import type { LoginData } from '@/api/types';
import { useUserStore } from '@/store/modules/user';

const userStore = useUserStore();
const router = useRouter();

const loginForm = ref<LoginData>({
  username: '',
  password: '',
  rememberMe: true
} as LoginData);

const loginRules: ElFormRules = {
  username: [{ required: true, trigger: 'blur', message: '请输入登录账号' }],
  password: [{ required: true, trigger: 'blur', message: '请输入登录密码' }]
};

const loading = ref(false);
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
  const username = localStorage.getItem('merchant_username');
  const rememberMe = localStorage.getItem('merchant_remember_me');
  if (username) {
    loginForm.value.username = username;
  }
  loginForm.value.rememberMe = rememberMe !== 'false';
};

const persistRemembered = () => {
  if (loginForm.value.rememberMe) {
    localStorage.setItem('merchant_username', String(loginForm.value.username || ''));
    localStorage.setItem('merchant_remember_me', 'true');
  } else {
    localStorage.removeItem('merchant_username');
    localStorage.removeItem('merchant_remember_me');
  }
};

const handleLogin = () => {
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

<style lang="scss" scoped>
.merchant-login {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.14), transparent 28%),
    radial-gradient(circle at right center, rgba(14, 165, 233, 0.12), transparent 24%),
    linear-gradient(180deg, #f6f9ff 0%, #eef4ff 100%);
}

.merchant-login__shell {
  width: min(1120px, 100%);
  display: grid;
  grid-template-columns: minmax(320px, 1.05fr) minmax(360px, 420px);
  gap: 24px;
  align-items: stretch;
}

.merchant-login__brand,
.merchant-login__form {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.12);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.08);
  border-radius: 32px;
  backdrop-filter: blur(20px);
}

.merchant-login__brand {
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 20px;

  h1 {
    margin: 0;
    font-size: 42px;
    line-height: 1.12;
    color: #0f172a;
  }

  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.8;
    color: #64748b;
  }
}

.merchant-login__badge {
  width: fit-content;
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
  font-size: 13px;
  font-weight: 600;
}

.merchant-login__highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  span {
    padding: 10px 14px;
    border-radius: 16px;
    background: #f8fafc;
    color: #334155;
    font-size: 14px;
  }
}

.merchant-login__form {
  padding: 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.merchant-login__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 28px;

  h2 {
    margin: 6px 0 0;
    font-size: 32px;
    color: #0f172a;
  }
}

.merchant-login__eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #94a3b8;
}

.merchant-login__subtitle {
  margin: 8px 0 0;
  color: #64748b;
  line-height: 1.6;
}

.merchant-login__switch {
  align-self: flex-start;
  color: #2563eb;
  font-size: 14px;
}

.merchant-login__icon {
  color: #94a3b8;
}

.merchant-login__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 4px 0 24px;
}

.merchant-login__hint {
  color: #94a3b8;
  font-size: 13px;
}

.merchant-login__submit {
  width: 100%;
  height: 52px;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
}

.merchant-login__form :deep(.el-input__wrapper) {
  min-height: 52px;
  border-radius: 16px;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.18) inset;
}

.merchant-login__form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.28) inset, 0 0 0 4px rgba(59, 130, 246, 0.08);
}

@media (max-width: 980px) {
  .merchant-login__shell {
    grid-template-columns: 1fr;
  }

  .merchant-login__brand {
    padding: 32px 28px;

    h1 {
      font-size: 34px;
    }
  }
}

@media (max-width: 640px) {
  .merchant-login {
    padding: 20px 14px;
  }

  .merchant-login__brand,
  .merchant-login__form {
    border-radius: 24px;
  }

  .merchant-login__brand,
  .merchant-login__form {
    padding: 24px 20px;
  }

  .merchant-login__header {
    flex-direction: column;
    margin-bottom: 20px;
  }

  .merchant-login__meta {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
