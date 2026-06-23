<template>
  <ExampleLayout
    title="物体信息面板"
    summary="展示如何给场景中的多个物体添加交互式信息面板，通过连线与物体关联。"
    note="通过 CSS2DRenderer 和连线实现面板与物体的关联，跟随物体移动旋转。"
  >
    <div class="object-shell">
      <div ref="container" class="scene-host"></div>
      
      <div class="object-hud">
        <div class="hud-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 6v6l4 2"/>
          </svg>
          <span>点击物体显示信息</span>
        </div>
        <div class="hud-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
          </svg>
          <span>支持 OrbitControls</span>
        </div>
      </div>
    </div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

const container = ref<HTMLElement | null>(null);
const labelRenderer = ref<CSS2DRenderer | null>(null);
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let selectedObject: THREE.Object3D | null = null;
let labelObject: CSS2DObject | null = null;
let connectionLine: THREE.Line | null = null;
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// 获取物体类型
function getObjectType(obj: THREE.Object3D): string {
  if (obj instanceof THREE.Mesh) return '网格';
  if (obj instanceof THREE.Group) return '组';
  if (obj instanceof THREE.Light) return '光源';
  if (obj instanceof THREE.Camera) return '相机';
  return '对象';
}

// 创建简化的信息面板
function createInfoPanel(obj: THREE.Object3D): HTMLElement {
  const panel = document.createElement('div');
  panel.className = 'object-label-panel';
  
  const type = getObjectType(obj);
  
  panel.innerHTML = `
    <div class="label-header">
      <span class="label-name">${obj.name}</span>
      <span class="label-type">${type}</span>
    </div>
    <div class="label-close" data-action="close">×</div>
  `;
  
  // 添加关闭事件
  panel.querySelector('.label-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closePanel();
  });
  
  return panel;
}

// 关闭面板
function closePanel(): void {
  if (labelObject && selectedObject) {
    selectedObject.remove(labelObject);
    labelObject = null;
  }
  if (connectionLine) {
    scene.remove(connectionLine);
    connectionLine = null;
  }
  selectedObject = null;
}

// 创建连线
function createConnectionLine(start: THREE.Vector3, end: THREE.Vector3): THREE.Line {
  const material = new THREE.LineBasicMaterial({ 
    color: 0x667eea,
    linewidth: 2
  });
  
  const points = [start.clone(), end.clone()];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  return new THREE.Line(geometry, material);
}

// 更新连线
function updateConnectionLine(): void {
  if (!selectedObject || !labelObject || !connectionLine) return;
  
  const start = new THREE.Vector3();
  selectedObject.getWorldPosition(start);
  
  const end = new THREE.Vector3();
  labelObject.getWorldPosition(end);
  
  const positions = connectionLine.geometry.attributes.position.array as Float32Array;
  positions[0] = start.x;
  positions[1] = start.y + 0.8;
  positions[2] = start.z;
  positions[3] = end.x;
  positions[4] = end.y;
  positions[5] = end.z;
  connectionLine.geometry.attributes.position.needsUpdate = true;
}

// 处理鼠标点击
function handleClick(event: MouseEvent): void {
  if (!container.value) return;
  
  // 检查是否点击了关闭按钮
  const target = event.target as HTMLElement;
  if (target.closest('.label-close')) {
    return;
  }
  
  // 检查是否点击了面板内部
  if (target.closest('.object-label-panel')) {
    return;
  }
  
  const rect = container.value.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(scene.children, true);
  
  // 移除之前的标签和连线
  closePanel();
  
  if (intersects.length > 0) {
    const object = intersects[0].object;
    let parent = object;
    while (parent.parent && parent.parent !== scene) {
      parent = parent.parent;
    }
    
    // 跳过地面和网格辅助线
    if (parent.name === '地面' || parent instanceof THREE.GridHelper) {
      return;
    }
    
    selectedObject = parent;
    
    // 创建标签
    const panelElement = createInfoPanel(parent);
    labelObject = new CSS2DObject(panelElement);
    labelObject.position.set(0, 2, 0);
    parent.add(labelObject);
    
    // 创建连线
    const start = new THREE.Vector3();
    parent.getWorldPosition(start);
    const end = new THREE.Vector3(start.x, start.y + 2, start.z);
    connectionLine = createConnectionLine(start, end);
    scene.add(connectionLine);
  }
}

useThreeExample(
  container,
  ({ scene: threeScene, renderer: glRenderer, createOrbitControls, addCleanup }) => {
    scene = threeScene;
    renderer = glRenderer;
    
    scene.background = new THREE.Color('#0a0a0a');
    
    camera = new THREE.PerspectiveCamera(45, 1, 0.5, 1000);
    camera.position.set(6, 6, 8);
    
    controls = createOrbitControls(camera, {
      target: [0, 0, 0],
      minDistance: 4,
      maxDistance: 25,
      enableDamping: true,
      dampingFactor: 0.05
    });
    
    // 创建 CSS2DRenderer
    labelRenderer.value = new CSS2DRenderer();
    if (container.value) {
      labelRenderer.value.domElement.style.position = 'absolute';
      labelRenderer.value.domElement.style.top = '0';
      labelRenderer.value.domElement.style.left = '0';
      labelRenderer.value.domElement.style.pointerEvents = 'none';
      container.value.appendChild(labelRenderer.value.domElement);
    }
    
    // 灯光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0x00d4ff, 0.8, 20);
    pointLight.position.set(-5, 5, -5);
    scene.add(pointLight);
    
    // 创建物体
    const objects = [
      {
        name: '红色立方体',
        geometry: new THREE.BoxGeometry(1.2, 1.2, 1.2),
        material: new THREE.MeshStandardMaterial({ color: 0xff4757, metalness: 0.3, roughness: 0.4 }),
        position: new THREE.Vector3(-3, 0, 0)
      },
      {
        name: '绿色球体',
        geometry: new THREE.SphereGeometry(0.8, 64, 64),
        material: new THREE.MeshStandardMaterial({ color: 0x2ecc71, metalness: 0.5, roughness: 0.3 }),
        position: new THREE.Vector3(0, 0, 0)
      },
      {
        name: '蓝色圆柱体',
        geometry: new THREE.CylinderGeometry(0.6, 0.6, 1.5, 64),
        material: new THREE.MeshStandardMaterial({ color: 0x3498db, metalness: 0.4, roughness: 0.5 }),
        position: new THREE.Vector3(3, 0, 0)
      },
      {
        name: '黄色圆环',
        geometry: new THREE.TorusGeometry(0.7, 0.25, 32, 100),
        material: new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.6, roughness: 0.3 }),
        position: new THREE.Vector3(-3, 2.5, 0)
      },
      {
        name: '紫色圆锥体',
        geometry: new THREE.ConeGeometry(0.6, 1.2, 64),
        material: new THREE.MeshStandardMaterial({ color: 0x9b59b6, metalness: 0.5, roughness: 0.4 }),
        position: new THREE.Vector3(3, 2.5, 0)
      }
    ];
    
    objects.forEach(obj => {
      const mesh = new THREE.Mesh(obj.geometry, obj.material);
      mesh.name = obj.name;
      mesh.position.copy(obj.position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });
    
    // 地面
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.6 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1;
    ground.name = '地面';
    ground.receiveShadow = true;
    scene.add(ground);
    
    // 网格
    const gridHelper = new THREE.GridHelper(20, 20, 0x444444, 0x222222);
    gridHelper.position.y = -0.99;
    scene.add(gridHelper);
    
    if (container.value) {
      container.value.addEventListener('click', handleClick);
    }
    
    addCleanup(() => {
      if (container.value) {
        container.value.removeEventListener('click', handleClick);
      }
      if (labelRenderer.value && container.value) {
        container.value.removeChild(labelRenderer.value.domElement);
        labelRenderer.value.dispose();
      }
    });
    
    return {
      camera,
      animate: true,
      onResize({ width, height }) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        if (labelRenderer.value) {
          labelRenderer.value.setSize(width, height);
        }
      },
      render() {
        controls.update();
        updateConnectionLine();
        renderer.render(scene, camera);
        if (labelRenderer.value) {
          labelRenderer.value.render(scene, camera);
        }
      }
    };
  }
);
</script>

<style scoped>
.object-shell {
  position: relative;
  min-height: clamp(560px, 76vh, 860px);
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 16px;
  overflow: hidden;
}

.scene-host {
  min-height: inherit;
  cursor: pointer;
}

.object-hud {
  position: absolute;
  left: 20px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.hud-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.hud-item svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
</style>

<style>
.object-label-panel {
  background: rgba(20, 20, 30, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
  min-width: 140px;
  max-width: 200px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  pointer-events: auto;
}

.object-label-panel .label-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-right: 24px;
}

.object-label-panel .label-name {
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
}

.object-label-panel .label-type {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
}

.object-label-panel .label-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.object-label-panel .label-close:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}
</style>