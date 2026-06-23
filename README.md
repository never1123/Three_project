# Three.js 全用法 Vue3+Vite 示例项目

本项目基于 Vue 3、Vite、TypeScript、vue-router，包含常见 three.js 用法的页面示例：

- 基础场景
- 几何体
- 材质
- 光源
- 相机
- 动画
- 加载器
- 后期处理

## 启动项目

```bash
npm install
npm run dev
```

访问 http://localhost:5173/ 查看首页导航。

## 说明
- 每个示例页面代码在 src/examples 目录下。
- 首页导航在 src/views/Home.vue。
- 路由配置在 src/router.ts。
- Three 场景生命周期封装在 src/composables/useThreeExample.ts。
- 后期处理、加载器等部分需根据实际需求补充资源。
