<!--
  达妮娅风格首页 - HomePage.vue
  配色：暗曜蓝底 #1A2540 / 樱粉 #F4A5B8 / 星穹蓝 #5B8DEF / 流光金 #D4A843
  核心意象：泡泡、星空、阿列夫一符号、双形态反差
-->
<template>
  <main class="home-page daniya-home" role="main">
    <!-- Three.js 背景容器 -->
    <div class="three-dom" ref="threeContainer"></div>

    <!-- CSS 多层装饰背景 -->
    <div class="bg-decor">
      <!-- 底部星穹微光 -->
      <div class="bottom-starglow"></div>
    </div>

    <!-- 居中内容区 -->
    <section class="center-wrap" aria-live="polite">
      <header class="hero" role="banner">
        <div class="title-decoration">
          <span class="dec-left">✦</span>
          <span class="dec-right">✦</span>
        </div>
        <h1 class="title">
          <span class="title-main">达妮娅</span>
          <span class="title-sub">DENIA</span>
        </h1>
        <div class="title-badge">
          <span class="badge-text">星炬学院 · 虚质科学部</span>
        </div>
        <div class="title-glow"></div>
      </header>

      <div class="type-area" role="status" aria-atomic="true">
        <div class="type-box">
          <div class="type-content">
            <span class="typed-prefix">「</span>
            <span class="typed">{{ displayText }}</span>
         
            <span class="typed-suffix">」</span>
           
          </div>
          <div class="type-border"></div>
          <div class="type-border-glow"></div>
          <!-- 泡泡装饰 -->
          <div class="bubble-decor"></div>
        </div>
        <button @click="randomExplore" class="enter-btn">
          <span class="btn-text">✦ 进入星穹 ✦</span>
          <div class="btn-glow"></div>
          <div class="btn-bubble"></div>
        </button>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="site-footer" role="contentinfo">
      <div class="footer-inner">
        <div class="left">
          <small
            >© {{ new Date().getFullYear() }} 达妮娅电子设定集 · 霜落天亦</small
          >
        </div>
      </div>
      <div class="footer-wave"></div>
    </footer>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import initDaniyaBackground from "./initDaniyaBackground";

const router = useRouter();
const threeContainer = ref<HTMLElement | null>(null);

// 可探索的页面（达妮娅风格命名）
const exploreRoutes = [
  { name: "首页", path: "/" },
  { name: "人物介绍", path: "/timeLine" },
  { name: "留言板", path: "/message" },
  { name: "图集", path: "/gallery" },
  { name: "资源分享", path: "/resources" },
  { name: "AI对话", path: "/talk" },
  { name: "曲库", path: "/music" },
  { name: "文本分享", path: "/wiki" },
];

function randomExplore() {
  const randomIndex = Math.floor(Math.random() * exploreRoutes.length);
  router.push(exploreRoutes[randomIndex].path);
}

// 达妮娅风格台词（贴合官方设定）
const lines = ref([
  { text: "娅娅是好女孩" },
  { text: "哈啊……今天也打个盹吧。" },
  { text: "如果世界本就由谎言构成，我们又何必害怕遭到欺骗呢。" },
  { text: "偶尔也想懒洋洋地什么都不做。" },
  { text: "就算你有一天真的坠入了虚无之中，也不必害怕就是了……因为一片虚无中，会有我在" },
  { text: "衷心地祝愿你在未来的旅途中，能够持续地感知幸福，不被任何荒诞与痛苦击倒。" },
  { text: "见到我很意外吗？哈哈，别紧张嘛，我说过我们会再见面的。" },
]);

const displayText = ref("");
const lineIndex = ref(0);
const charIndex = ref(0);

const TYPING_SPEED = 90;
const DELETING_SPEED = 28;
const PAUSE_AFTER_FULL = 1600;

let typingTimer: number | null = null;
let pauseTimer: number | null = null;

function typeStep() {
  const cur = lines.value[lineIndex.value].text;
  if (charIndex.value <= cur.length) {
    displayText.value = cur.slice(0, charIndex.value);
    charIndex.value++;
    typingTimer = window.setTimeout(typeStep, TYPING_SPEED);
  } else {
    pauseTimer = window.setTimeout(startDeleting, PAUSE_AFTER_FULL);
  }
}

function startDeleting() {
  const cur = lines.value[lineIndex.value].text;
  if (charIndex.value >= 0) {
    displayText.value = cur.slice(0, charIndex.value);
    charIndex.value--;
    typingTimer = window.setTimeout(startDeleting, DELETING_SPEED);
  } else {
    lineIndex.value = (lineIndex.value + 1) % lines.value.length;
    pauseTimer = window.setTimeout(() => {
      charIndex.value = 0;
      typeStep();
    }, 500);
  }
}

let bgCleanup: (() => void) | null = null;

onMounted(() => {
  if (threeContainer.value) {
    const { cleanup } = initDaniyaBackground(threeContainer.value);
    bgCleanup = cleanup;
  }

  pauseTimer = window.setTimeout(() => {
    charIndex.value = 0;
    typeStep();
  }, 800);
});

onUnmounted(() => {
  if (typingTimer) clearTimeout(typingTimer);
  if (pauseTimer) clearTimeout(pauseTimer);
  if (bgCleanup) bgCleanup();
});
</script>

<style scoped lang="scss">
/* ===== 达妮娅风格配色体系 ===== */
.daniya-home {
  --deep-bg: #1a2540;
  --dark-panel: #152038;
  --pink: #f4a5b8;
  --pink-light: #ffd9e5;
  --blue: #5b8def;
  --blue-dark: #3b6dcf;
  --gold: #d4a843;
  --gold-light: #e8cd7a;
  --muted-text: #f0edf5;
  --star-dot: rgba(255, 255, 255, 0.15);
  --bubble-border: rgba(244, 165, 184, 0.15);
  --shadow-deep: 0 20px 50px rgba(10, 14, 30, 0.8);

  min-height: 100vh;
  position: relative;
  overflow: hidden;
  font-family: "Cinzel", "Noto Serif SC", "Inter", serif;
  color: var(--muted-text);
  background: var(--deep-bg);
  padding-top: 0;
  isolation: isolate;

  .three-dom {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    pointer-events: none;
    background: transparent;
  }

  // ===== CSS多层装饰背景 =====
  .bg-decor {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;

    .bottom-starglow {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(
        90deg,
        transparent,
        var(--blue) 20%,
        var(--pink) 50%,
        var(--blue) 80%,
        transparent
      );
      filter: blur(4px);
      opacity: 0.3;
      animation: bottomGlowSweep 10s linear infinite;
      mix-blend-mode: overlay;
    }
  }

  // ===== 居中内容区 =====
  .center-wrap {
    position: relative;
    z-index: 6;
    min-height: calc(100vh - 96px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.5rem;
    gap: 3rem;
    text-align: center;

    .hero {
      position: relative;

      .title-decoration {
        .dec-left,
        .dec-right {
          position: absolute;
          font-size: 2.2rem;
          color: var(--gold);
          opacity: 0.5;
          filter: drop-shadow(0 0 8px var(--gold));
          animation: starPulse 3s ease-in-out infinite;
        }
        .dec-left {
          left: -45px;
          top: 0px;
          animation-delay: 0s;
        }
        .dec-right {
          right: -45px;
          bottom: -10px;
          animation-delay: 1.5s;
        }
        @media (max-width: 680px) {
          .dec-left,
          .dec-right {
            display: none;
          }
        }
      }

      .title {
        margin: 0;
        position: relative;
        .title-main {
          font-size: 5.5rem;
          font-weight: 800;
          font-family: "Cinzel", "Noto Serif SC", serif;
          background: linear-gradient(
            135deg,
            var(--pink-light) 0%,
            var(--pink) 40%,
            var(--gold-light) 60%,
            var(--blue) 100%
          );
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: 6px;
          text-shadow: 0 0 30px rgba(244, 165, 184, 0.3);
          animation: titleFloat 4s ease-in-out infinite;
        }
        .title-sub {
          display: block;
          font-size: 1rem;
          letter-spacing: 6px;
          color: var(--gold);
          margin-top: 12px;
          font-weight: 400;
          opacity: 0.8;
          text-transform: uppercase;
        }
      }

      .title-badge {
        margin-top: 16px;
        .badge-text {
          display: inline-block;
          padding: 4px 24px;
          font-size: 0.85rem;
          font-family: "Cinzel", serif;
          color: var(--gold);
          border: 1px solid rgba(212, 168, 67, 0.3);
          border-radius: 20px;
          background: rgba(26, 37, 64, 0.5);
          backdrop-filter: blur(4px);
          letter-spacing: 2px;
          box-shadow: 0 0 0 1px rgba(244, 165, 184, 0.1) inset;
        }
      }

      .title-glow {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 150%;
        height: 150%;
        transform: translate(-50%, -50%);
        background: radial-gradient(
          ellipse at center,
          rgba(244, 165, 184, 0.1),
          transparent 70%
        );
        filter: blur(70px);
        pointer-events: none;
      }
    }

    .type-area {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 40px;
      width: 100%;
      max-width: 650px;

      .type-box {
        position: relative;
        background: linear-gradient(
          180deg,
          rgba(26, 37, 64, 0.6),
          rgba(16, 24, 44, 0.3)
        );
        border: 1px solid rgba(212, 168, 67, 0.2);
        padding: 1.8rem 2.5rem;
        border-radius: 12px;
        backdrop-filter: blur(8px);
        box-shadow: 0 20px 50px rgba(10, 14, 30, 0.6),
          0 0 0 1px rgba(244, 165, 184, 0.1) inset,
          0 0 30px rgba(0, 0, 0, 0.4) inset;
        transition: all 0.35s ease;
        width: 100%;
        overflow: hidden;

        &:hover {
          border-color: rgba(212, 168, 67, 0.4);
          box-shadow: 0 24px 60px rgba(10, 14, 30, 0.7),
            0 0 0 1px rgba(244, 165, 184, 0.2) inset,
            0 0 40px rgba(91, 141, 239, 0.05) inset;
          transform: translateY(-3px);
        }

        .type-content {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 6px;
          flex-wrap: wrap;

          .typed-prefix,
          .typed-suffix {
            font-size: 1.3rem;
            color: var(--gold);
            opacity: 0.6;
            font-family: "Cinzel", serif;
          }
          .typed {
            font-size: 1.35rem;
            font-weight: 500;
            line-height: 1.5;
            letter-spacing: 0.5px;
            background: linear-gradient(
              90deg,
              var(--pink-light),
              var(--pink),
              var(--gold-light)
            );
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            min-width: 200px;
          }
     
        }

        .type-border {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(
            90deg,
            transparent,
            var(--gold),
            var(--pink),
            transparent
          );
          opacity: 0.5;
        }

        .type-border-glow {
          position: absolute;
          inset: -1px;
          border-radius: 12px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(244, 165, 184, 0.3),
            rgba(91, 141, 239, 0.3),
            transparent
          );
          opacity: 0;
          transition: opacity 0.4s;
          pointer-events: none;
        }

        &:hover .type-border-glow {
          opacity: 0.6;
          animation: borderFlow 3s linear infinite;
        }

        .bubble-decor {
          position: absolute;
          bottom: 10px;
          right: 14px;
          width: 20px;
          height: 20px;
          border: 1px solid rgba(244, 165, 184, 0.2);
          border-radius: 50%;
          opacity: 0.4;
          &::before {
            content: "";
            position: absolute;
            top: 3px;
            left: 3px;
            width: 6px;
            height: 6px;
            background: var(--pink);
            border-radius: 50%;
            opacity: 0.6;
          }
        }
      }

      .enter-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 1rem 2.8rem;
        border-radius: 30px;
        font-weight: 600;
        font-size: 1.1rem;
        text-decoration: none;
        color: var(--pink-light);
        background: linear-gradient(
          135deg,
          rgba(26, 37, 64, 0.9),
          rgba(16, 24, 44, 0.9)
        );
        border: 1px solid rgba(244, 165, 184, 0.4);
        box-shadow: 0 8px 24px rgba(10, 14, 30, 0.6),
          0 0 0 1px rgba(91, 141, 239, 0.2) inset;
        cursor: pointer;
        transition: all 0.35s ease;
        overflow: hidden;
        z-index: 6;
        letter-spacing: 2px;
        font-family: "Cinzel", serif;
        backdrop-filter: blur(4px);

        .btn-text {
          position: relative;
          z-index: 2;
          text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
        }

        .btn-glow {
          position: absolute;
          inset: -4px;
          border-radius: 34px;
          background: radial-gradient(
            ellipse at center,
            rgba(244, 165, 184, 0.4),
            transparent 70%
          );
          filter: blur(16px);
          opacity: 0;
          transition: opacity 0.35s ease;
          pointer-events: none;
        }

        .btn-bubble {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            transparent 30%,
            rgba(244, 165, 184, 0.05) 50%,
            transparent 70%
          );
          animation: bubbleSweep 4s linear infinite;
        }

        &:hover {
          transform: translateY(-4px);
          border-color: rgba(244, 165, 184, 0.7);
          box-shadow: 0 16px 40px rgba(10, 14, 30, 0.8),
            0 0 0 1px rgba(91, 141, 239, 0.4) inset,
            0 0 30px rgba(244, 165, 184, 0.1);
          color: var(--gold-light);

          .btn-glow {
            opacity: 0.8;
          }
        }

        &:active {
          transform: translateY(-2px);
        }
      }
    }
  }

  // ===== 页脚 =====
  .site-footer {
    position: fixed;
    width: 100%;
    left: 0;
    bottom: 0;
    z-index: 6;
    border-top: 1px solid rgba(212, 168, 67, 0.15);
    padding: 1rem;
    background: linear-gradient(0deg, rgba(26, 37, 64, 0.8), transparent);
    overflow: hidden;

    .footer-wave {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: linear-gradient(
        90deg,
        transparent,
        var(--gold),
        var(--pink),
        var(--blue),
        transparent
      );
      animation: waveMove 6s linear infinite;
      filter: blur(1px);
    }

    .footer-inner {
      max-width: 1000px;
      margin: 0 auto;
      display: flex;
      justify-content: center;
      align-items: center;
      color: rgba(240, 237, 245, 0.6);
      font-size: 0.8rem;
      font-family: "Cinzel", serif;

      .left {
        display: flex;
        gap: 0.6rem;
        align-items: center;
        backdrop-filter: blur(4px);
        padding: 0 1rem;
      }
      .dot {
        opacity: 0.4;
        margin: 0 0.2rem;
        color: var(--gold);
      }
    }
  }

  // ===== 动画关键帧 =====
  @keyframes blink {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0;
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

  @keyframes streamFlow {
    0%,
    100% {
      opacity: 0.2;
      transform: translateX(0) scaleX(1);
    }
    50% {
      opacity: 0.6;
      transform: translateX(-20px) scaleX(1.15);
    }
  }

  @keyframes bottomGlowSweep {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }

  @keyframes titleFloat {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-6px);
    }
  }

  @keyframes starPulse {
    0%,
    100% {
      opacity: 0.4;
      transform: scale(1);
    }
    50% {
      opacity: 0.7;
      transform: scale(1.15);
    }
  }

  @keyframes borderFlow {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  @keyframes waveMove {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }

  @keyframes bubbleSweep {
    0% {
      transform: translateX(-100%) scale(1);
    }
    100% {
      transform: translateX(100%) scale(1);
    }
  }

  // ===== 响应式 =====
  @media (max-width: 880px) {
    .center-wrap {
      .hero .title .title-main {
        font-size: 3.5rem;
        letter-spacing: 4px;
      }
      .type-area .type-box {
        padding: 1.2rem 1.5rem;
        .typed,
        .cursor,
        .typed-prefix,
        .typed-suffix {
          font-size: 1.1rem;
        }
      }
      .enter-btn {
        padding: 0.8rem 2rem;
        font-size: 1rem;
      }
    }
  }

  @media (max-width: 480px) {
    .center-wrap {
      min-height: calc(100vh - 100px);
      .hero .title .title-main {
        font-size: 2.4rem;
        letter-spacing: 3px;
      }
      .title-sub {
        font-size: 0.8rem;
        letter-spacing: 4px;
      }
      .type-area .type-box {
        padding: 0.9rem 1rem;
        .typed,
        .cursor {
          font-size: 0.9rem;
        }
      }
      .enter-btn {
        padding: 0.7rem 1.5rem;
        font-size: 0.9rem;
      }
    }
  }
}
</style>
