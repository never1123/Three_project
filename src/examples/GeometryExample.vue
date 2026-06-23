<template>
  <ExampleLayout
    title="几何体"
    summary="把常见基础几何体放到同一舞台里，方便观察体块和轮廓差异。"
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

// 用 canvas 绘制标签，再贴到 Sprite 上，避免引入额外的 2D 标注依赖。
function createLabelSprite(text: string): THREE.Sprite {
  const fontSize = 34;
  const paddingX = 16;
  const paddingY = 10;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    const material = new THREE.SpriteMaterial({ color: '#ffffff' });
    return new THREE.Sprite(material);
  }

  context.font = `600 ${fontSize}px "Segoe UI", sans-serif`;
  const textMetrics = context.measureText(text);
  const width = Math.ceil(textMetrics.width + paddingX * 2);
  const height = fontSize + paddingY * 2;

  canvas.width = width;
  canvas.height = height;

  context.font = `600 ${fontSize}px "Segoe UI", sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  context.fillStyle = 'rgba(7, 17, 29, 0.82)';
  context.beginPath();
  context.roundRect(0, 0, width, height, 18);
  context.fill();

  context.strokeStyle = 'rgba(129, 212, 250, 0.72)';
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = '#f5fbff';
  context.fillText(text, width / 2, height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });

  const sprite = new THREE.Sprite(material);
  const aspect = width / height;
  sprite.scale.set(aspect * 0.82, 0.82, 1);
  sprite.renderOrder = 10;
  return sprite;
}

useThreeExample(container, ({ scene, renderer, createOrbitControls }) => {
  scene.background = new THREE.Color('#07111d');

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 1.8, 8.4);
  const controls = createOrbitControls(camera, {
    target: [0, 0, 0],
    minDistance: 4.5,
    maxDistance: 14,
    maxPolarAngle: Math.PI / 2 - 0.04,
  });

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.2);
  rimLight.position.set(3, 5, 6);
  scene.add(ambientLight, rimLight);

  const geometryItems = [
    { label: 'Box', geometry: new THREE.BoxGeometry(1.2, 1.2, 1.2) },
    { label: 'Sphere', geometry: new THREE.SphereGeometry(0.85, 48, 48) },
    { label: 'Cone', geometry: new THREE.ConeGeometry(0.85, 1.8, 32) },
    { label: 'Torus Knot', geometry: new THREE.TorusKnotGeometry(0.55, 0.18, 128, 16) },
  ];

  const meshes = geometryItems.map(({ label, geometry }, index) => {
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshNormalMaterial({ flatShading: index === 2 }),
    );
    mesh.position.set(index * 2.2 - 3.3, 0, 0);
    scene.add(mesh);

    // 根据几何体本身的包围盒计算顶部高度，把标签放到模型正上方。
    geometry.computeBoundingBox();
    const labelSprite = createLabelSprite(label);
    const top = geometry.boundingBox?.max.y ?? 0.9;
    labelSprite.position.set(mesh.position.x, top + 1.1, 0);
    scene.add(labelSprite);

    return mesh;
  });

  return {
    camera,
    animate: true,
    render() {
      meshes.forEach((mesh, index) => {
        mesh.rotation.x += 0.006 + index * 0.001;
        mesh.rotation.y += 0.01 + index * 0.0015;
      });
      controls.update();
      renderer.render(scene, camera);
    },
  };
});
</script>
