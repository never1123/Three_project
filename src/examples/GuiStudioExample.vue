<template>
  <ExampleLayout
    title="GUI 调参实验室"
    summary="用 Vue 面板直接充当 GUI，把几何体、材质、灯光、粒子、Bloom 和动画节奏放到同一个复杂场景里实时联调。"
    note="支持预设切换、参数微调和截图导出，适合直接改造成产品里的调试工作台。"
  >
    <div class="gui-shell">
      <div ref="container" class="scene-host"></div>

      <aside class="gui-panel">
        <section class="panel-card">
          <p class="panel-eyebrow">Presets</p>
          <div class="preset-grid">
            <button
              v-for="preset in presets"
              :key="preset.id"
              type="button"
              :class="{ active: activePreset === preset.id }"
              @click="applyPreset(preset.id)"
            >
              {{ preset.label }}
            </button>
          </div>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Geometry</p>
          <label class="field">
            <span>主形体</span>
            <select v-model="config.geometry">
              <option value="icosahedron">Icosahedron</option>
              <option value="torusKnot">Torus Knot</option>
              <option value="octahedron">Octahedron</option>
            </select>
          </label>
          <label class="toggle-row">
            <input v-model="config.wireframe" type="checkbox" />
            <span>线框模式</span>
          </label>
          <label class="toggle-row">
            <input v-model="config.particlesVisible" type="checkbox" />
            <span>显示粒子云</span>
          </label>
          <label class="toggle-row">
            <input v-model="config.ringVisible" type="checkbox" />
            <span>显示轨道环</span>
          </label>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Material</p>
          <label class="field">
            <span>基础色</span>
            <input v-model="config.baseColor" type="color" />
          </label>
          <label class="field">
            <span>发光色</span>
            <input v-model="config.emissiveColor" type="color" />
          </label>
          <label class="slider-field">
            <span>金属度</span>
            <input v-model.number="config.metalness" type="range" min="0" max="1" step="0.01" />
            <strong>{{ config.metalness.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>粗糙度</span>
            <input v-model.number="config.roughness" type="range" min="0" max="1" step="0.01" />
            <strong>{{ config.roughness.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>清漆</span>
            <input v-model.number="config.clearcoat" type="range" min="0" max="1" step="0.01" />
            <strong>{{ config.clearcoat.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>发光强度</span>
            <input v-model.number="config.emissiveIntensity" type="range" min="0" max="2.2" step="0.01" />
            <strong>{{ config.emissiveIntensity.toFixed(2) }}</strong>
          </label>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Lighting</p>
          <label class="slider-field">
            <span>环境光</span>
            <input v-model.number="config.ambientIntensity" type="range" min="0" max="2" step="0.01" />
            <strong>{{ config.ambientIntensity.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>主光</span>
            <input v-model.number="config.keyIntensity" type="range" min="0" max="5" step="0.01" />
            <strong>{{ config.keyIntensity.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>轮廓光</span>
            <input v-model.number="config.rimIntensity" type="range" min="0" max="40" step="0.1" />
            <strong>{{ config.rimIntensity.toFixed(1) }}</strong>
          </label>
          <label class="slider-field">
            <span>曝光</span>
            <input v-model.number="config.exposure" type="range" min="0.5" max="2.4" step="0.01" />
            <strong>{{ config.exposure.toFixed(2) }}</strong>
          </label>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Motion</p>
          <label class="slider-field">
            <span>旋转速度</span>
            <input v-model.number="config.rotationSpeed" type="range" min="0" max="2.2" step="0.01" />
            <strong>{{ config.rotationSpeed.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>卫星轨道</span>
            <input v-model.number="config.orbitSpeed" type="range" min="0" max="2.2" step="0.01" />
            <strong>{{ config.orbitSpeed.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>脉冲形变</span>
            <input v-model.number="config.pulseStrength" type="range" min="0" max="0.7" step="0.01" />
            <strong>{{ config.pulseStrength.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>粒子尺寸</span>
            <input v-model.number="config.particleSize" type="range" min="0.01" max="0.18" step="0.005" />
            <strong>{{ config.particleSize.toFixed(3) }}</strong>
          </label>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Effects</p>
          <label class="toggle-row">
            <input v-model="config.bloomEnabled" type="checkbox" />
            <span>启用 Bloom</span>
          </label>
          <label class="slider-field">
            <span>Bloom 强度</span>
            <input v-model.number="config.bloomStrength" type="range" min="0" max="3" step="0.01" />
            <strong>{{ config.bloomStrength.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>Bloom 半径</span>
            <input v-model.number="config.bloomRadius" type="range" min="0" max="1.4" step="0.01" />
            <strong>{{ config.bloomRadius.toFixed(2) }}</strong>
          </label>
          <label class="slider-field">
            <span>Bloom 阈值</span>
            <input v-model.number="config.bloomThreshold" type="range" min="0" max="1" step="0.01" />
            <strong>{{ config.bloomThreshold.toFixed(2) }}</strong>
          </label>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Actions</p>
          <div class="action-grid">
            <button type="button" @click="resetToDefault">恢复默认</button>
            <button type="button" @click="exportScreenshot">导出截图</button>
          </div>
          <p class="hint-text">当前预设：{{ activePresetLabel }}</p>
        </section>
      </aside>

      <div class="gui-hud">
        <span>GUI 直连材质与后期</span>
        <span>预设切换观察差异</span>
        <span>支持截图导出</span>
      </div>
    </div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

type GeometryMode = 'icosahedron' | 'torusKnot' | 'octahedron';
type PresetId = 'aurora' | 'ember' | 'mono';

interface GuiConfig {
  geometry: GeometryMode;
  baseColor: string;
  emissiveColor: string;
  wireframe: boolean;
  particlesVisible: boolean;
  ringVisible: boolean;
  metalness: number;
  roughness: number;
  clearcoat: number;
  emissiveIntensity: number;
  ambientIntensity: number;
  keyIntensity: number;
  rimIntensity: number;
  exposure: number;
  rotationSpeed: number;
  orbitSpeed: number;
  pulseStrength: number;
  particleSize: number;
  bloomEnabled: boolean;
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
}

interface PresetDefinition {
  id: PresetId;
  label: string;
  values: GuiConfig;
}

const presets: PresetDefinition[] = [
  {
    id: 'aurora',
    label: '极光',
    values: {
      geometry: 'icosahedron',
      baseColor: '#5eead4',
      emissiveColor: '#0f766e',
      wireframe: false,
      particlesVisible: true,
      ringVisible: true,
      metalness: 0.38,
      roughness: 0.24,
      clearcoat: 0.8,
      emissiveIntensity: 0.95,
      ambientIntensity: 0.58,
      keyIntensity: 2.7,
      rimIntensity: 21,
      exposure: 1.28,
      rotationSpeed: 0.72,
      orbitSpeed: 0.95,
      pulseStrength: 0.18,
      particleSize: 0.045,
      bloomEnabled: true,
      bloomStrength: 1.45,
      bloomRadius: 0.42,
      bloomThreshold: 0.22,
    },
  },
  {
    id: 'ember',
    label: '余烬',
    values: {
      geometry: 'torusKnot',
      baseColor: '#fb7185',
      emissiveColor: '#f97316',
      wireframe: false,
      particlesVisible: true,
      ringVisible: true,
      metalness: 0.22,
      roughness: 0.34,
      clearcoat: 0.52,
      emissiveIntensity: 1.35,
      ambientIntensity: 0.36,
      keyIntensity: 3.1,
      rimIntensity: 28,
      exposure: 1.42,
      rotationSpeed: 1.05,
      orbitSpeed: 1.22,
      pulseStrength: 0.24,
      particleSize: 0.062,
      bloomEnabled: true,
      bloomStrength: 1.88,
      bloomRadius: 0.58,
      bloomThreshold: 0.18,
    },
  },
  {
    id: 'mono',
    label: '单色',
    values: {
      geometry: 'octahedron',
      baseColor: '#cbd5e1',
      emissiveColor: '#94a3b8',
      wireframe: true,
      particlesVisible: false,
      ringVisible: false,
      metalness: 0.08,
      roughness: 0.68,
      clearcoat: 0.12,
      emissiveIntensity: 0.22,
      ambientIntensity: 0.84,
      keyIntensity: 1.25,
      rimIntensity: 8.5,
      exposure: 1.02,
      rotationSpeed: 0.34,
      orbitSpeed: 0.36,
      pulseStrength: 0.06,
      particleSize: 0.03,
      bloomEnabled: false,
      bloomStrength: 0.2,
      bloomRadius: 0.08,
      bloomThreshold: 0.72,
    },
  },
];

const defaultPreset = structuredClone(presets[0].values);
const config = reactive<GuiConfig>(structuredClone(defaultPreset));
const activePreset = ref<PresetId | 'custom'>('aurora');
let applyingPreset = false;
const activePresetLabel = computed(() => {
  if (activePreset.value === 'custom') {
    return '自定义';
  }

  return presets.find((preset) => preset.id === activePreset.value)?.label ?? '自定义';
});

const container = ref<HTMLElement | null>(null);
let exportFrame: (() => void) | null = null;

watch(
  config,
  () => {
    if (!applyingPreset && activePreset.value !== 'custom') {
      activePreset.value = 'custom';
    }
  },
  { deep: true },
);

function createGeometry(mode: GeometryMode): THREE.BufferGeometry {
  switch (mode) {
    case 'torusKnot':
      return new THREE.TorusKnotGeometry(1.1, 0.32, 220, 28);
    case 'octahedron':
      return new THREE.OctahedronGeometry(1.56, 1);
    case 'icosahedron':
    default:
      return new THREE.IcosahedronGeometry(1.44, 1);
  }
}

function createParticles(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    const radius = 5 + Math.random() * 7;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = (Math.random() - 0.5) * 6.5;
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geometry;
}

function applyPreset(id: PresetId): void {
  const preset = presets.find((item) => item.id === id);
  if (!preset) {
    return;
  }

  applyingPreset = true;
  Object.assign(config, structuredClone(preset.values));
  activePreset.value = id;
  queueMicrotask(() => {
    applyingPreset = false;
  });
}

function resetToDefault(): void {
  applyingPreset = true;
  Object.assign(config, structuredClone(defaultPreset));
  activePreset.value = 'aurora';
  queueMicrotask(() => {
    applyingPreset = false;
  });
}

function exportScreenshot(): void {
  exportFrame?.();
}

useThreeExample(
  container,
  ({ scene, renderer, createOrbitControls }) => {
    scene.background = new THREE.Color('#050b14');
    scene.fog = new THREE.Fog('#050b14', 12, 28);

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 2.8, 10.5);

    const controls = createOrbitControls(camera, {
      target: [0, 0.9, 0],
      minDistance: 4.6,
      maxDistance: 18,
      maxPolarAngle: Math.PI / 2 - 0.05,
    });

    const material = new THREE.MeshPhysicalMaterial({
      color: config.baseColor,
      emissive: new THREE.Color(config.emissiveColor),
      emissiveIntensity: config.emissiveIntensity,
      metalness: config.metalness,
      roughness: config.roughness,
      clearcoat: config.clearcoat,
      clearcoatRoughness: 0.18,
    });

    const coreMesh = new THREE.Mesh(createGeometry(config.geometry), material);
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(8, 96),
      new THREE.MeshStandardMaterial({
        color: '#0b1220',
        roughness: 0.95,
        metalness: 0.04,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.8;
    floor.receiveShadow = true;

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.05, 16, 160),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.28 }),
    );
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.y = 0.1;

    const grid = new THREE.GridHelper(18, 18, 0xf59e0b, 0x1e293b);
    grid.position.y = -1.79;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.22;

    const ambientLight = new THREE.AmbientLight('#ffffff', config.ambientIntensity);
    const keyLight = new THREE.DirectionalLight('#ffffff', config.keyIntensity);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);

    const rimLight = new THREE.PointLight('#38bdf8', config.rimIntensity, 28);
    rimLight.position.set(-5, 2.8, -4);

    const satellites = new THREE.Group();
    const satelliteMeshes = Array.from({ length: 6 }, (_, index) => {
      const satellite = new THREE.Mesh(
        new THREE.SphereGeometry(0.28 + index * 0.03, 28, 28),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color().setHSL(0.55 + index * 0.04, 0.82, 0.66),
          emissive: new THREE.Color().setHSL(0.55 + index * 0.04, 0.78, 0.3),
          emissiveIntensity: 0.4,
          roughness: 0.28,
          metalness: 0.2,
        }),
      );
      satellites.add(satellite);
      return satellite;
    });

    const particleGeometry = createParticles(1000);
    const particleMaterial = new THREE.PointsMaterial({
      color: '#e2e8f0',
      size: config.particleSize,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);

    scene.add(
      floor,
      grid,
      orbitRing,
      coreMesh,
      satellites,
      particles,
      ambientLight,
      keyLight,
      rimLight,
    );

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 1.2, 0.4, 0.3);
    composer.addPass(renderPass);
    composer.addPass(bloomPass);

    let lastGeometry = config.geometry;

    exportFrame = () => {
      composer.render();
      const link = document.createElement('a');
      link.download = `three-gui-${Date.now()}.png`;
      link.href = renderer.domElement.toDataURL('image/png');
      link.click();
    };

    return {
      camera,
      animate: true,
      onResize({ width, height }) {
        composer.setSize(width, height);
        bloomPass.resolution.set(width, height);
      },
      cleanup() {
        exportFrame = null;
        composer.dispose?.();
      },
      render({ time }) {
        const seconds = time * 0.001;

        if (config.geometry !== lastGeometry) {
          coreMesh.geometry.dispose();
          coreMesh.geometry = createGeometry(config.geometry);
          lastGeometry = config.geometry;
        }

        material.color.set(config.baseColor);
        material.emissive.set(config.emissiveColor);
        material.emissiveIntensity = config.emissiveIntensity;
        material.metalness = config.metalness;
        material.roughness = config.roughness;
        material.clearcoat = config.clearcoat;
        material.wireframe = config.wireframe;

        ambientLight.intensity = config.ambientIntensity;
        keyLight.intensity = config.keyIntensity;
        rimLight.intensity = config.rimIntensity;
        renderer.toneMappingExposure = config.exposure;

        bloomPass.enabled = config.bloomEnabled;
        bloomPass.strength = config.bloomStrength;
        bloomPass.radius = config.bloomRadius;
        bloomPass.threshold = config.bloomThreshold;

        particleMaterial.size = config.particleSize;
        particles.visible = config.particlesVisible;
        orbitRing.visible = config.ringVisible;

        const pulse = 1 + Math.sin(seconds * 2.2) * config.pulseStrength;
        coreMesh.scale.setScalar(pulse);
        coreMesh.rotation.x = seconds * config.rotationSpeed * 0.48;
        coreMesh.rotation.y = seconds * config.rotationSpeed;

        satellites.rotation.y = seconds * config.orbitSpeed;
        satelliteMeshes.forEach((mesh, index) => {
          const angle = seconds * config.orbitSpeed * (0.8 + index * 0.05) + index * 1.05;
          const radius = 2.5 + index * 0.34;
          mesh.position.set(
            Math.cos(angle) * radius,
            Math.sin(seconds * 1.4 + index) * 0.5 + (index - 2.5) * 0.12,
            Math.sin(angle) * radius,
          );
        });

        particles.rotation.y = seconds * 0.05;
        particles.rotation.x = Math.sin(seconds * 0.2) * 0.08;
        orbitRing.rotation.z = seconds * (0.1 + config.orbitSpeed * 0.08);
        rimLight.position.x = Math.cos(seconds * 0.9) * 5.6;
        rimLight.position.z = Math.sin(seconds * 0.9) * 5.6;

        controls.update();
        composer.render();
      },
    };
  },
  {
    rendererParameters: {
      preserveDrawingBuffer: true,
    },
  },
);
</script>

<style scoped>
.gui-shell {
  position: relative;
  min-height: clamp(560px, 76vh, 860px);
}

.scene-host {
  min-height: inherit;
}

.gui-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  width: min(380px, calc(100% - 40px));
  display: grid;
  gap: 12px;
  max-height: calc(100% - 40px);
  overflow: auto;
  padding-right: 4px;
}

.panel-card {
  padding: 16px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 22px;
  background: rgba(6, 11, 20, 0.84);
  backdrop-filter: blur(18px);
  box-shadow: 0 12px 30px rgba(2, 6, 23, 0.3);
}

.panel-eyebrow {
  margin-bottom: 12px;
  color: #f59e0b;
  font-size: 0.76rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.preset-grid,
.action-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.action-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

button,
select {
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
  min-height: 42px;
  padding: 0 12px;
}

button {
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}

button:hover {
  transform: translateY(-1px);
  border-color: rgba(245, 158, 11, 0.32);
  background: rgba(22, 34, 54, 0.9);
}

button.active {
  border-color: rgba(245, 158, 11, 0.42);
  background: rgba(245, 158, 11, 0.12);
  color: #fef3c7;
}

.field,
.slider-field,
.toggle-row {
  display: grid;
  gap: 8px;
  color: #cbd5e1;
}

.field + .field,
.field + .slider-field,
.slider-field + .slider-field,
.toggle-row + .slider-field,
.toggle-row + .toggle-row {
  margin-top: 12px;
}

.field {
  grid-template-columns: 1fr auto;
  align-items: center;
}

.field input[type='color'] {
  width: 68px;
  height: 36px;
  padding: 0;
  border: 0;
  background: transparent;
}

.field select {
  width: 170px;
}

.slider-field {
  grid-template-columns: auto 1fr auto;
  align-items: center;
}

.slider-field input[type='range'] {
  width: 100%;
  accent-color: #f59e0b;
}

.toggle-row {
  grid-template-columns: auto 1fr;
  align-items: center;
}

.toggle-row input {
  accent-color: #f59e0b;
}

.gui-hud {
  position: absolute;
  left: 20px;
  bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  pointer-events: none;
}

.gui-hud span,
.hint-text {
  color: #cbd5e1;
  font-size: 0.9rem;
}

.gui-hud span {
  padding: 10px 12px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 999px;
  background: rgba(6, 11, 20, 0.76);
  backdrop-filter: blur(12px);
}

.hint-text {
  margin-top: 12px;
}

@media (max-width: 960px) {
  .gui-shell {
    display: flex;
    flex-direction: column;
  }

  .scene-host {
    min-height: 460px;
  }

  .gui-panel {
    position: static;
    width: auto;
    max-height: none;
    padding: 16px;
  }

  .gui-hud {
    position: static;
    padding: 0 16px 16px;
  }
}

@media (max-width: 640px) {
  .preset-grid,
  .action-grid,
  .slider-field,
  .field {
    grid-template-columns: 1fr;
  }

  .field select {
    width: 100%;
  }
}
</style>
