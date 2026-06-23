<template>
  <ExampleLayout
    title="材质"
    summary="在统一光照条件下比较基础材质、标准材质、Phong 与 Lambert 材质。"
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
  scene.background = new THREE.Color('#08131e');

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 100);
  camera.position.set(0, 1.5, 8.8);
  const controls = createOrbitControls(camera, {
    target: [0, 0, 0],
    minDistance: 4.5,
    maxDistance: 14,
    maxPolarAngle: Math.PI / 2 - 0.06,
  });

  const materials = [
    new THREE.MeshBasicMaterial({ color: '#f97316' }),
    new THREE.MeshStandardMaterial({ color: '#22c55e', metalness: 0.52, roughness: 0.36 }),
    new THREE.MeshPhongMaterial({ color: '#60a5fa', shininess: 120 }),
    new THREE.MeshLambertMaterial({ color: '#facc15' }),
  ];

  const spheres = materials.map((material, index) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.78, 48, 48), material);
    mesh.position.set(index * 2.2 - 3.3, 0, 0);
    scene.add(mesh);
    return mesh;
  });

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
  const pointLight = new THREE.PointLight(0xffffff, 18, 40);
  pointLight.position.set(2.5, 4.2, 4);
  scene.add(ambientLight, pointLight);

  return {
    camera,
    animate: true,
    render({ time }) {
      pointLight.position.x = Math.sin(time * 0.0012) * 3.6;
      spheres.forEach((mesh, index) => {
        mesh.rotation.y += 0.01 + index * 0.001;
      });
      controls.update();
      renderer.render(scene, camera);
    },
  };
});
</script>
