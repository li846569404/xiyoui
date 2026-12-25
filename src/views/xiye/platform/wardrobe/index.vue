<template>
  <div class="platform-page wardrobe-page">
    <PlatformPageHeader title="客户衣橱" description="仅展示客户已保存的单品。待核查标记仅后台可见。">
      <template #actions>
        <el-button icon="Refresh" :loading="loading" @click="refresh">刷新</el-button>
      </template>
    </PlatformPageHeader>

    <form class="filter-card" aria-label="筛选客户衣橱" @submit.prevent="search">
      <el-input
        v-model.trim="query.customer"
        clearable
        maxlength="64"
        placeholder="客户昵称、账号或 ID"
        @input="query.userId = undefined"
        @clear="search"
      />
      <el-input
        v-model.trim="query.keyword"
        clearable
        maxlength="64"
        placeholder="单品名、颜色、品牌或 ID"
        @clear="search"
      />
      <el-select v-model="query.category" clearable placeholder="全部类目" @change="search">
        <el-option v-for="name in categories" :key="name" :label="name" :value="name" />
      </el-select>
      <el-select v-model="query.aiImport" clearable placeholder="导入方式" @change="search">
        <el-option label="AI 识别" :value="true" />
        <el-option label="手动添加" :value="false" />
      </el-select>
      <el-select v-model="query.flagged" clearable placeholder="核查标记" @change="search">
        <el-option label="待核查" :value="true" />
        <el-option label="未标记" :value="false" />
      </el-select>
      <div>
        <el-button type="primary" native-type="submit" icon="Search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </div>
    </form>

    <section v-loading="loading" class="results" aria-label="衣橱单品">
      <div v-if="failed" class="error-state" role="alert">
        <span>单品加载失败</span>
        <el-button size="small" @click="getList">重试</el-button>
      </div>
      <template v-else-if="items.length">
        <div class="summary">
          <strong>共 {{ total }} 件单品</strong>
          <span>按入橱时间从新到旧</span>
        </div>
        <div class="gallery">
          <article v-for="item in items" :key="item.itemId">
            <button class="preview" type="button" :aria-label="'查看 ' + item.itemName" @click="openItem(item)">
              <el-image v-if="item.imageUrl" :src="item.imageUrl" fit="contain" :alt="item.itemName">
                <template #error>图片加载失败</template>
              </el-image>
              <span v-else>暂无图片</span>
              <el-tag v-if="item.flagged" type="warning" size="small">待核查</el-tag>
            </button>
            <div class="info">
              <button class="name" :title="item.itemName" @click="openItem(item)">{{ item.itemName }}</button>
              <div class="meta">
                {{ [item.subCategory || item.category, item.color, source(item)].filter(Boolean).join(' · ') }}
              </div>
              <div class="row">
                <button class="customer" :title="'查看该客户衣橱 · ID ' + item.userId" @click="showCustomer(item)">
                  {{ item.nickName || item.userId }}
                </button>
                <el-button link type="primary" @click="openItem(item)">详情</el-button>
              </div>
            </div>
          </article>
        </div>
        <pagination
          v-if="total > query.pageSize"
          v-model:page="query.pageNum"
          v-model:limit="query.pageSize"
          :total="total"
          :pager-count="5"
          layout="prev, pager, next"
          @pagination="getList"
        />
      </template>
      <PlatformEmptyState
        v-else-if="!loading"
        title="暂无匹配单品"
        description="请调整筛选条件，或确认客户已将衣服保存到衣橱。"
      />
    </section>

    <el-drawer v-model="visible" title="单品详情" size="min(500px, 100vw)" append-to-body destroy-on-close>
      <div v-loading="detailLoading" class="detail">
        <template v-if="detail">
          <el-image
            v-if="detail.imageUrl"
            class="large-image"
            :src="detail.imageUrl"
            :preview-src-list="[detail.imageUrl]"
            preview-teleported
            fit="contain"
            :alt="detail.itemName"
          >
            <template #error>图片加载失败，请重新打开详情</template>
          </el-image>
          <div v-else class="large-image">暂无图片</div>
          <div class="row">
            <h2>{{ detail.itemName }}</h2>
            <el-tag v-if="detail.flagged" type="warning">待核查</el-tag>
          </div>
          <div class="row">
            <span>{{ detail.nickName || '客户' }} · {{ detail.userId }}</span>
            <el-button link type="primary" @click="showCustomer(detail)">查看该客户衣橱</el-button>
          </div>
          <dl>
            <template v-for="[label, value] in fields" :key="label">
              <dt>{{ label }}</dt>
              <dd>{{ value }}</dd>
            </template>
          </dl>
        </template>
        <el-button v-else-if="!detailLoading && selected" @click="openItem(selected)">重新加载详情</el-button>
      </div>
      <template #footer>
        <el-button @click="visible = false">关闭</el-button>
        <el-button
          v-if="detail"
          v-hasPermi="['xiye:platformWardrobe:flag']"
          type="primary"
          :loading="saving"
          @click="toggleFlag(detail)"
        >
          {{ detail.flagged ? '取消标记' : '标记待核查' }}
        </el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup name="PlatformWardrobe" lang="ts">
import type { PlatformWardrobeQuery, PlatformWardrobeVO } from '@/api/xiye/platform/wardrobe/types';
import {
  flagPlatformWardrobe,
  getPlatformWardrobe,
  listPlatformWardrobe,
  listPlatformWardrobeCategories
} from '@/api/xiye/platform/wardrobe';
import { useLoading } from '@/hooks/async/useLoading';
import modal from '@/plugins/modal';
import PlatformEmptyState from '../components/PlatformEmptyState.vue';
import PlatformPageHeader from '../components/PlatformPageHeader.vue';

const initialQuery = (): PlatformWardrobeQuery => ({ pageNum: 1, pageSize: 20 });
const query = ref(initialQuery());
const categories = ref<string[]>([]);
const items = ref<PlatformWardrobeVO[]>([]);
const total = ref(0);
const { loading, setLoading } = useLoading(true);
const failed = ref(false);
const visible = ref(false);
const selected = ref<PlatformWardrobeVO>();
const detail = ref<PlatformWardrobeVO>();
const detailLoading = ref(false);
const saving = ref(false);
let listRequest = 0;
let detailRequest = 0;

const source = (item: PlatformWardrobeVO) => (item.aiImport ? 'AI 识别' : '手动添加');
const imageTypes: Record<string, string> = {
  manual: '手动上传',
  cutout: '原图抠图',
  reference_edit: '参考图生成',
  retake_cutout: '补拍抠图'
};
const fields = computed(() => {
  const item = detail.value;
  if (!item) return [];
  return [
    ['单品 ID', item.itemId],
    ['入橱时间', item.createTime?.replace('T', ' ').slice(0, 19)],
    ['导入方式', source(item)],
    ['单品图', [imageTypes[item.imageSourceType || ''], item.aiCompleted && '含 AI 补全'].filter(Boolean).join(' · ')],
    ['类目', [item.category, item.subCategory].filter(Boolean).join(' / ')],
    ['颜色', item.color],
    ['品牌', item.brand],
    ['尺码', item.sizeName],
    ['季节', item.season],
    ['场合', item.occasion],
    ['风格', item.style],
    ['材质', item.material],
    ['版型', item.fitType],
    ['标签', item.tags]
  ].filter(([, value]) => value);
});

async function getList(): Promise<void> {
  const request = ++listRequest;
  setLoading(true);
  failed.value = false;
  try {
    const { data } = await listPlatformWardrobe({ ...query.value });
    if (request !== listRequest) return;
    total.value = Number(data?.total || 0);
    const pages = Math.max(1, Math.ceil(total.value / query.value.pageSize));
    if (query.value.pageNum > pages) {
      query.value.pageNum = pages;
      return getList();
    }
    items.value = data?.rows || [];
  } catch {
    if (request === listRequest) failed.value = true;
  } finally {
    if (request === listRequest) setLoading(false);
  }
}

async function refresh() {
  void getList();
  try {
    const { data } = await listPlatformWardrobeCategories();
    categories.value = data || [];
  } catch {
    // 请求拦截器提示错误，仍可用其他条件查询。
    categories.value = [];
  }
}

function search() {
  query.value.pageNum = 1;
  void getList();
}

function reset() {
  query.value = initialQuery();
  void getList();
}

function showCustomer(item: PlatformWardrobeVO) {
  visible.value = false;
  query.value = { ...initialQuery(), customer: String(item.userId), userId: item.userId };
  void getList();
}

async function openItem(item: PlatformWardrobeVO) {
  const request = ++detailRequest;
  selected.value = item;
  detail.value = undefined;
  visible.value = true;
  detailLoading.value = true;
  try {
    const { data } = await getPlatformWardrobe(item.itemId);
    if (request === detailRequest) detail.value = data;
  } catch {
    if (request === detailRequest) detail.value = undefined;
  } finally {
    if (request === detailRequest) detailLoading.value = false;
  }
}

async function toggleFlag(item: PlatformWardrobeVO) {
  const flagged = !item.flagged;
  saving.value = true;
  try {
    await flagPlatformWardrobe(item.itemId, flagged);
    item.flagged = flagged;
    modal.msgSuccess(flagged ? '已标记待核查' : '已取消标记');
  } catch {
    // 标记失败时重新读取单品，避免继续操作已经删除的记录。
    if (visible.value && detail.value === item) await openItem(item);
  } finally {
    saving.value = false;
    await getList();
  }
}

onMounted(refresh);
</script>

<style scoped lang="scss">
@use '../shared-page.scss' as *;

.wardrobe-page {
  grid-template-columns: minmax(0, 1fr);
  .filter-card > .el-select {
    width: 126px;
  }
  .filter-card > .el-input {
    width: 214px;
  }
}
.results {
  min-height: 180px;
}
.summary,
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.summary {
  padding: 4px 2px 12px;
  span {
    color: #69707a;
  }
}
.gallery {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(205px, 1fr));
}
article {
  min-width: 0;
  overflow: hidden;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}
.preview,
.name,
.customer {
  padding: 0;
  cursor: pointer;
  border: 0;
  background: none;
  text-align: left;
  color: inherit;
}
.preview,
.large-image {
  position: relative;
  display: grid;
  width: 100%;
  place-items: center;
  color: #69707a;
  background: #fff;
  font-size: 13px;
}
.preview {
  aspect-ratio: 5/4;
  border-bottom: 1px solid #f1f2f4;
  .el-image {
    position: absolute;
    inset: 8px;
  }
  .el-tag {
    position: absolute;
    top: 10px;
    left: 10px;
  }
}
.info {
  padding: 12px 14px;
}
.name,
.meta,
.customer {
  display: block;
  max-width: 100%;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.name {
  font-size: 15px;
  font-weight: 600;
}
.meta {
  margin: 6px 0 8px;
  font-size: 12px;
  color: #69707a;
}
.customer {
  font-size: 13px;
  color: #475467;
}
.customer:hover,
.name:hover {
  color: var(--el-color-primary);
}
.detail {
  min-height: 180px;
  h2 {
    margin: 16px 0 8px;
    font-size: 18px;
  }
  dl {
    display: grid;
    grid-template-columns: 82px 1fr;
    gap: 12px;
    padding-top: 16px;
    border-top: 1px solid #eee;
    font-size: 14px;
    line-height: 1.5;
  }
  dt {
    color: #69707a;
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
}
.large-image {
  height: min(36vh, 340px);
}
.large-image :deep(.el-image__inner) {
  position: absolute;
  inset: 0;
}
@media (max-width: 640px) {
  .wardrobe-page .filter-card {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 10px;
    > .el-select,
    > .el-input {
      width: 100%;
    }
    > .el-input {
      grid-column: 1/-1;
    }
    .el-button {
      padding: 6px;
    }
    .el-button + .el-button {
      margin-left: 4px;
    }
  }
  .gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .info {
    padding: 10px;
  }
}
</style>
