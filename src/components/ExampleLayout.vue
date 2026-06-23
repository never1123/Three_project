<script setup lang="ts">
interface Props {
  title: string;
  summary: string;
  note?: string;
}

withDefaults(defineProps<Props>(), {
  note: '',
});
</script>

<template>
  <section class="example-layout">
    <header class="example-header">
      <router-link class="back-link" to="/">返回示例导航</router-link>
      <p class="eyebrow">Three.js Lab</p>
      <h1>{{ title }}</h1>
      <p class="summary">{{ summary }}</p>
      <p v-if="note" class="note">{{ note }}</p>
    </header>

    <div class="example-stage">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.example-layout {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 32px 0 40px;
}

.example-header {
  display: grid;
  gap: 12px;
  margin-bottom: 20px;
}

.back-link {
  width: fit-content;
  padding: 8px 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  text-decoration: none;
  transition: transform 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.back-link:hover {
  transform: translateX(-2px);
  border-color: var(--line-strong);
  color: var(--text);
}

.eyebrow {
  margin: 0;
  color: var(--accent);
  font-size: 0.78rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2.1rem, 3vw, 3.4rem);
}

.summary,
.note {
  margin: 0;
  max-width: 64ch;
  color: var(--muted);
}

.note {
  padding: 12px 14px;
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 16px;
  background: rgba(245, 158, 11, 0.08);
}

.example-stage {
  border: 1px solid var(--line);
  border-radius: 28px;
  background:
    linear-gradient(180deg, rgba(15, 23, 42, 0.16), rgba(15, 23, 42, 0.02)),
    rgba(10, 17, 28, 0.74);
  box-shadow: var(--shadow);
  overflow: hidden;
}

@media (max-width: 768px) {
  .example-layout {
    width: min(100%, calc(100% - 20px));
    padding: 20px 0 28px;
  }

  .example-stage {
    border-radius: 22px;
  }
}
</style>
