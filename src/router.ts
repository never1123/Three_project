import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { examples } from './data/examples';

const exampleRoutes: RouteRecordRaw[] = examples.map(({ path, name, title, component }) => ({
  path,
  name,
  component: component!,
  meta: {
    title: `${title} | Three.js 示例`,
  },
}));

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('./views/Home.vue'),
    meta: {
      title: 'Three.js 示例导航',
    },
  },
  ...exampleRoutes,
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.afterEach((to) => {
  document.title = typeof to.meta.title === 'string' ? to.meta.title : 'Three.js 示例';
});

export default router;
