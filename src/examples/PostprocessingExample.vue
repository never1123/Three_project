<template>
  <ExampleLayout
    title="后期处理"
    summary="这个示例现在已经接入真实的 EffectComposer 和 Bloom，可作为后处理效果链起点。"
    note="如果后续要叠加描边、色调映射或 FXAA，可以继续在 composer 上追加 Pass。"
  >
    <div ref="container" class="scene-host"></div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

const container = ref<HTMLElement | null>(null);

useThreeExample(container, ({ scene, renderer, createOrbitControls }) => {
  scene.background = new THREE.Color('#04070e');

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 1.1, 6.2);
  const controls = createOrbitControls(camera, {
    target: [0, 0, 0],
    minDistance: 3.5,
    maxDistance: 12,
    maxPolarAngle: Math.PI / 2 - 0.05,
  });

  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.4, 1),
    new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#0f766e',
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.2,
    }),
  );

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  const pointLight = new THREE.PointLight(0xffffff, 18, 30);
  pointLight.position.set(3.6, 3.8, 4.4);

  scene.add(mesh, ambientLight, pointLight);

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 1.1, 0.35, 0.75);
  composer.addPass(renderPass);
  composer.addPass(bloomPass);

  return {
    camera,
    animate: true,
    onResize({ width, height }) {
      composer.setSize(width, height);
      bloomPass.resolution.set(width, height);
    },
    cleanup() {
      composer.dispose?.();
    },
    render({ time }) {
      const seconds = time * 0.001;
      mesh.rotation.x = seconds * 0.55;
      mesh.rotation.y = seconds * 0.85;
      pointLight.position.x = Math.cos(seconds) * 4;
      pointLight.position.z = Math.sin(seconds) * 4;
      controls.update();
      composer.render();
    },
  };
});
</script>
