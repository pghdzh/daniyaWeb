/**
 * initDaniyaBackground.ts
 * 达妮娅风格 Three.js 背景
 * 核心意象：星空漩涡、泡泡粒子、星穹蓝/樱粉渐变
 */
import * as THREE from "three";

interface Particle {
  mesh: THREE.Mesh;
  baseY: number;
  speed: number;
  amplitude: number;
  phase: number;
}

export default function initDaniyaBackground(container: HTMLElement) {
  // 基础场景
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // ----- 星空粒子（静态星点） -----
  const starsGeometry = new THREE.BufferGeometry();
  const starsCount = 400;
  const starsPositions = new Float32Array(starsCount * 3);
  const starsColors = new Float32Array(starsCount * 3);

  const colorPink = new THREE.Color("#F4A5B8");
  const colorBlue = new THREE.Color("#5B8DEF");
  const colorWhite = new THREE.Color("#FFD9E5");
  const colorGold = new THREE.Color("#D4A843");

  for (let i = 0; i < starsCount; i++) {
    const i3 = i * 3;
    // 随机分布在球形空间
    const radius = 4 + Math.random() * 4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;

    starsPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
    starsPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starsPositions[i3 + 2] = radius * Math.cos(phi) - 2;

    // 随机选择颜色（樱粉、星穹蓝、白色、金色）
    const rand = Math.random();
    let color: THREE.Color;
    if (rand < 0.35) color = colorPink;
    else if (rand < 0.65) color = colorBlue;
    else if (rand < 0.85) color = colorWhite;
    else color = colorGold;

    starsColors[i3] = color.r;
    starsColors[i3 + 1] = color.g;
    starsColors[i3 + 2] = color.b;
  }

  starsGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(starsPositions, 3)
  );
  starsGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(starsColors, 3)
  );

  const starsMaterial = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const stars = new THREE.Points(starsGeometry, starsMaterial);
  scene.add(stars);

  // ----- 泡泡粒子 -----
  const bubbleCount = 30;
  const bubbles: Particle[] = [];
  const bubbleGeometry = new THREE.SphereGeometry(0.06, 8, 8);

  for (let i = 0; i < bubbleCount; i++) {
    const isPink = Math.random() > 0.5;
    const bubbleMaterial = new THREE.MeshBasicMaterial({
      color: isPink ? 0xf4a5b8 : 0x5b8def,
      transparent: true,
      opacity: 0.3 + Math.random() * 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
    mesh.position.set(
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
      Math.random() * 4 - 2
    );

    const particle: Particle = {
      mesh,
      baseY: mesh.position.y,
      speed: 0.4 + Math.random() * 0.8,
      amplitude: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    };

    scene.add(mesh);
    bubbles.push(particle);
  }

  // ----- 中心星穹光晕（阿列夫一符号暗示） -----
  const glowGeometry = new THREE.RingGeometry(0.2, 1.2, 64);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x5b8def,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowRing = new THREE.Mesh(glowGeometry, glowMaterial);
  glowRing.position.z = -1;
  glowRing.rotation.x = Math.PI / 2;
  scene.add(glowRing);

  // 第二层光晕（金色）
  const glowGeometry2 = new THREE.RingGeometry(0.5, 1.6, 64);
  const glowMaterial2 = new THREE.MeshBasicMaterial({
    color: 0xd4a843,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.05,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowRing2 = new THREE.Mesh(glowGeometry2, glowMaterial2);
  glowRing2.position.z = -0.9;
  glowRing2.rotation.x = Math.PI / 2;
  scene.add(glowRing2);

  // 动画循环
  let animFrameId: number;
  function animate() {
    animFrameId = requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    // 星空缓慢旋转
    stars.rotation.y += 0.0002;
    stars.rotation.x += 0.0001;

    // 泡泡浮动
    for (const b of bubbles) {
      b.mesh.position.y =
        b.baseY + Math.sin(time * b.speed + b.phase) * b.amplitude;
      b.mesh.position.x += Math.cos(time * 0.3 + b.phase) * 0.002;
    }

    // 中心光晕微呼吸
    const scale = 1 + Math.sin(time * 0.8) * 0.1;
    glowRing.scale.setScalar(scale);
    glowRing2.scale.setScalar(scale * 1.1);

    renderer.render(scene, camera);
  }
  animate();

  // 尺寸响应
  function onResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener("resize", onResize);

  // 清理函数
  function cleanup() {
    cancelAnimationFrame(animFrameId);
    window.removeEventListener("resize", onResize);
    renderer.dispose();
    container.removeChild(renderer.domElement);
    // 清理资源
    starsGeometry.dispose();
    starsMaterial.dispose();
    bubbleGeometry.dispose();
    glowGeometry.dispose();
    glowMaterial.dispose();
    glowGeometry2.dispose();
    glowMaterial2.dispose();
  }

  return { cleanup };
}
