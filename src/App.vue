<template>
  <div id="app">
    <transition name="fade" mode="out-in">
      <!-- 开屏欢迎页 -->
      <div
        v-if="showIntro"
        key="intro"
        class="intro-container"
        @click="showIntro = false"
      >
        <!-- 背景视频 -->
        <video
          class="video-background"
          :src="videoSrc"
          autoplay
          muted
          loop
          playsinline
        ></video>

        <!-- 暗曜蓝半透明渐变叠加层 -->
        <div class="video-overlay"></div>

        <!-- CSS 动态装饰层 -->
        <div class="bg-decor" aria-hidden="true">
          <!-- 星空点阵 -->
          <div class="stars"></div>
          <!-- 漂浮泡泡 -->
          <div class="bubbles">
            <span
              v-for="i in 12"
              :key="i"
              class="bubble"
              :style="getBubbleStyle(i)"
            ></span>
          </div>
          <!-- 底部金色流光丝带 -->
          <div class="golden-ribbon"></div>
          <!-- 中央光晕呼吸 -->
          <div class="glow-ring"></div>
        </div>

        <div class="intro-content" aria-live="polite">
          <div class="intro-inner">
            <div class="typewriter-wrap">
              <p class="typewriter">{{ displayText }}</p>
            </div>
            <div class="skip-hint">轻触任意位置进入</div>
          </div>
        </div>
      </div>

      <!-- 主页内容 -->
      <div v-else key="main" class="app-main">
        <Navbar />
        <main class="main-content">
          <RouterView />
        </main>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { RouterView } from "vue-router";
import Navbar from "@/components/navbar.vue"; // 达妮娅侧边导航组件

const showIntro = ref(true);
const videoSrc = ref("");

// 达妮娅风格台词
const lines = [
  "娅娅是好女孩",
  "哈啊……今天也打个盹吧。",
  "如果世界本就由谎言构成，我们又何必害怕遭到欺骗呢。",
  "偶尔也想懒洋洋地什么都不做。",
  "就算你有一天真的坠入了虚无之中，也不必害怕就是了……因为一片虚无中，会有我在",
  "衷心地祝愿你在未来的旅途中，能够持续地感知幸福，不被任何荒诞与痛苦击倒。",
  "见到我很意外吗？哈哈，别紧张嘛，我说过我们会再见面的。",
] as const;

const displayText = ref("");
let typingTimer: number | null = null;
const typingSpeed = 150;

function pickRandomLine(): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

function startOnceType(line: string) {
  const reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    displayText.value = line;
    return;
  }

  let i = 0;
  typingTimer = window.setInterval(() => {
    i++;
    displayText.value = line.slice(0, i);
    if (i >= line.length && typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, typingSpeed);
}

// 泡泡随机样式
const getBubbleStyle = (i: number) => {
  const positions = [
    { top: "10%", left: "8%" },
    { top: "22%", left: "88%" },
    { top: "38%", left: "15%" },
    { top: "52%", left: "82%" },
    { top: "65%", left: "10%" },
    { top: "78%", left: "90%" },
    { top: "30%", left: "50%" },
    { top: "58%", left: "40%" },
    { top: "18%", left: "68%" },
    { top: "72%", left: "55%" },
    { top: "45%", left: "78%" },
    { top: "85%", left: "35%" },
  ];
  const delays = [
    "0s",
    "1.5s",
    "3s",
    "4.5s",
    "6s",
    "7.5s",
    "1s",
    "2.5s",
    "4s",
    "5.5s",
    "7s",
    "8.5s",
  ];
  const durations = [
    "8s",
    "7s",
    "9s",
    "6s",
    "10s",
    "7.5s",
    "8.5s",
    "6.5s",
    "9.5s",
    "7s",
    "8s",
    "6s",
  ];
  const sizes = [
    "12px",
    "8px",
    "16px",
    "10px",
    "14px",
    "9px",
    "15px",
    "11px",
    "13px",
    "10px",
    "14px",
    "12px",
  ];
  const pos = positions[(i - 1) % positions.length];
  return {
    top: pos.top,
    left: pos.left,
    animationDelay: delays[(i - 1) % delays.length],
    animationDuration: durations[(i - 1) % durations.length],
    width: sizes[(i - 1) % sizes.length],
    height: sizes[(i - 1) % sizes.length],
  };
};

onMounted(() => {
  // 视频路径（保留原动态逻辑，可自行替换为达妮娅专属视频）
  const isMobile = window.innerWidth <= 768;
  const folder = isMobile ? "/mp2" : "/mp1";
  const index = Math.floor(Math.random() * 3) + 1;
  videoSrc.value = `${folder}/1 (${index}).mp4`;

  // 6秒后自动进入主页
  const autoTimer = setTimeout(() => {
    showIntro.value = false;
  }, 6000);

  const line = pickRandomLine();
  setTimeout(() => startOnceType(line), 200);

  onBeforeUnmount(() => {
    clearTimeout(autoTimer);
    if (typingTimer) clearInterval(typingTimer);
  });
});
</script>

<style scoped lang="scss">
/* ===== 达妮娅开屏页配色 ===== */
$deep-bg: #1a2540;
$overlay-start: #1e3050; // 替代 lighten($deep-bg, 5%)
$overlay-end: #0f1a30;
$pink: #f4a5b8;
$pink-light: #ffd9e5;
$blue: #5b8def;
$gold: #d4a843;
$muted-text: #f0edf5;

#app {
  position: relative;
  min-height: 100vh;
  background: $deep-bg;
  font-family: "Cinzel", "Noto Serif SC", "Inter", serif;
  animation: cursorAnimation 1s infinite step-start;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.8s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 开屏容器 */
.intro-container {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  flex-direction: column;
}

/* 背景视频 */
.video-background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.5;
  z-index: 1;
  pointer-events: none;
}

/* 暗曜蓝渐变叠加层 */
.video-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at center,
    $overlay-start 0%,
    $overlay-end 100%
  );
  z-index: 2;
  opacity: 0.65;
}

/* 动态装饰层 */
.bg-decor {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;

  .stars {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(
        1px 1px at 10% 15%,
        rgba(255, 255, 255, 0.5) 0%,
        transparent 100%
      ),
      radial-gradient(1.5px 1.5px at 85% 20%, $pink 0%, transparent 100%),
      radial-gradient(1px 1px at 30% 35%, $blue 0%, transparent 100%),
      radial-gradient(2px 2px at 60% 50%, $gold 0%, transparent 100%),
      radial-gradient(
        1px 1px at 90% 55%,
        rgba(255, 255, 255, 0.5) 0%,
        transparent 100%
      ),
      radial-gradient(2px 2px at 15% 65%, $pink 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 70% 75%, $blue 0%, transparent 100%),
      radial-gradient(1px 1px at 45% 85%, $gold 0%, transparent 100%),
      radial-gradient(
        2px 2px at 80% 90%,
        rgba(255, 255, 255, 0.4) 0%,
        transparent 100%
      ),
      radial-gradient(1px 1px at 25% 95%, $pink 0%, transparent 100%);
    opacity: 0.5;
    animation: starTwinkle 4s ease-in-out infinite alternate;
  }

  .bubbles .bubble {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba($pink, 0.3),
      rgba($blue, 0.1) 50%,
      transparent 80%
    );
    border: 1px solid rgba($pink, 0.15);
    filter: blur(1px);
    animation: bubbleFloat var(--duration) ease-in-out infinite;
    animation-delay: var(--delay);
    box-shadow: 0 0 10px rgba($blue, 0.1);
    opacity: 0.7;

    &:nth-child(even) {
      background: radial-gradient(
        circle at 30% 30%,
        rgba($blue, 0.3),
        rgba($pink, 0.1) 50%,
        transparent 80%
      );
      border-color: rgba($blue, 0.15);
    }
    &:nth-child(3n) {
      background: radial-gradient(
        circle at 30% 30%,
        rgba($gold, 0.2),
        rgba($pink, 0.05) 50%,
        transparent 80%
      );
      border-color: rgba($gold, 0.1);
    }
  }

  .golden-ribbon {
    position: absolute;
    bottom: 10%;
    left: 0;
    width: 100%;
    height: 2px;
    background: linear-gradient(
      90deg,
      transparent,
      $gold,
      $pink,
      $blue,
      transparent
    );
    filter: blur(1px);
    opacity: 0.3;
    animation: ribbonShift 8s linear infinite;
  }

  .glow-ring {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 300px;
    height: 300px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba($blue, 0.06) 0%,
      rgba($pink, 0.03) 50%,
      transparent 70%
    );
    filter: blur(30px);
    animation: ringPulse 6s ease-in-out infinite;
  }
}

/* 文字区域 */
.intro-content {
  position: relative;
  z-index: 10;
  width: 100%;
  padding: 18px 12px;
  display: flex;
  justify-content: center;
  align-items: center;

  .intro-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 40px;

    .typewriter-wrap .typewriter {
      margin: 0;
      font-weight: 700;
      font-size: clamp(32px, 7vw, 56px);
      line-height: 1.2;
      text-align: center;
      max-width: 80vw;
      background: linear-gradient(90deg, $pink-light, $blue);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      text-shadow: 0 0 20px rgba($pink, 0.3);
      animation: fadeInUp 0.6s ease-out;
    }

    .skip-hint {
      color: rgba($muted-text, 0.5);
      font-size: 0.85rem;
      letter-spacing: 2px;
      animation: hintPulse 2s ease-in-out infinite;
    }
  }
}

/* 主页 */
.app-main {
  width: 100%;
  min-height: 100vh;
  background: $deep-bg;
  .main-content {
    padding-top: 0;
  }
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes starTwinkle {
  0% {
    opacity: 0.4;
  }
  100% {
    opacity: 0.7;
  }
}
@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-30px) scale(1.05);
  }
}
@keyframes ringPulse {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.3;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.15);
    opacity: 0.6;
  }
}
@keyframes ribbonShift {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
@keyframes hintPulse {
  0%,
  100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.7;
  }
}

/* 响应式 */
@media (max-width: 780px) {
  .typewriter {
    font-size: clamp(24px, 6vw, 40px) !important;
  }
}
</style>
