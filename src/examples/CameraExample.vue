<template>
  <ExampleLayout
    title="相机"
    summary="每 2.2 秒切换一次透视相机和正交相机，直接观察投影视角的差异。"
    note="透视相机会保留远近缩放感，正交相机则更适合工程视图和 UI 叠加。"
  >
    <div ref="container" class="scene-host"></div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import * as THREE from 'three';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

const container = ref<HTMLElement | null>(null);

useThreeExample(container, ({ scene, renderer, addCleanup, createOrbitControls }) => {
  scene.background = new THREE.Color('#07111d');

  const perspectiveCamera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  perspectiveCamera.position.set(3.6, 2.2, 6);

  const orthoCamera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 100);
  orthoCamera.position.set(3.6, 2.2, 6);
  orthoCamera.lookAt(0, 0, 0);
  const controls = createOrbitControls(perspectiveCamera, {
    target: [0, 0, 0],
    minDistance: 4,
    maxDistance: 12,
    maxPolarAngle: Math.PI / 2 - 0.04,
  });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshNormalMaterial(),
  );
  const grid = new THREE.GridHelper(14, 14, 0xf59e0b, 0x334155);
  grid.position.y = -2;

  scene.add(mesh, grid);

  let useOrthographic = false;

  const timerId = window.setInterval(() => {
    useOrthographic = !useOrthographic;
  }, 2200);

  addCleanup(() => {
    window.clearInterval(timerId);
  });

  const updateOrthoCamera = (width: number, height: number) => {
    const aspect = width / height;
    const viewSize = 6;
    orthoCamera.left = (-viewSize * aspect) / 2;
    orthoCamera.right = (viewSize * aspect) / 2;
    orthoCamera.top = viewSize / 2;
    orthoCamera.bottom = -viewSize / 2;
    orthoCamera.updateProjectionMatrix();
  };

  return {
    camera: perspectiveCamera,
    animate: true,
    onResize({ width, height }: { width: number; height: number }) {
      updateOrthoCamera(width, height);
    },
    render() {
      const renderCamera = useOrthographic ? orthoCamera : perspectiveCamera;
      if (controls.object !== renderCamera) {
        controls.object = renderCamera;
      }

      mesh.rotation.x += 0.01;
      mesh.rotation.y += 0.014;
      controls.update();
      renderer.render(scene, renderCamera);
    },
  };
});
</script>
