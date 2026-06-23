import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type Cleanup = () => void;

interface ResizeSize {
  width: number;
  height: number;
}

interface OrbitControlsOptions {
  target?: THREE.Vector3 | [number, number, number];
  enablePan?: boolean;
  enableZoom?: boolean;
  minDistance?: number;
  maxDistance?: number;
  minPolarAngle?: number;
  maxPolarAngle?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
}

interface ExampleRenderContext {
  time: number;
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  camera: THREE.Camera;
}

interface ThreeExampleOptions {
  rendererParameters?: THREE.WebGLRendererParameters;
  configureRenderer?: (renderer: THREE.WebGLRenderer) => void;
}

interface ExampleSetupContext {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  container: HTMLElement;
  addCleanup: (callback: Cleanup) => void;
  createOrbitControls: (camera: THREE.Camera, options?: OrbitControlsOptions) => OrbitControls;
  setCamera: (camera: THREE.Camera) => void;
  getSize: () => ResizeSize;
}

interface ExampleLifecycle {
  camera?: THREE.Camera;
  animate?: boolean;
  onResize?: (size: ResizeSize) => void;
  render?: (context: ExampleRenderContext) => void;
  cleanup?: Cleanup;
}

type SetupExample = (context: ExampleSetupContext) => ExampleLifecycle | void;

type DisposableMaterial = THREE.Material & Record<string, unknown>;
type DisposableObject = THREE.Object3D & {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
};

function isDisposableTexture(value: unknown): value is { dispose: () => void; minFilter?: unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'dispose' in value &&
    typeof value.dispose === 'function' &&
    'minFilter' in value
  );
}

function disposeMaterial(material: DisposableMaterial): void {
  Object.values(material).forEach((value) => {
    if (isDisposableTexture(value)) {
      value.dispose();
    }
  });

  material.dispose();
}

function disposeScene(scene: THREE.Scene): void {
  scene.traverse((object: THREE.Object3D) => {
    const target = object as DisposableObject;

    if (target.geometry) {
      target.geometry.dispose();
    }

    if (!target.material) {
      return;
    }

    if (Array.isArray(target.material)) {
      target.material.forEach((material: THREE.Material) => disposeMaterial(material as DisposableMaterial));
      return;
    }

    disposeMaterial(target.material as DisposableMaterial);
  });
}

export function useThreeExample(
  containerRef: Ref<HTMLElement | null>,
  setup: SetupExample,
  options: ThreeExampleOptions = {},
): void {
  let teardown: Cleanup = () => {};

  onMounted(() => {
    const container = containerRef.value;

    if (!container) {
      return;
    }

    const scene = new THREE.Scene();
    // 初始化渲染器
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      ...options.rendererParameters,
    });
    // 配置渲染器
    // 设置像素比
    // 设置输出颜色空间
    // 开启阴影映射
    // 设置阴影映射类型
    // 调用自定义配置函数
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    options.configureRenderer?.(renderer);

    container.appendChild(renderer.domElement);

    let frameId: number | null = null;
    let activeCamera: THREE.Camera | null = null;
    let onResizeHandler: ExampleLifecycle['onResize'];
    let example: ExampleLifecycle = {};
    const cleanups: Cleanup[] = [];

    const renderFrame = (time: number) => {
      if (!activeCamera) {
        return;
      }

      if (typeof example.render === 'function') {
        example.render({
          time,
          scene,
          renderer,
          camera: activeCamera,
        });
        return;
      }

      renderer.render(scene, activeCamera);
    };

    const updateRendererSize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);

      if (activeCamera && activeCamera instanceof THREE.PerspectiveCamera) {
        activeCamera.aspect = width / height;
        activeCamera.updateProjectionMatrix();
      }

      onResizeHandler?.({ width, height });
    };

    example =
      setup({
        scene,
        renderer,
        container,
        addCleanup(callback) {
          cleanups.push(callback);
        },
        createOrbitControls(camera, options = {}) {
          const controls = new OrbitControls(camera, renderer.domElement);
          controls.enableDamping = true;
          controls.dampingFactor = 0.06;

          if (options.target) {
            if (Array.isArray(options.target)) {
              controls.target.set(...options.target);
            } else {
              controls.target.copy(options.target);
            }
          }

          if (typeof options.enablePan === 'boolean') {
            controls.enablePan = options.enablePan;
          }

          if (typeof options.enableZoom === 'boolean') {
            controls.enableZoom = options.enableZoom;
          }

          if (typeof options.minDistance === 'number') {
            controls.minDistance = options.minDistance;
          }

          if (typeof options.maxDistance === 'number') {
            controls.maxDistance = options.maxDistance;
          }

          if (typeof options.minPolarAngle === 'number') {
            controls.minPolarAngle = options.minPolarAngle;
          }

          if (typeof options.maxPolarAngle === 'number') {
            controls.maxPolarAngle = options.maxPolarAngle;
          }

          if (typeof options.autoRotate === 'boolean') {
            controls.autoRotate = options.autoRotate;
          }

          if (typeof options.autoRotateSpeed === 'number') {
            controls.autoRotateSpeed = options.autoRotateSpeed;
          }

          controls.update();
          cleanups.push(() => controls.dispose());
          return controls;
        },
        setCamera(camera) {
          activeCamera = camera;
          updateRendererSize();
        },
        getSize() {
          return {
            width: Math.max(container.clientWidth, 1),
            height: Math.max(container.clientHeight, 1),
          };
        },
      }) ?? {};

    if (example.camera) {
      activeCamera = example.camera;
    }

    onResizeHandler = example.onResize;

    if (typeof example.cleanup === 'function') {
      cleanups.push(example.cleanup);
    }

    updateRendererSize();
    renderFrame(0);

    const resizeObserver = new ResizeObserver(() => {
      updateRendererSize();
      renderFrame(0);
    });

    resizeObserver.observe(container);

    if (example.animate) {
      const tick = (time: number) => {
        frameId = window.requestAnimationFrame(tick);
        renderFrame(time);
      };

      frameId = window.requestAnimationFrame(tick);
    }

    teardown = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      resizeObserver.disconnect();
      cleanups.reverse().forEach((callback) => callback());
      disposeScene(scene);
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  });

  onBeforeUnmount(() => {
    teardown();
  });
}
