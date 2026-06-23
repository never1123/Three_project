<template>
  <ExampleLayout
    title="基础场景"
    summary="一个最小但完整的 Three.js 场景，包含网格、地面、灯光和连续渲染。"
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

useThreeExample(container, ({ scene, renderer, createOrbitControls }) => {
  scene.background = new THREE.Color('#07111d');

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(3.4, 2.3, 5.2);
  const controls = createOrbitControls(camera, {
    target: [0, 0, 0],
    minDistance: 3,
    maxDistance: 12,
    maxPolarAngle: Math.PI / 2 - 0.08,
  });

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.6, 1.6),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      metalness: 0.16,
      roughness: 0.34,
    }),
  );
  cube.castShadow = true;

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 64),
    new THREE.ShadowMaterial({ opacity: 0.24 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.45;
  ground.receiveShadow = true;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.8);
  mainLight.position.set(4, 6, 3);
  mainLight.castShadow = true;

  scene.add(cube, ground, ambientLight, mainLight);

  return {
    camera,
    animate: true,
    render() {
      cube.rotation.x += 0.01;
      cube.rotation.y += 0.014;
      controls.update();
      renderer.render(scene, camera);
    },
  };
});
</script>
