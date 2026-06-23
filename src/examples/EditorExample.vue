<template>
  <ExampleLayout
    title="交互编辑器"
    summary="把选中、射线拾取、TransformControls、场景持久化和截图导出放进同一个 Three.js 工作台，直接作为更复杂交互的基础模板。"
    note="支持点击物体选中、键盘 1/2/3 切换位移/旋转/缩放、Delete 删除、场景状态自动保存到本地。"
  >
    <div class="editor-shell">
      <div ref="container" class="scene-host"></div>

      <aside class="editor-panel">
        <section class="panel-card">
          <p class="panel-eyebrow">Scene Stats</p>
          <div class="stats-grid">
            <div>
              <strong>{{ objectCount }}</strong>
              <span>可编辑对象</span>
            </div>
            <div>
              <strong>{{ selectedId ? '已选中' : '空闲' }}</strong>
              <span>当前状态</span>
            </div>
          </div>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">添加物体</p>
          <div class="button-grid">
            <button type="button" @click="addPrimitive('box')">立方体</button>
            <button type="button" @click="addPrimitive('sphere')">球体</button>
            <button type="button" @click="addPrimitive('cylinder')">圆柱体</button>
            <button type="button" @click="addPrimitive('torusKnot')">环结体</button>
          </div>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">变换模式</p>
          <div class="segmented">
            <button
              v-for="mode in transformModes"
              :key="mode.value"
              type="button"
              :class="{ active: transformMode === mode.value }"
              @click="transformMode = mode.value"
            >
              {{ mode.label }}
            </button>
          </div>

          <label class="toggle-row">
            <input v-model="gridVisible" type="checkbox" />
            <span>显示网格</span>
          </label>
          <label class="toggle-row">
            <input v-model="autoSpin" type="checkbox" />
            <span>场景自动演示</span>
          </label>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">对象列表</p>
          <div class="object-list">
            <button
              v-for="item in sceneObjects"
              :key="item.id"
              type="button"
              class="object-item"
              :class="{ active: item.id === selectedId }"
              @click="selectObject(item.id)"
            >
              <strong>{{ item.label }}</strong>
              <span>{{ primitiveLabels[item.kind] }}</span>
            </button>

            <p v-if="!sceneObjects.length" class="empty-text">当前场景为空，可直接从上方添加基础几何体。</p>
          </div>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">选中对象</p>
          <template v-if="selectedObject">
            <div class="selection-meta">
              <strong>{{ selectedObject.label }}</strong>
              <span>{{ primitiveLabels[selectedObject.kind] }}</span>
            </div>

            <label class="field">
              <span>颜色</span>
              <input v-model="selectedColor" type="color" />
            </label>

            <div class="transform-readout">
              <div>
                <span>Position</span>
                <strong>{{ formatTriplet(selectedObject.position) }}</strong>
              </div>
              <div>
                <span>Rotation</span>
                <strong>{{ formatTriplet(selectedObject.rotation) }}</strong>
              </div>
              <div>
                <span>Scale</span>
                <strong>{{ formatTriplet(selectedObject.scale) }}</strong>
              </div>
            </div>

            <div class="button-grid">
              <button type="button" @click="focusSelected">聚焦</button>
              <button type="button" @click="duplicateSelected">复制</button>
              <button type="button" class="danger" @click="deleteSelected">删除</button>
            </div>
          </template>

          <p v-else class="empty-text">点击场景中的模型，或者从对象列表中选择一个对象。</p>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">场景操作</p>
          <div class="button-grid">
            <button type="button" @click="saveScene">立即保存</button>
            <button type="button" @click="exportScreenshot">导出截图</button>
            <button type="button" @click="resetScene">重置场景</button>
          </div>
          <p class="save-hint">最近保存：{{ savedLabel }}</p>
        </section>
      </aside>

      <div class="editor-hud">
        <span>点击模型选中</span>
        <span>1 / 2 / 3 切换模式</span>
        <span>Delete 删除</span>
      </div>
    </div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import * as THREE from 'three';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

type PrimitiveKind = 'box' | 'sphere' | 'cylinder' | 'torusKnot';
type TransformMode = 'translate' | 'rotate' | 'scale';
type Triplet = [number, number, number];

interface SceneObjectState {
  id: string;
  label: string;
  kind: PrimitiveKind;
  color: string;
  position: Triplet;
  rotation: Triplet;
  scale: Triplet;
  metalness: number;
  roughness: number;
}

interface EditorMesh extends THREE.Mesh {
  userData: {
    editorId: string;
    label: string;
    kind: PrimitiveKind;
    baseColor: string;
    metalness: number;
    roughness: number;
    phase: number;
  };
}

interface EditorApi {
  addPrimitive: (kind: PrimitiveKind) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  exportScreenshot: () => void;
  focusSelected: () => void;
  resetScene: () => void;
  saveScene: () => void;
  selectById: (id: string) => void;
  setSelectedColor: (color: string) => void;
  setTransformMode: (mode: TransformMode) => void;
}

const STORAGE_KEY = 'three-editor-scene-v1';
const primitiveLabels: Record<PrimitiveKind, string> = {
  box: 'BoxGeometry',
  sphere: 'SphereGeometry',
  cylinder: 'CylinderGeometry',
  torusKnot: 'TorusKnotGeometry',
};

const transformModes = [
  { value: 'translate' as const, label: '位移' },
  { value: 'rotate' as const, label: '旋转' },
  { value: 'scale' as const, label: '缩放' },
];

const container = ref<HTMLElement | null>(null);
const sceneObjects = ref<SceneObjectState[]>(loadSceneState());
const selectedId = ref<string | null>(sceneObjects.value[0]?.id ?? null);
const selectedColor = ref(sceneObjects.value[0]?.color ?? '#60a5fa');
const transformMode = ref<TransformMode>('translate');
const gridVisible = ref(true);
const autoSpin = ref(true);
const savedLabel = ref('未保存');

const objectCount = computed(() => sceneObjects.value.length);
const selectedObject = computed(
  () => sceneObjects.value.find((item) => item.id === selectedId.value) ?? null,
);

let editorApi: EditorApi | null = null;

watch(
  transformMode,
  (mode) => {
    editorApi?.setTransformMode(mode);
  },
  { immediate: true },
);

watch(selectedObject, (value) => {
  if (value) {
    selectedColor.value = value.color;
  }
});

watch(selectedColor, (color) => {
  editorApi?.setSelectedColor(color);
});

function createDefaultScene(): SceneObjectState[] {
  return [
    {
      id: 'box-1',
      label: 'Box 01',
      kind: 'box',
      color: '#60a5fa',
      position: [-2.4, 0.9, 0.5],
      rotation: [0.18, 0.35, 0],
      scale: [1, 1, 1],
      metalness: 0.22,
      roughness: 0.28,
    },
    {
      id: 'sphere-1',
      label: 'Sphere 01',
      kind: 'sphere',
      color: '#22c55e',
      position: [0, 0.95, -0.2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      metalness: 0.08,
      roughness: 0.22,
    },
    {
      id: 'torusKnot-1',
      label: 'TorusKnot 01',
      kind: 'torusKnot',
      color: '#f97316',
      position: [2.5, 1.1, 0.4],
      rotation: [0.5, -0.6, 0.2],
      scale: [1, 1, 1],
      metalness: 0.3,
      roughness: 0.26,
    },
  ];
}

function loadSceneState(): SceneObjectState[] {
  if (typeof window === 'undefined') {
    return createDefaultScene();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultScene();
    }

    const parsed = JSON.parse(raw) as SceneObjectState[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createDefaultScene();
    }

    return parsed.filter(isSceneObjectState);
  } catch {
    return createDefaultScene();
  }
}

function isSceneObjectState(value: unknown): value is SceneObjectState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<SceneObjectState>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.label === 'string' &&
    typeof candidate.kind === 'string' &&
    typeof candidate.color === 'string' &&
    isTriplet(candidate.position) &&
    isTriplet(candidate.rotation) &&
    isTriplet(candidate.scale) &&
    typeof candidate.metalness === 'number' &&
    typeof candidate.roughness === 'number'
  );
}

function isTriplet(value: unknown): value is Triplet {
  return Array.isArray(value) && value.length === 3 && value.every((item) => typeof item === 'number');
}

function formatTriplet(value: Triplet): string {
  return value.map((item) => item.toFixed(2)).join(' / ');
}

function addPrimitive(kind: PrimitiveKind): void {
  editorApi?.addPrimitive(kind);
}

function deleteSelected(): void {
  editorApi?.deleteSelected();
}

function duplicateSelected(): void {
  editorApi?.duplicateSelected();
}

function focusSelected(): void {
  editorApi?.focusSelected();
}

function saveScene(): void {
  editorApi?.saveScene();
}

function resetScene(): void {
  editorApi?.resetScene();
}

function exportScreenshot(): void {
  editorApi?.exportScreenshot();
}

function selectObject(id: string): void {
  editorApi?.selectById(id);
}

useThreeExample(
  container,
  ({ scene, renderer, createOrbitControls, addCleanup }) => {
    scene.background = new THREE.Color('#06111b');
    scene.fog = new THREE.Fog('#06111b', 14, 30);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(7.4, 6.2, 9.6);

    const controls = createOrbitControls(camera, {
      target: [0, 1.1, 0],
      minDistance: 4.5,
      maxDistance: 22,
      maxPolarAngle: Math.PI / 2 - 0.04,
    });

    const hemiLight = new THREE.HemisphereLight('#dbeafe', '#020617', 0.95);
    const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
    keyLight.position.set(6, 10, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);

    const fillLight = new THREE.PointLight('#38bdf8', 22, 28);
    fillLight.position.set(-5.2, 4.6, -4);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(12, 128),
      new THREE.MeshStandardMaterial({
        color: '#0b1727',
        roughness: 0.96,
        metalness: 0.05,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;

    const grid = new THREE.GridHelper(24, 24, 0xf59e0b, 0x1e293b);
    grid.position.y = 0.01;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.36;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.08, 20, 140),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.16 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;

    scene.add(hemiLight, keyLight, fillLight, floor, grid, ring);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const editableMeshes: EditorMesh[] = [];
    const labelCounters = new Map<PrimitiveKind, number>();
    const boxHelper = new THREE.BoxHelper(new THREE.Object3D(), 0xf59e0b);
    boxHelper.visible = false;
    scene.add(boxHelper);

    const transformControls = new TransformControls(camera, renderer.domElement) as TransformControls & {
      axis?: string | null;
      dragging?: boolean;
    };
    transformControls.size = 0.86;
    scene.add(transformControls.getHelper());

    const syncBoxHelper = () => {
      const selectedMesh = getSelectedMesh();
      if (!selectedMesh) {
        boxHelper.visible = false;
        return;
      }

      boxHelper.setFromObject(selectedMesh);
      boxHelper.visible = true;
    };

    const serializeMesh = (mesh: EditorMesh): SceneObjectState => ({
      id: mesh.userData.editorId,
      label: mesh.userData.label,
      kind: mesh.userData.kind,
      color: mesh.userData.baseColor,
      position: [mesh.position.x, mesh.position.y, mesh.position.z],
      rotation: [mesh.rotation.x, mesh.rotation.y, mesh.rotation.z],
      scale: [mesh.scale.x, mesh.scale.y, mesh.scale.z],
      metalness: mesh.userData.metalness,
      roughness: mesh.userData.roughness,
    });

    const syncSceneObjects = () => {
      sceneObjects.value = editableMeshes.map(serializeMesh);
    };

    const saveToStorage = () => {
      syncSceneObjects();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sceneObjects.value));
      savedLabel.value = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    };

    const getGeometry = (kind: PrimitiveKind): THREE.BufferGeometry => {
      switch (kind) {
        case 'box':
          return new THREE.BoxGeometry(1.8, 1.8, 1.8);
        case 'sphere':
          return new THREE.SphereGeometry(1, 48, 48);
        case 'cylinder':
          return new THREE.CylinderGeometry(0.85, 1, 2, 48);
        case 'torusKnot':
          return new THREE.TorusKnotGeometry(0.72, 0.24, 180, 24);
      }
    };

    const createMaterial = (state: Pick<SceneObjectState, 'color' | 'metalness' | 'roughness'>) =>
      new THREE.MeshStandardMaterial({
        color: state.color,
        metalness: state.metalness,
        roughness: state.roughness,
      });

    const getNextLabel = (kind: PrimitiveKind): string => {
      const next = (labelCounters.get(kind) ?? 0) + 1;
      labelCounters.set(kind, next);
      return `${kind === 'torusKnot' ? 'TorusKnot' : kind[0].toUpperCase() + kind.slice(1)} ${String(next).padStart(2, '0')}`;
    };

    const removeMesh = (mesh: EditorMesh) => {
      const index = editableMeshes.indexOf(mesh);
      if (index >= 0) {
        editableMeshes.splice(index, 1);
      }

      scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    };

    const getSelectedMesh = () =>
      editableMeshes.find((mesh) => mesh.userData.editorId === selectedId.value) ?? null;

    const applySelection = (mesh: EditorMesh | null) => {
      selectedId.value = mesh?.userData.editorId ?? null;
      selectedColor.value = mesh?.userData.baseColor ?? '#60a5fa';

      if (mesh) {
        transformControls.attach(mesh);
      } else {
        transformControls.detach();
      }

      syncBoxHelper();
      syncSceneObjects();
    };

    const createMesh = (state: SceneObjectState) => {
      const mesh = new THREE.Mesh(
        getGeometry(state.kind),
        createMaterial(state),
      ) as unknown as EditorMesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(...state.position);
      mesh.rotation.set(...state.rotation);
      mesh.scale.set(...state.scale);
      mesh.userData = {
        editorId: state.id,
        label: state.label,
        kind: state.kind,
        baseColor: state.color,
        metalness: state.metalness,
        roughness: state.roughness,
        phase: Math.random() * Math.PI * 2,
      };
      editableMeshes.push(mesh);
      scene.add(mesh);

      const currentCounter = labelCounters.get(state.kind) ?? 0;
      labelCounters.set(state.kind, Math.max(currentCounter, extractLabelIndex(state.label)));
      return mesh;
    };

    const hydrateScene = (states: SceneObjectState[]) => {
      while (editableMeshes.length) {
        removeMesh(editableMeshes[0]);
      }

      states.forEach(createMesh);
      syncSceneObjects();
      const firstMesh = editableMeshes.find((mesh) => mesh.userData.editorId === selectedId.value) ?? editableMeshes[0] ?? null;
      applySelection(firstMesh);
    };

    const focusMesh = (mesh: EditorMesh) => {
      const box = new THREE.Box3().setFromObject(mesh);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      const direction = camera.position.clone().sub(controls.target);
      if (direction.lengthSq() === 0) {
        direction.set(1, 0.8, 1);
      }

      direction.normalize();
      const distance = Math.max(sphere.radius * 3.1, 4.2);
      controls.target.copy(sphere.center);
      camera.position.copy(sphere.center).add(direction.multiplyScalar(distance));
      camera.updateProjectionMatrix();
    };

    const addObject = (kind: PrimitiveKind, source?: SceneObjectState) => {
      const id = `${kind}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const index = editableMeshes.length;
      const state: SceneObjectState = source
        ? {
            ...source,
            id,
            label: getNextLabel(kind),
            position: [source.position[0] + 0.8, source.position[1], source.position[2] + 0.55],
          }
        : {
            id,
            label: getNextLabel(kind),
            kind,
            color: ['#60a5fa', '#22c55e', '#f97316', '#e879f9'][index % 4],
            position: [(index % 4) * 1.8 - 2.8, 1 + (index % 2) * 0.18, Math.floor(index / 4) * -1.4],
            rotation: [Math.random() * 0.35, Math.random() * 0.6, 0],
            scale: [1, 1, 1],
            metalness: 0.16 + (index % 3) * 0.08,
            roughness: 0.2 + (index % 4) * 0.08,
          };

      const mesh = createMesh(state);
      applySelection(mesh);
      focusMesh(mesh);
      saveToStorage();
    };

    hydrateScene(sceneObjects.value);

    const onPointerDown = (event: PointerEvent) => {
      if (transformControls.dragging || transformControls.axis) {
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(editableMeshes, false)[0]?.object as EditorMesh | undefined;
      applySelection(hit ?? null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        editorApi?.deleteSelected();
      }

      if (event.key === '1') {
        transformMode.value = 'translate';
      }

      if (event.key === '2') {
        transformMode.value = 'rotate';
      }

      if (event.key === '3') {
        transformMode.value = 'scale';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);

    const onDraggingChanged = (event: { value: unknown }) => {
      const value = typeof event.value === 'boolean' ? event.value : false;
      controls.enabled = !value;
    };

    const onObjectChange = () => {
      syncSceneObjects();
      syncBoxHelper();
      saveToStorage();
    };

    transformControls.addEventListener('dragging-changed', onDraggingChanged);
    transformControls.addEventListener('objectChange', onObjectChange);

    addCleanup(() => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      transformControls.removeEventListener('dragging-changed', onDraggingChanged);
      transformControls.removeEventListener('objectChange', onObjectChange);
      transformControls.detach();
      transformControls.dispose();
      scene.remove(transformControls.getHelper());
      scene.remove(boxHelper);
    });

    editorApi = {
      addPrimitive(kind) {
        addObject(kind);
      },
      deleteSelected() {
        const selectedMesh = getSelectedMesh();
        if (!selectedMesh) {
          return;
        }

        const index = editableMeshes.indexOf(selectedMesh);
        removeMesh(selectedMesh);
        const fallback = editableMeshes[index] ?? editableMeshes[index - 1] ?? null;
        applySelection(fallback);
        saveToStorage();
      },
      duplicateSelected() {
        const selectedMesh = getSelectedMesh();
        if (!selectedMesh) {
          return;
        }

        addObject(selectedMesh.userData.kind, serializeMesh(selectedMesh));
      },
      exportScreenshot() {
        renderer.render(scene, camera);
        const link = document.createElement('a');
        link.download = `three-editor-${Date.now()}.png`;
        link.href = renderer.domElement.toDataURL('image/png');
        link.click();
      },
      focusSelected() {
        const selectedMesh = getSelectedMesh();
        if (!selectedMesh) {
          return;
        }

        focusMesh(selectedMesh);
      },
      resetScene() {
        selectedId.value = null;
        labelCounters.clear();
        hydrateScene(createDefaultScene());
        saveToStorage();
      },
      saveScene() {
        saveToStorage();
      },
      selectById(id) {
        const target = editableMeshes.find((mesh) => mesh.userData.editorId === id) ?? null;
        applySelection(target);
      },
      setSelectedColor(color) {
        const selectedMesh = getSelectedMesh();
        if (!selectedMesh) {
          return;
        }

        const material = selectedMesh.material as THREE.MeshStandardMaterial;
        material.color.set(color);
        selectedMesh.userData.baseColor = color;
        syncSceneObjects();
        saveToStorage();
      },
      setTransformMode(mode) {
        transformControls.setMode(mode);
      },
    };

    if (selectedId.value) {
      editorApi.selectById(selectedId.value);
    } else if (editableMeshes[0]) {
      editorApi.selectById(editableMeshes[0].userData.editorId);
    }

    return {
      camera,
      animate: true,
      render({ time }) {
        const seconds = time * 0.001;
        grid.visible = gridVisible.value;
        ring.rotation.z = seconds * 0.18;
        fillLight.position.x = Math.cos(seconds * 0.9) * 6.2;
        fillLight.position.z = Math.sin(seconds * 0.9) * 5.4;

        if (autoSpin.value && !transformControls.dragging) {
          editableMeshes.forEach((mesh) => {
            if (mesh.userData.editorId === selectedId.value) {
              return;
            }

            mesh.rotation.y += 0.0034;
            mesh.position.y += Math.sin(seconds * 1.6 + mesh.userData.phase) * 0.0018;
          });
        }

        syncBoxHelper();
        controls.update();
        renderer.render(scene, camera);
      },
    };
  },
  {
    rendererParameters: {
      preserveDrawingBuffer: true,
    },
  },
);

function extractLabelIndex(label: string): number {
  const matched = label.match(/(\d+)$/);
  return matched ? Number(matched[1]) : 0;
}
</script>

<style scoped>
.editor-shell {
  position: relative;
  min-height: clamp(520px, 72vh, 820px);
}

.scene-host {
  min-height: inherit;
}

.editor-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  width: min(360px, calc(100% - 40px));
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
  background: rgba(6, 11, 20, 0.82);
  backdrop-filter: blur(18px);
  box-shadow: 0 12px 30px rgba(2, 6, 23, 0.26);
}

.panel-eyebrow {
  margin-bottom: 12px;
  color: #f59e0b;
  font-size: 0.76rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.stats-grid,
.button-grid,
.transform-readout {
  display: grid;
  gap: 10px;
}

.stats-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.stats-grid div,
.transform-readout div {
  padding: 12px 14px;
  border: 1px solid rgba(148, 163, 184, 0.1);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.6);
}

.stats-grid strong,
.transform-readout strong,
.selection-meta strong {
  display: block;
  color: #f8fafc;
}

.stats-grid span,
.transform-readout span,
.selection-meta span,
.save-hint,
.empty-text {
  color: #94a3b8;
  font-size: 0.92rem;
}

.button-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

button {
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
  padding: 11px 12px;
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

button.danger {
  border-color: rgba(248, 113, 113, 0.22);
  color: #fecaca;
}

.segmented {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.toggle-row,
.field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  color: #cbd5e1;
}

.toggle-row input {
  accent-color: #f59e0b;
}

.field input[type='color'] {
  width: 64px;
  height: 36px;
  border: 0;
  padding: 0;
  border-radius: 10px;
  background: transparent;
}

.object-list {
  display: grid;
  gap: 8px;
}

.object-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
}

.selection-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.editor-hud {
  position: absolute;
  left: 20px;
  bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  pointer-events: none;
}

.editor-hud span {
  padding: 10px 12px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 999px;
  background: rgba(6, 11, 20, 0.76);
  color: #cbd5e1;
  font-size: 0.88rem;
  backdrop-filter: blur(12px);
}

.save-hint {
  margin-top: 12px;
}

@media (max-width: 960px) {
  .editor-shell {
    display: flex;
    flex-direction: column;
  }

  .scene-host {
    min-height: 460px;
  }

  .editor-panel {
    position: static;
    width: auto;
    max-height: none;
    padding: 16px;
  }

  .editor-hud {
    position: static;
    padding: 0 16px 16px;
  }
}

@media (max-width: 640px) {
  .button-grid,
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .segmented {
    grid-template-columns: 1fr;
  }
}
</style>
