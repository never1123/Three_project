<template>
  <main class="home">
    <section class="hero">
      <p class="eyebrow">Three.js Playground</p>
      <h1>从基础示例，进化到可交互的 3D 工作台。</h1>
      <p class="intro">
        当前项目已经覆盖场景、几何体、材质、灯光、动画、模型加载和后期处理。
        这次额外补了一个更复杂的交互编辑器，适合直接拿去扩展成产品原型。
      </p>

      <div class="hero-actions">
        <router-link class="primary-link" to="/editor">进入交互编辑器</router-link>
        <a class="ghost-link" href="#examples">浏览全部示例</a>
      </div>

      <div class="hero-meta">
        <div>
          <strong>{{ examples.length }}</strong>
          <span>个示例模块</span>
        </div>
        <div>
          <strong>Raycast + Transform</strong>
          <span>新增高级交互能力</span>
        </div>
        <div>
          <strong>LocalStorage</strong>
          <span>支持本地场景持久化</span>
        </div>
      </div>
    </section>

    <section id="examples" class="browser">
      <div class="browser-head">
        <div>
          <p class="eyebrow">Examples</p>
          <h2>按名称或简介快速过滤</h2>
        </div>

        <label class="search-box">
          <span>搜索</span>
          <input
            v-model.trim="keyword"
            type="search"
            placeholder="例如：灯光 / 编辑器 / 后期处理"
          />
        </label>
      </div>

      <p v-if="!filteredExamples.length" class="empty-state">没有匹配结果，试试更短的关键词。</p>

      <section v-else class="example-grid">
        <router-link
          v-for="(item, index) in filteredExamples"
          :key="item.path"
          :to="item.path"
          class="example-card"
          :class="{ featured: item.name === 'Editor' }"
        >
          <span class="example-index">{{ String(index + 1).padStart(2, '0') }}</span>
          <div class="card-topline">
            <h3>{{ item.title }}</h3>
            <span v-if="item.name === 'Editor'" class="feature-tag">New</span>
          </div>
          <p>{{ item.summary }}</p>
          <span class="example-link">{{ item.name === 'Editor' ? '打开高级工作台' : '进入示例' }}</span>
        </router-link>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { examples } from '../data/examples';

const keyword = ref('');

const filteredExamples = computed(() => {
  const query = keyword.value.toLowerCase();
  if (!query) {
    return examples;
  }

  return examples.filter((item) => {
    const text = `${item.title} ${item.summary} ${item.name}`.toLowerCase();
    return text.includes(query);
  });
});
</script>

<style scoped>
.home {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0 48px;
}

.hero {
  padding: clamp(28px, 5vw, 52px);
  border: 1px solid var(--line);
  border-radius: 32px;
  background:
    radial-gradient(circle at top left, rgba(245, 158, 11, 0.18), transparent 34%),
    radial-gradient(circle at right center, rgba(56, 189, 248, 0.18), transparent 28%),
    linear-gradient(145deg, rgba(15, 23, 42, 0.95), rgba(9, 15, 26, 0.84));
  box-shadow: var(--shadow);
}

.eyebrow {
  margin: 0 0 12px;
  color: var(--accent);
  letter-spacing: 0.24em;
  text-transform: uppercase;
  font-size: 0.82rem;
}

h1 {
  max-width: 12ch;
  margin: 0;
  font-size: clamp(2.8rem, 6vw, 5.2rem);
  line-height: 0.94;
}

.intro {
  max-width: 64ch;
  margin-top: 20px;
  font-size: 1.02rem;
  color: var(--muted);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.primary-link,
.ghost-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  text-decoration: none;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.primary-link {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: #111827;
  font-weight: 700;
}

.ghost-link {
  border: 1px solid var(--line);
  color: var(--text);
  background: rgba(15, 23, 42, 0.45);
}

.primary-link:hover,
.ghost-link:hover {
  transform: translateY(-2px);
}

.hero-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 28px;
}

.hero-meta div {
  padding: 18px 20px;
  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 22px;
  background: rgba(15, 23, 42, 0.42);
}

.hero-meta strong,
.hero-meta span {
  display: block;
}

.hero-meta strong {
  font-size: 1.2rem;
  color: var(--text);
}

.hero-meta span {
  margin-top: 4px;
  color: var(--muted);
}

.browser {
  margin-top: 22px;
}

.browser-head {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

h2,
h3 {
  margin: 0;
}

.search-box {
  display: grid;
  gap: 8px;
  min-width: min(360px, 100%);
  color: var(--muted);
}

.search-box input {
  width: 100%;
  min-height: 46px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: rgba(9, 15, 26, 0.76);
  color: var(--text);
  outline: none;
}

.search-box input:focus {
  border-color: var(--line-strong);
}

.example-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.example-card {
  position: relative;
  display: grid;
  gap: 14px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 26px;
  text-decoration: none;
  color: inherit;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.8), rgba(9, 15, 26, 0.72));
  box-shadow: var(--shadow-soft);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.example-card:hover {
  transform: translateY(-4px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow);
}

.example-card.featured {
  border-color: rgba(245, 158, 11, 0.34);
  background:
    radial-gradient(circle at top right, rgba(245, 158, 11, 0.14), transparent 28%),
    linear-gradient(180deg, rgba(15, 23, 42, 0.88), rgba(9, 15, 26, 0.76));
}

.example-index {
  color: rgba(148, 163, 184, 0.72);
  font-family: var(--font-display);
  font-size: 0.96rem;
  letter-spacing: 0.18em;
}

.card-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.feature-tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.14);
  color: #fbbf24;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.example-card p,
.empty-state {
  color: var(--muted);
}

.example-link {
  color: var(--accent);
  font-weight: 600;
}

.empty-state {
  padding: 18px 20px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.38);
}

@media (max-width: 768px) {
  .home {
    width: min(100%, calc(100% - 20px));
    padding: 20px 0 28px;
  }

  .hero,
  .example-card {
    border-radius: 24px;
  }

  .browser-head,
  .hero-meta,
  .example-grid {
    grid-template-columns: 1fr;
  }

  .browser-head {
    display: grid;
  }

  .search-box {
    min-width: 0;
  }
}
</style>
