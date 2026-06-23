import type { RouteRecordRaw } from 'vue-router';

export interface ExampleDefinition {
  path: string;
  name: string;
  title: string;
  summary: string;
  component: RouteRecordRaw['component'];
}

export const examples: ExampleDefinition[] = [
  {
    path: '/scene',
    name: 'Scene',
    title: '基础场景',
    summary: '最小可运行场景，包含相机、光照、地面和持续渲染。',
    component: () => import('../examples/SceneExample.vue'),
  },
  {
    path: '/geometry',
    name: 'Geometry',
    title: '几何体',
    summary: '对比常见基础几何体的外形、体量和排布方式。',
    component: () => import('../examples/GeometryExample.vue'),
  },
  {
    path: '/material',
    name: 'Material',
    title: '材质',
    summary: '在统一光照条件下比较 Basic、Standard、Phong 和 Lambert 的差异。',
    component: () => import('../examples/MaterialExample.vue'),
  },
  {
    path: '/light',
    name: 'Light',
    title: '灯光',
    summary: '组合环境光、方向光和点光源，观察不同受光表现。',
    component: () => import('../examples/LightExample.vue'),
  },
  {
    path: '/camera',
    name: 'Camera',
    title: '相机',
    summary: '切换透视相机与正交相机，理解投影视角的区别。',
    component: () => import('../examples/CameraExample.vue'),
  },
  {
    path: '/animation',
    name: 'Animation',
    title: '动画',
    summary: '使用 AnimationMixer、AnimationClip 和 KeyframeTrack 组合一个完整的关键帧动画示例。',
    component: () => import('../examples/AnimationExample.vue'),
  },
  {
    path: '/loader',
    name: 'Loader',
    title: '模型加载',
    summary: '预留 GLTFLoader 接口，便于替换成真实模型资源。',
    component: () => import('../examples/LoaderExample.vue'),
  },
  {
    path: '/postprocessing',
    name: 'Postprocessing',
    title: '后期处理',
    summary: '提供 EffectComposer 和 Bloom 的基础接线，适合作为效果链入口。',
    component: () => import('../examples/PostprocessingExample.vue'),
  },
  {
    path: '/editor',
    name: 'Editor',
    title: '交互编辑器',
    summary: '集成射线拾取、变换控制、对象管理、本地持久化与截图导出的高级交互示例。',
    component: () => import('../examples/EditorExample.vue'),
  },
  {
    path: '/gui-studio',
    name: 'GuiStudio',
    title: 'GUI 调参实验室',
    summary: '用 GUI 面板实时联调材质、灯光、粒子、动画和 Bloom 的复杂场景示例。',
    component: () => import('../examples/GuiStudioExample.vue'),
  },
  {
    path: '/model-lab',
    name: 'ModelLab',
    title: '模型实验室',
    summary: '真实加载 GLB 模型，并提供动画、线框、包围盒、曝光和 Bloom 等查看与调试能力。',
    component: () => import('../examples/ModelLabExample.vue'),
  },
  {
    path: '/object-info-panel',
    name: 'ObjectInfoPanel',
    title: '物体信息面板',
    summary: '展示如何给场景中的多个物体添加交互式信息面板，支持点击显示详情。',
    component: () => import('../examples/ObjectInfoPanelExample.vue'),
  },
];
