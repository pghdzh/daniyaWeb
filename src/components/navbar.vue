<template>
  <div class="daniya-sidenav-wrapper">
    <!-- 在线人数气泡徽章 -->
    <div class="online-badge" v-if="onlineCount !== null">
      <span class="badge-dot"></span>
      {{ onlineCount }}
    </div>

    <!-- 触发按钮 -->
    <button
      class="trigger-btn"
      :class="{ 'is-open': drawerOpen }"
      @click="toggleDrawer"
      aria-label="打开导航菜单"
    >
      <span class="btn-border-glow"></span>
      <span class="trigger-symbol">✦</span>
      <span class="bubble-bg"></span>
      <span class="bubble-glow"></span>
    </button>

    <!-- 遮罩层 -->
    <transition name="fade">
      <div class="overlay" v-if="drawerOpen" @click="closeDrawer"></div>
    </transition>

    <!-- 抽屉 -->
    <transition name="drawer-slide">
      <aside class="drawer" v-if="drawerOpen">
        <div class="drawer-inner">
          <div class="drawer-header">
            <h2 class="drawer-title">
              <span class="title-star">✦</span> 达妮娅
            </h2>
            <button
              class="close-btn"
              @click="closeDrawer"
              aria-label="关闭菜单"
            >
              <span class="close-icon">✕</span>
            </button>
          </div>

          <div class="online-status" v-if="onlineCount !== null">
            <span class="pulse-dot"></span>
            <span
              >当前在线 <strong>{{ onlineCount }}</strong> 人</span
            >
          </div>

          <nav class="drawer-nav">
            <RouterLink
              v-for="(item, index) in navItems"
              :key="item.name"
              :to="item.path"
              class="nav-link"
              active-class="active-link"
              @click="closeDrawer"
              :style="{ '--i': index }"
            >
              <span class="link-text">{{ item.name }}</span>
              <span class="link-underline"></span>
            </RouterLink>

            <a
              href="https://slty.site/#/redirector"
              target="_blank"
              rel="noopener"
              class="nav-link external-link"
              :style="{ '--i': navItems.length }"
              @click="closeDrawer"
            >
              <span class="link-text">霜落映界</span>
              <span class="link-underline"></span>
            </a>
          </nav>

          <!-- 达妮娅团子模型展示区 -->
          <div class="model-display" ref="modelContainer">
            <canvas
              ref="modelCanvas"
              class="model-canvas"
              aria-label="达妮娅团子模型"
            ></canvas>
          </div>

          <!-- BGM 播放区域 -->
          <div class="bgm-section">
            <div class="bgm-header">
              <button
                class="bgm-toggle-btn"
                @click="toggleBgm"
                :class="{ playing: isBgmPlaying }"
              >
                <span class="bgm-icon">{{ isBgmPlaying ? "❚❚" : "▶" }}</span>
                <span class="bgm-label">{{
                  currentTrackName || "未选择"
                }}</span>
              </button>
            </div>
            <!-- 歌词展示区 -->
            <transition name="lyric-fade">
              <div class="lyric-display" v-if="isBgmPlaying && currentLyric">
                <p class="lyric-line">{{ currentLyric }}</p>
              </div>
            </transition>
          </div>

          <div class="drawer-footer">
            <div class="golden-ribbon"></div>
            <p class="footer-quote">
              "不要看，不要听，然后忘掉吧......有些事情，还是不知道比较幸福。"
            </p>
          </div>
        </div>
      </aside>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import { io } from "socket.io-client";
import * as THREE from "three";

const navItems = [
  { name: "首页", path: "/" },
  { name: "人物介绍", path: "/timeLine" },
  { name: "留言板", path: "/message" },
  { name: "图集", path: "/gallery" },
  { name: "资源分享", path: "/resources" },
  { name: "AI对话", path: "/talk" },
  { name: "小游戏", path: "/game" },
  { name: "曲库", path: "/music" },
  { name: "文本分享", path: "/wiki" },
];

const drawerOpen = ref(false);
const onlineCount = ref<number | null>(null);
const modelCanvas = ref<HTMLCanvasElement | null>(null);

function toggleDrawer() {
  drawerOpen.value = !drawerOpen.value;
  if (drawerOpen.value) {
    nextTick(() => initThreeJS());
  } else {
    cleanupThreeJS();
  }
}
function closeDrawer() {
  drawerOpen.value = false;
  cleanupThreeJS();
}

const siteId = "daniya";
const socket = io(import.meta.env.VITE_API_BASE_URL, { query: { siteId } });

onMounted(() => {
  socket.on("onlineCount", (count: number) => {
    onlineCount.value = count;
  });
});

onBeforeUnmount(() => {
  socket.off("onlineCount"); // 修复：移除监听，避免内存泄漏
  socket.disconnect();
  cleanupThreeJS();
  stopBgm();
});

/* ========== Three.js 模型加载与动画 ========== */
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let renderer: THREE.WebGLRenderer | null = null;
let modelMesh: THREE.Group | THREE.SkinnedMesh | null = null;
let animFrameId = 0;
let clock: THREE.Clock | null = null;

async function initThreeJS() {
  const canvas = modelCanvas.value;
  if (!canvas || renderer) return;

  try {
    const { MMDLoader } = await import(
      "three/examples/jsm/loaders/MMDLoader.js"
    );
    const container = canvas.parentElement!;
    const width = container.clientWidth || 240;
    const height = container.clientHeight || 200;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.2, 4.5);
    camera.lookAt(0, 0.6, 0);

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(2, 3, 4);
    scene.add(dirLight);
    const backLight = new THREE.DirectionalLight(0xf4a5b8, 0.4);
    backLight.position.set(-1, 0.5, -2);
    scene.add(backLight);

    const loader = new MMDLoader();
    const mesh: any = await new Promise((resolve, reject) => {
      loader.load(
        "/daniya/model.pmx",
        (m: any) => resolve(m),
        () => {},
        (err: any) => reject(err)
      );
    });

    modelMesh = mesh;
    scene.add(mesh);
    mesh.scale.set(0.08, 0.08, 0.08);
    mesh.position.set(0, 0.4, 0);

    clock = new THREE.Clock();
    animate();
  } catch (err) {
    console.error("模型加载失败:", err);
  }
}

function animate() {
  if (!scene || !camera || !renderer || !modelMesh) return;
  animFrameId = requestAnimationFrame(animate);

  const elapsed = clock!.getElapsedTime();
  const xOffset = Math.sin(elapsed * 1.8) * 0.35;
  const yBob = Math.abs(Math.sin(elapsed * 2.5)) * 0.1;
  const yFloat = Math.sin(elapsed * 0.8) * 0.06;
  const zTilt = Math.sin(elapsed * 1.2) * 0.1;

  modelMesh.position.x = xOffset;
  modelMesh.position.y = 0.4 + yBob + yFloat;
  modelMesh.rotation.z = zTilt;
  modelMesh.rotation.y = Math.sin(elapsed * 0.5) * 0.15;

  renderer.render(scene, camera);
}

function cleanupThreeJS() {
  cancelAnimationFrame(animFrameId);
  if (renderer) {
    renderer.dispose();
    renderer = null;
  }
  if (scene) {
    scene.clear();
    scene = null;
  }
  modelMesh = null;
  clock = null;
}

/* ========== BGM 播放与歌词解析 ========== */
const isBgmPlaying = ref(false);
const currentLyric = ref("");
let audioElement: HTMLAudioElement | null = null;
let lrcLines: Array<{ time: number; text: string }> = [];
let lyricTimer: number | null = null;

// 歌曲列表
const tracks = [
  {
    name: "坠入虚无",
    url:
      import.meta.env.VITE_API_BASE_URL +
      "/music/坠入虚无（Decensus Ad Nihilum）.mp3",
    lrc: "/坠入虚无.lrc",
  },
  {
    name: "直到下次再见",
    url:
      import.meta.env.VITE_API_BASE_URL +
      "/music/直到下次再见（Dasvidaniya）.mp3",
    lrc: "/直到下次再见（Dasvidaniya）.lrc",
  },
  {
    name: "天ノ弱 -うぃんぐPiano Ver.-",
    url:
      import.meta.env.VITE_API_BASE_URL +
      "/music/天ノ弱 -うぃんぐPiano Ver.-.mp3",
    lrc: "/天ノ弱 -うぃんぐPiano Ver.-.lrc",
  },
];

// 当前播放的歌曲索引
let currentTrackIndex = -1;
// 当前歌曲名称（响应式显示）
const currentTrackName = ref("");

async function fetchLrc(
  url: string
): Promise<Array<{ time: number; text: string }>> {
  try {
    const response = await fetch(url);
    const text = await response.text();
    return parseLrc(text);
  } catch (err) {
    console.error("歌词加载失败:", err);
    return [];
  }
}

function parseLrc(lrcText: string): Array<{ time: number; text: string }> {
  const lines = lrcText.split("\n");
  const result: Array<{ time: number; text: string }> = [];
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;

  for (const line of lines) {
    const match = line.match(timeRegex);
    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const milliseconds = parseInt(match[3].padEnd(3, "0"), 10);
      const totalSeconds = minutes * 60 + seconds + milliseconds / 1000;
      const text = line.replace(timeRegex, "").trim();
      if (text) {
        result.push({ time: totalSeconds, text });
      }
    }
  }
  return result.sort((a, b) => a.time - b.time);
}

function syncLyric(): void {
  if (!audioElement || lrcLines.length === 0) return;
  const currentTime = audioElement.currentTime;
  let activeLine = "";
  for (let i = lrcLines.length - 1; i >= 0; i--) {
    if (currentTime >= lrcLines[i].time) {
      activeLine = lrcLines[i].text;
      break;
    }
  }
  currentLyric.value = activeLine;
}

function startLyricSync(): void {
  if (lyricTimer) clearInterval(lyricTimer);
  lyricTimer = window.setInterval(() => syncLyric(), 200);
}

function stopLyricSync(): void {
  if (lyricTimer) {
    clearInterval(lyricTimer);
    lyricTimer = null;
  }
  currentLyric.value = "";
}

async function playTrack(index: number) {
  if (index < 0 || index >= tracks.length) return;

  stopLyricSync(); // 显式停止旧歌词同步

  const track = tracks[index];
  currentTrackIndex = index;
  currentTrackName.value = track.name;

  lrcLines = await fetchLrc(track.lrc);

  if (audioElement) {
    audioElement.pause();
    audioElement.removeEventListener("ended", onTrackEnded);
  }

  audioElement = new Audio(track.url);
  audioElement.preload = "auto";
  audioElement.addEventListener("ended", onTrackEnded);
  audioElement.volume = 0.6;
  try {
    await audioElement.play();
    isBgmPlaying.value = true;
    startLyricSync();
  } catch (err) {
    console.error("BGM 播放失败:", err);
    isBgmPlaying.value = false;
  }
}

function onTrackEnded() {
  let nextIndex;
  do {
    nextIndex = Math.floor(Math.random() * tracks.length);
  } while (tracks.length > 1 && nextIndex === currentTrackIndex);

  playTrack(nextIndex);
}

async function toggleBgm(): Promise<void> {
  if (isBgmPlaying.value) {
    audioElement?.pause();
    isBgmPlaying.value = false;
    stopLyricSync();
  } else {
    if (!audioElement || currentTrackIndex < 0) {
      const randomIndex = Math.floor(Math.random() * tracks.length);
      await playTrack(randomIndex);
    } else {
      try {
        // 如果歌曲已结束则重新加载当前曲目
        if (audioElement.ended) {
          await playTrack(currentTrackIndex);
        } else {
          await audioElement.play();
          isBgmPlaying.value = true;
          startLyricSync();
        }
      } catch (err) {
        console.error("播放失败:", err);
        isBgmPlaying.value = false;
      }
    }
  }
}

function stopBgm(): void {
  if (audioElement) {
    audioElement.pause();
    audioElement.currentTime = 0;
    audioElement.removeEventListener("ended", onTrackEnded);
    audioElement = null;
  }
  isBgmPlaying.value = false;
  stopLyricSync();
  currentTrackIndex = -1;
  currentTrackName.value = "";
}
</script>
<style scoped lang="scss">
/* ============================================
   达妮娅隐藏式侧边导航 – 完整版
   ============================================ */
.daniya-sidenav-wrapper {
  position: fixed;
  top: 44px;
  left: 24px;
  z-index: 1100;
  font-family: "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif;
}

/* 在线人数徽章 */
.online-badge {
  position: absolute;
  top: -28px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(26, 37, 64, 0.85);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(212, 168, 67, 0.3);
  border-radius: 20px;
  padding: 2px 10px;
  font-size: 12px;
  color: #f0edf5;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4), 0 0 8px rgba(244, 165, 184, 0.15);
  animation: badgeFloat 3s ease-in-out infinite;
  z-index: 10;
  .badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #5b8def;
    box-shadow: 0 0 8px #5b8def;
  }
}

/* 触发按钮 */
.trigger-btn {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f4a5b8 0%, #5b8def 80%);
  border: none;
  box-shadow: 0 8px 24px rgba(244, 165, 184, 0.3),
    0 0 20px rgba(91, 141, 239, 0.2);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  animation: bubbleFloat 4s ease-in-out infinite;

  .btn-border-glow {
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    background: conic-gradient(
      from 0deg,
      transparent 0%,
      rgba(244, 165, 184, 0.7) 25%,
      rgba(91, 141, 239, 0.7) 50%,
      rgba(212, 168, 67, 0.6) 75%,
      transparent 100%
    );
    animation: borderGlowSpin 8s linear infinite;
    z-index: -1;
    filter: blur(4px);
  }
  .trigger-symbol {
    font-size: 24px;
    color: #ffd9e5;
    text-shadow: 0 2px 10px rgba(255, 217, 229, 0.6);
    position: relative;
    z-index: 2;
    transition: transform 0.3s;
  }
  .bubble-bg {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba(255, 255, 255, 0.25) 0%,
      transparent 60%
    );
    opacity: 0.7;
  }
  .bubble-glow {
    position: absolute;
    inset: -8px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(244, 165, 184, 0.2) 0%,
      transparent 70%
    );
    animation: glowPulse 2.5s ease-in-out infinite alternate;
    z-index: -1;
  }
  &:hover {
    transform: scale(1.1);
    box-shadow: 0 12px 32px rgba(244, 165, 184, 0.5),
      0 0 30px rgba(91, 141, 239, 0.4);
    .trigger-symbol {
      transform: rotate(15deg) scale(1.1);
    }
  }
  &.is-open {
    opacity: 0;
    pointer-events: none;
  }
}

/* 遮罩 */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  z-index: 1200;
}

/* 抽屉 */
.drawer {
  position: fixed;
  top: 0;
  left: 0;
  width: 340px;
  max-width: 85vw;
  height: 100vh;
  background: linear-gradient(180deg, #1a2540 0%, #101a30 100%);
  border-right: 1px solid rgba(212, 168, 67, 0.15);
  box-shadow: 12px 0 40px rgba(0, 0, 0, 0.7);
  z-index: 1300;
  overflow-y: auto;
  overflow-x: hidden;
  background-image: radial-gradient(
      circle at 20% 30%,
      rgba(91, 141, 239, 0.04) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 80% 70%,
      rgba(244, 165, 184, 0.03) 0%,
      transparent 50%
    );
}

.drawer-inner {
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
}
.drawer-title {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 2px;
  background: linear-gradient(90deg, #f4a5b8, #5b8def);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  .title-star {
    font-size: 24px;
    background: none;
    -webkit-text-fill-color: #d4a843;
    margin-right: 6px;
    animation: goldStarShine 2s ease-in-out infinite alternate;
  }
}
.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;

  color: #f0edf5;
  transition: all 0.2s;
  &:hover {
    background: rgba(244, 165, 184, 0.2);
    border-color: #f4a5b8;
    .close-icon {
      transform: rotate(90deg);
    }
  }
  .close-icon {
    font-size: 18px;
    transition: transform 0.3s;
  }
}

.online-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: rgba(26, 37, 64, 0.6);
  border-radius: 24px;
  margin-bottom: 28px;
  font-size: 14px;
  color: #c0c8d8;
  border: 1px solid rgba(212, 168, 67, 0.15);
  .pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #5b8def;
    box-shadow: 0 0 10px #5b8def;
    animation: pulse 1.8s infinite;
  }
  strong {
    color: #f4a5b8;
    font-weight: 700;
  }
}

.drawer-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}
.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  padding: 12px 18px;
  border-radius: 12px;
  text-decoration: none;
  color: #c0c8d8;
  font-weight: 500;
  font-size: 15px;
  letter-spacing: 1px;
  transition: all 0.25s ease;
  opacity: 0;
  transform: translateX(-20px);
  animation: linkSlideIn 0.4s forwards,
    cursorAnimation_link 1s infinite step-start;
  animation-delay: calc(0.06s * var(--i));
  &:hover {
    background: rgba(91, 141, 239, 0.1);
    color: #fff;
    transform: translateX(6px);
    .link-underline {
      width: 60%;
    }
  }
  .link-underline {
    position: absolute;
    bottom: 6px;
    left: 18px;
    width: 0%;
    height: 3px;
    border-radius: 3px;
    background: linear-gradient(90deg, #f4a5b8, #5b8def);
    transition: width 0.3s cubic-bezier(0.2, 0.9, 0.2, 1);
  }
  &.active-link {
    background: rgba(91, 141, 239, 0.15);
    color: #fff;
    font-weight: 700;
    &::before {
      content: "";
      position: absolute;
      inset: -2px;
      border-radius: 12px;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(244, 165, 184, 0.6) 30%,
        rgba(91, 141, 239, 0.6) 50%,
        rgba(212, 168, 67, 0.5) 70%,
        transparent 100%
      );
      background-size: 200% 100%;
      animation: activeGlowFlow 4s linear infinite;
      z-index: -1;
      filter: blur(1px);
    }
    .link-underline {
      width: 60%;
      background: #d4a843;
    }
  }
  &.external-link::after {
    content: " ↗";
    font-size: 12px;
    opacity: 0.6;
  }
}

/* 模型展示区 */
.model-display {
  position: relative;
  width: 100%;
  height: 180px;
  margin: 8px 0;
  .model-canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
}

/* BGM 播放区域 */
.bgm-section {
  margin: 8px 0 12px;
  display: flex;
  flex-direction: column;
  align-items: center;

  .bgm-header {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .bgm-toggle-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 20px;
    border-radius: 24px;
    background: rgba(26, 37, 64, 0.6);
    border: 1px solid rgba(244, 165, 184, 0.3);
    color: #f0edf5;

    font-family: inherit;
    font-size: 0.9rem;
    transition: all 0.25s ease;
    backdrop-filter: blur(4px);

    .bgm-icon {
      font-size: 0.8rem;
      color: #f4a5b8;
    }

    .bgm-label {
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    &:hover {
      border-color: #f4a5b8;
      background: rgba(244, 165, 184, 0.1);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(244, 165, 184, 0.15);
    }

    &.playing {
      border-color: #5b8def;
      background: rgba(91, 141, 239, 0.15);
      box-shadow: 0 0 12px rgba(91, 141, 239, 0.2);
      .bgm-icon {
        color: #5b8def;
      }
    }
  }

  .lyric-display {
    margin-top: 10px;
    padding: 8px 16px;
    border-radius: 12px;
    background: rgba(26, 37, 64, 0.4);
    border: 1px solid rgba(212, 168, 67, 0.1);
    text-align: center;
    max-width: 100%;
    overflow: hidden;

    .lyric-line {
      margin: 0;
      font-size: 0.85rem;
      color: #ffd9e5;
      font-style: italic;
      letter-spacing: 0.5px;
      text-shadow: 0 0 8px rgba(244, 165, 184, 0.3);
      animation: lyricGlow 3s ease-in-out infinite;
    }
  }
}

.lyric-fade-enter-active,
.lyric-fade-leave-active {
  transition: all 0.35s ease;
}
.lyric-fade-enter-from,
.lyric-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.drawer-footer {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid rgba(212, 168, 67, 0.15);
  text-align: center;
}
.golden-ribbon {
  height: 3px;
  background: linear-gradient(90deg, transparent, #d4a843, transparent);
  margin-bottom: 16px;
  opacity: 0.6;
}
.footer-quote {
  font-style: italic;
  color: #8a8fa0;
  font-size: 13px;
  letter-spacing: 0.5px;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.drawer-slide-enter-active {
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.drawer-slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.5, 0, 0.75, 0);
}
.drawer-slide-enter-from,
.drawer-slide-leave-to {
  transform: translateX(-100%);
}

/* 动画关键帧 */
@keyframes linkSlideIn {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}
@keyframes badgeFloat {
  0%,
  100% {
    transform: translateX(-50%) translateY(0);
  }
  50% {
    transform: translateX(-50%) translateY(-3px);
  }
}
@keyframes glowPulse {
  0% {
    opacity: 0.5;
    transform: scale(0.95);
  }
  100% {
    opacity: 0.9;
    transform: scale(1.1);
  }
}
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(91, 141, 239, 0.7);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(91, 141, 239, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(91, 141, 239, 0);
  }
}
@keyframes borderGlowSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
@keyframes activeGlowFlow {
  from {
    background-position: 200% 50%;
  }
  to {
    background-position: -200% 50%;
  }
}
@keyframes goldStarShine {
  from {
    filter: drop-shadow(0 0 4px rgba(212, 168, 67, 0.4));
  }
  to {
    filter: drop-shadow(0 0 12px rgba(212, 168, 67, 0.8));
  }
}
@keyframes lyricGlow {
  0%,
  100% {
    text-shadow: 0 0 6px rgba(244, 165, 184, 0.2);
  }
  50% {
    text-shadow: 0 0 14px rgba(244, 165, 184, 0.4);
  }
}

/* 移动端 */
@media (max-width: 768px) {
  .daniya-sidenav-wrapper {
    top: 66px;
    left: 16px;
  }
  .trigger-btn {
    width: 48px;
    height: 48px;
    .trigger-symbol {
      font-size: 20px;
    }
  }
  .online-badge {
    top: -24px;
    font-size: 11px;
    padding: 2px 8px;
  }
  .drawer {
    width: 100vw;
    max-width: none;
    border-right: none;
  }
  .model-display {
    height: 140px;
  }
}
</style>
