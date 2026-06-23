<template>
  <ExampleLayout
    title="关键帧动画"
    summary="使用 AnimationMixer、AnimationClip 和 KeyframeTrack 组合一个数据驱动的关键帧示例，直接通过 tracks 的 times 和 values 驱动物体属性。"
    note="这里不再先定义路径曲线，而是创建一个 animations 配置，每个动画里包含多个 tracks，由 Three.js 根据关键帧时间和值自动插值。"
  >
    <div class="animation-shell">
      <div ref="container" class="scene-host"></div>

      <aside class="animation-panel">
        <section class="panel-card">
          <p class="panel-eyebrow">Playback</p>
          <div class="stat-grid">
            <div>
              <strong>{{ playback.playing ? '播放中' : '已暂停' }}</strong>
              <span>当前状态</span>
            </div>
            <div>
              <strong>{{ playback.speed.toFixed(2) }}x</strong>
              <span>播放速度</span>
            </div>
            <div>
              <strong>{{ status.timeLabel }}</strong>
              <span>当前时间</span>
            </div>
            <div>
              <strong>{{ status.durationLabel }}</strong>
              <span>片段时长</span>
            </div>
          </div>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Tracks</p>
          <div class="track-list">
            <span v-for="track in trackLabels" :key="track">{{ track }}</span>
          </div>
          <label class="slider-field">
            <span>播放速度</span>
            <input v-model.number="playback.speed" type="range" min="0.2" max="2" step="0.01" />
            <strong>{{ playback.speed.toFixed(2) }}</strong>
          </label>
          <div class="action-row">
            <button type="button" @click="togglePlayback">
              {{ playback.playing ? '暂停' : '继续' }}
            </button>
            <button type="button" @click="restartAnimation">重播</button>
          </div>
        </section>

        <section class="panel-card">
          <p class="panel-eyebrow">Data Driven</p>
          <p class="hint-text">位置、缩放、颜色和发光强度都直接来自 `animations[0].tracks`，每个 track 只包含 times 和 values。</p>
        </section>
      </aside>

      <div class="animation-hud">
        <span>AnimationMixer</span>
        <span>AnimationClip</span>
        <span>tracks.times</span>
        <span>tracks.values</span>
      </div>
    </div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import * as THREE from 'three';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

type TrackFactory = (
  name: string,
  times: number[],
  values: number[],
) =>
  | THREE.VectorKeyframeTrack
  | THREE.ColorKeyframeTrack
  | THREE.NumberKeyframeTrack;

interface AnimationTrackDefinition {
  label: string;
  name: string;
  times: number[];
  values: number[];
  createTrack: TrackFactory;
}

interface AnimationDefinition {
  name: string;
  duration: number;
  tracks: AnimationTrackDefinition[];
}

const animations: AnimationDefinition[] = [
  {
    name: 'orb-keyframes',
    duration: 4.8,
    tracks: [
      {
        label: 'Position',
        name: 'orb.position',
        times: [0, 0.8, 1.7, 2.9, 4.0, 4.8],
        values: [
          -4.8, 0.8, -3.8,
          -2.9, 2.2, -0.2,
          -0.4, 1.4, 2.5,
          2.1, 2.7, 1.1,
          0.8, 1.1, -2.4,
          -1.7, 1.9, 1.8,
        ],
        createTrack: (name, times, values) => new THREE.VectorKeyframeTrack(name, times, values),
      },
      {
        label: 'Scale',
        name: 'orb.scale',
        times: [0, 1.1, 2.2, 3.5, 4.8],
        values: [
          1, 1, 1,
          1.16, 1.16, 1.16,
          0.88, 0.88, 0.88,
          1.24, 1.24, 1.24,
          1.02, 1.02, 1.02,
        ],
        createTrack: (name, times, values) => new THREE.VectorKeyframeTrack(name, times, values),
      },
      {
        label: 'Color',
        name: 'orb.material.color',
        times: [0, 1.2, 2.4, 3.6, 4.8],
        values: [
          ...new THREE.Color('#38bdf8').toArray(),
          ...new THREE.Color('#f59e0b').toArray(),
          ...new THREE.Color('#34d399').toArray(),
          ...new THREE.Color('#fb7185').toArray(),
          ...new THREE.Color('#a78bfa').toArray(),
        ],
        createTrack: (name, times, values) => new THREE.ColorKeyframeTrack(name, times, values),
      },
      {
        label: 'Emissive',
        name: 'orb.material.emissiveIntensity',
        times: [0, 1.1, 2.1, 3.4, 4.8],
        values: [0.18, 0.42, 0.2, 0.48, 0.26],
        createTrack: (name, times, values) => new THREE.NumberKeyframeTrack(name, times, values),
      },
    ],
  },
];

const container = ref<HTMLElement | null>(null);

const playback = reactive({
  playing: true,
  speed: 1,
});

const status = reactive({
  timeLabel: '0.00s',
  durationLabel: `${animations[0].duration.toFixed(2)}s`,
});

const trackLabels = computed(() => animations[0].tracks.map((track) => track.label));

let restartAction: (() => void) | null = null;

function togglePlayback(): void {
  playback.playing = !playback.playing;
}

function restartAnimation(): void {
  restartAction?.();
}

useThreeExample(container, ({ scene, renderer, createOrbitControls, addCleanup }) => {
  scene.background = new THREE.Color('#07131f');
  scene.fog = new THREE.Fog('#07131f', 8, 22);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(5.8, 3.8, 7.4);

  const controls = createOrbitControls(camera, {
    target: [0, 1.2, 0],
    minDistance: 4,
    maxDistance: 16,
    maxPolarAngle: Math.PI / 2 - 0.06,
  });

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  const mainLight = new THREE.DirectionalLight(0xffffff, 2.4);
  mainLight.position.set(5, 7, 4);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(2048, 2048);

  const rimLight = new THREE.PointLight('#38bdf8', 16, 30);
  rimLight.position.set(-4, 3, -3);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(9, 96),
    new THREE.MeshStandardMaterial({
      color: '#0b1220',
      roughness: 0.96,
      metalness: 0.02,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  floor.receiveShadow = true;

  const grid = new THREE.GridHelper(12, 12, 0xf59e0b, 0x334155);
  grid.position.y = 0.001;
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.22;

  const dustPositions = new Float32Array([
    -3.6, 2.8, -2.4,
    -2.1, 1.6, 2.2,
    -0.4, 3.0, -1.1,
    1.8, 2.5, 2.6,
    3.1, 1.4, -1.9,
    2.2, 3.2, 0.6,
    -1.7, 2.2, -3.2,
    0.9, 1.8, 3.0,
  ]);
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      color: '#94a3b8',
      size: 0.06,
      transparent: true,
      opacity: 0.75,
      sizeAttenuation: true,
    }),
  );

  const rig = new THREE.Group();
  rig.name = 'rig';

  const orbMaterial = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#1d4ed8',
    emissiveIntensity: 0.18,
    roughness: 0.22,
    metalness: 0.1,
  });

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.56, 48, 48), orbMaterial);
  orb.name = 'orb';
  orb.position.set(-4.8, 0.8, -3.8);
  orb.castShadow = true;
  orb.receiveShadow = true;

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.06, 16, 64),
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: '#f59e0b',
      emissiveIntensity: 0.35,
      metalness: 0.32,
      roughness: 0.28,
    }),
  );
  halo.position.y = -0.1;
  halo.rotation.x = Math.PI / 2;
  orb.add(halo);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.82, 0.28, 48),
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.12,
      roughness: 0.74,
    }),
  );
  pedestal.position.y = 0.14;
  pedestal.receiveShadow = true;

  rig.add(orb, pedestal);
  scene.add(ambientLight, mainLight, rimLight, floor, grid, dust, rig);

  const activeAnimation = animations[0];
  const clip = new THREE.AnimationClip(
    activeAnimation.name,
    activeAnimation.duration,
    activeAnimation.tracks.map((track) => track.createTrack(track.name, track.times, track.values)),
  );
  const mixer = new THREE.AnimationMixer(rig);
  const action = mixer.clipAction(clip);
  action.setLoop(THREE.LoopRepeat, Infinity);
  action.clampWhenFinished = false;
  action.zeroSlopeAtStart = true;
  action.zeroSlopeAtEnd = true;
  action.play();

  restartAction = () => {
    action.reset();
    action.play();
    playback.playing = true;
    status.timeLabel = '0.00s';
  };

  addCleanup(() => {
    restartAction = null;
  });

  let lastTime = 0;

  return {
    camera,
    animate: true,
    cleanup() {
      mixer.stopAllAction();
      mixer.uncacheClip(clip);
      mixer.uncacheRoot(rig);
    },
    render({ time }) {
      const seconds = time * 0.001;
      const delta = lastTime === 0 ? 0 : (time - lastTime) * 0.001;
      lastTime = time;

      const safeDelta = Math.min(delta, 1 / 20);
      mixer.update(playback.playing ? safeDelta * playback.speed : 0);
      status.timeLabel = `${(action.time % activeAnimation.duration).toFixed(2)}s`;

      dust.rotation.y = seconds * 0.12;
      rimLight.position.x = Math.cos(seconds * 0.7) * 4.4;
      rimLight.position.z = Math.sin(seconds * 0.7) * 4.4;

      controls.update();
      renderer.render(scene, camera);
    },
  };
});
</script>

<style scoped>
.animation-shell {
  position: relative;
  min-height: clamp(560px, 76vh, 860px);
}

.scene-host {
  min-height: inherit;
}

.animation-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  width: min(340px, calc(100% - 40px));
  display: grid;
  gap: 12px;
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
  margin: 0 0 12px;
  color: #f59e0b;
  font-size: 0.76rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.stat-grid div {
  padding: 12px 14px;
  border: 1px solid rgba(148, 163, 184, 0.1);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.6);
}

.stat-grid strong {
  display: block;
  color: #f8fafc;
}

.stat-grid span,
.hint-text {
  color: #94a3b8;
  font-size: 0.92rem;
}

.track-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.track-list span,
.animation-hud span {
  padding: 8px 10px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.68);
  color: #cbd5e1;
  font-size: 0.84rem;
}

.slider-field {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 8px;
  align-items: center;
  color: #cbd5e1;
}

.slider-field input[type='range'] {
  width: 100%;
  accent-color: #f59e0b;
}

.action-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

button {
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
  min-height: 42px;
  padding: 0 12px;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}

button:hover {
  transform: translateY(-1px);
  border-color: rgba(245, 158, 11, 0.32);
  background: rgba(22, 34, 54, 0.9);
}

.hint-text {
  margin: 0;
  line-height: 1.6;
}

.animation-hud {
  position: absolute;
  left: 20px;
  bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  pointer-events: none;
}

@media (max-width: 960px) {
  .animation-shell {
    display: flex;
    flex-direction: column;
  }

  .scene-host {
    min-height: 460px;
  }

  .animation-panel {
    position: static;
    width: auto;
    padding: 16px;
  }

  .animation-hud {
    position: static;
    padding: 0 16px 16px;
  }
}

@media (max-width: 640px) {
  .stat-grid,
  .slider-field,
  .action-row {
    grid-template-columns: 1fr;
  }
}
</style>
