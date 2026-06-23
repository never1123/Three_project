<template>
  <ExampleLayout
    title="模型加载"
    summary="这里保留了 GLTFLoader 接入位置，适合后续直接替换成真实模型资源。"
    note="把模型放到 public/models 后，可以在当前组件里直接调用 loader.load() 接入。"
  >
    <div ref="container" class="scene-host"></div>
  </ExampleLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import ExampleLayout from '../components/ExampleLayout.vue';
import { useThreeExample } from '../composables/useThreeExample';

const container = ref<HTMLElement | null>(null);

useThreeExample(container, ({ scene, renderer, createOrbitControls }) => {
  scene.background = new THREE.Color('#07101a');

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 100);
  camera.position.set(0, 1.2, 6);
  const controls = createOrbitControls(camera, {
    target: [0, 0, 0],
    minDistance: 3.5,
    maxDistance: 12,
    maxPolarAngle: Math.PI / 2 - 0.05,
  });

  scene.userData.loader = new GLTFLoader();

  const placeholder = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1, 0.3, 160, 24),
    new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.42,
      metalness: 0.36,
      wireframe: true,
    }),
  );

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(3, 5, 4);

  scene.add(placeholder, ambientLight, keyLight, new THREE.AxesHelper(2.8));

  return {
    camera,
    animate: true,
    render() {
      placeholder.rotation.x += 0.008;
      placeholder.rotation.y += 0.01;
      controls.update();
      renderer.render(scene, camera);
    },
  };
});
</script>
