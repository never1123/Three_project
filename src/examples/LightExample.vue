<template>
  <ExampleLayout
    title="灯光"
    summary="环境光、方向光和点光源组合后，材质会产生更明显的层次和阴影。"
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
  scene.background = new THREE.Color('#08111b');

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 1.8, 7);
  const controls = createOrbitControls(camera, {
    target: [0, -0.35, 0],
    minDistance: 3.5,
    maxDistance: 12,
    maxPolarAngle: Math.PI / 2 - 0.05,
  });

  const stage = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.4, 0.5, 48),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9, metalness: 0.1 }),
  );
  stage.position.y = -1.45;
  stage.receiveShadow = true;

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.MeshStandardMaterial({ color: '#86efac', roughness: 0.24, metalness: 0.08 }),
  );
  sphere.castShadow = true;

  const ambient = new THREE.AmbientLight(0xffffff, 0.36);
  const directional = new THREE.DirectionalLight(0xffffff, 1.8);
  directional.position.set(3, 5, 4);
  directional.castShadow = true;

  const point = new THREE.PointLight(0xf97316, 18, 20);
  point.position.set(-2.8, 1.5, 2.6);

  scene.add(stage, sphere, ambient, directional, point);

  return {
    camera,
    animate: true,
    render({ time }) {
      point.position.z = Math.cos(time * 0.001) * 3;
      sphere.rotation.y += 0.012;
      controls.update();
      renderer.render(scene, camera);
    },
  };
});
</script>
