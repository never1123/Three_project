<template>
  <ExampleLayout
    title="模型加载示例"
    summary="简单的模型加载操作，展示如何加载并显示 GLB 模型。"
    note="默认加载 /scene.glb 模型，提供基础的场景查看功能。"
  >
    <div class="model-shell">
      <div ref="container" class="scene-host"></div>
      
      <div class="loading-status" v-if="loadState !== '加载完成'">
        <div class="status-content">
          <div class="status-spinner"></div>
          <div>
            <h3>{{ loadState }}</h3>
            <p>{{ progressLabel }}</p>
            <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
          </div>
        </div>
      </div>
    </div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

const container = ref<HTMLElement | null>(null);
const loadState = ref('准备加载');
const progressLabel = ref('0%');
const errorMessage = ref('');

useThreeExample(
  container,
  ({ scene, renderer, createOrbitControls, addCleanup }) => {
    // 相机设置
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(5, 5, 8);
    
    // 控制器
    const controls = createOrbitControls(camera, {
      target: [0, 0, 0],
      minDistance: 2,
      maxDistance: 20,
      enableDamping: true,
      dampingFactor: 0.05
    });
    
    // 灯光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);
    
    // 加载模型
    loadState.value = '开始加载';
    
    const loader = new GLTFLoader();
    
    loader.load(
      '/models/demo2.glb',
      (gltf) => {
        const model = gltf.scene;
        scene.add(model);
        
        // 调整模型位置到中心
        model.position.set(0, 0, 0);
        
        loadState.value = '加载完成';
        progressLabel.value = '100%';
      },
      (xhr) => {
        const percent = Math.round((xhr.loaded / xhr.total) * 100);
        progressLabel.value = `${percent}%`;
        loadState.value = '加载中';
      },
      (error) => {
        console.error('模型加载失败:', error);
        loadState.value = '加载失败';
        errorMessage.value = '模型加载失败，请检查文件路径';
      }
    );
    
    return {
      camera,
      animate: true,
      onResize({ width, height }) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      },
      render() {
        controls.update();
        renderer.render(scene, camera);
      }
    };
  }
);
</script>

<style scoped>
.model-shell {
  position: relative;
  min-height: clamp(500px, 70vh, 800px);
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 16px;
  overflow: hidden;
}

.scene-host {
  min-height: inherit;
}

.loading-status {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.status-content {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 30px;
  background: rgba(30, 30, 40, 0.9);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.status-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.status-content h3 {
  margin: 0 0 8px 0;
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
}

.status-content p {
  margin: 4px 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.error-text {
  color: #ff4757 !important;
  margin-top: 8px !important;
}
</style>