<template>
  <div class="daniya-message-board" aria-live="polite">
    <!-- 背景轮播（保留原有图片，用于提供场景氛围） -->
    <div class="carousel carousel1" aria-hidden="true">
      <img
        v-for="(src, idx) in randomFive"
        :key="idx"
        :src="src"
        class="carousel-image"
        :class="{ active: idx === currentIndex }"
      />
    </div>
    <div class="carousel carousel2" aria-hidden="true">
      <img
        v-for="(src, idx) in randomFive2"
        :key="idx"
        :src="src"
        class="carousel-image"
        :class="{ active: idx === currentIndex }"
      />
    </div>

    <!-- 达妮娅装饰层 -->
    <div class="daniya-decor">
      <!-- 星空粒子 -->
      <div class="starfield">
        <span
          v-for="(style, idx) in starStyles"
          :key="idx"
          class="star"
          :style="style"
        ></span>
      </div>
      <!-- 漂浮泡泡 -->
      <div class="bubbles">
        <span
          v-for="(style, idx) in bubbleStyles"
          :key="idx"
          class="bubble"
          :style="style"
        ></span>
      </div>
      <!-- 金色丝带流光 -->
      <div class="golden-ribbon"></div>
      <div class="golden-ribbon golden-ribbon-2"></div>
      <!-- 中央光晕 -->
      <div class="glow-ring"></div>
    </div>

    <!-- 顶部标题区（达妮娅风格） -->
    <header class="board-header" role="banner">
      <div class="title-wrap">
        <div class="sigil">✦</div>
        <h1>留言板</h1>
        <span class="title-count">（共{{ totalCount }}条）</span>
        <p class="subtitle">泡泡载语 · 星穹回响</p>
      </div>
    </header>

    <!-- 留言展示区（带无限滚动哨兵） -->
    <section class="message-list">
      <div class="message-list-inner">
        <transition-group name="msg" tag="div">
          <div
            v-if="loading && messages.length === 0"
            class="skeleton-wrap"
            key="skeleton"
          >
            <div class="skeleton" v-for="i in 3" :key="i">
              <div class="sk-avatar"></div>
              <div class="sk-lines">
                <div class="sk-line short"></div>
                <div class="sk-line"></div>
              </div>
            </div>
          </div>
          <div
            v-for="(msg, idx) in messages"
            :key="msg.id || msg._tempId || idx"
            class="message-card"
            :data-index="idx"
            tabindex="0"
            role="article"
            :aria-label="`留言来自 ${msg.name || '匿名'}，内容：${msg.content}`"
          >
            <div class="message-meta">
              <div class="left-meta">
                <div class="name-avatar" :title="msg.name || '匿名'">
                  {{ getInitial(msg.name) }}
                </div>
                <div class="meta-texts">
                  <div class="message-name">{{ msg.name || "匿名" }}</div>
                  <div class="message-time">
                    {{ formatTime(msg.created_at) }}
                  </div>
                </div>
              </div>
            </div>
            <p class="message-content">{{ msg.content }}</p>
            <div class="card-glow"></div>
          </div>
        </transition-group>
        <!-- 无限滚动哨兵 -->
        <div ref="sentinel" class="sentinel"></div>
        <!-- 加载更多提示 -->
        <div v-if="loadingMore" class="loading-more">
          <span class="bubble-symbol">✦</span> 泡泡凝聚中...
          <span class="bubble-symbol">✦</span>
        </div>
        <div v-if="!hasMore && messages.length > 0" class="end-message">
          —— 已达星穹尽头 · 暂无更多留言 ——
        </div>
      </div>
    </section>

    <!-- 底部发送区 -->
    <section class="message-form" aria-label="留下你的泡泡寄语">
      <label class="sr-only" for="mb-name">你的昵称</label>
      <input
        id="mb-name"
        v-model="name"
        type="text"
        placeholder="你的名字，将随泡泡飘向星穹"
        @keydown.enter.prevent
      />

      <label class="sr-only" for="mb-content">留言内容</label>
      <textarea
        id="mb-content"
        v-model="content"
        placeholder="写下想说的话，让泡泡载着它飘荡吧…"
        @keydown.ctrl.enter.prevent="submitMessage"
        @input="autoGrow"
        ref="textareaRef"
      />

      <div class="form-row">
        <div class="hint">
          <span class="bubble-symbol">✦</span>
          <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
          <span class="bubble-symbol">✦</span>
        </div>
        <button @click="submitMessage" :disabled="isSending || !content.trim()">
          <span v-if="!isSending">放飞泡泡</span>
          <span v-else>泡泡生成中…</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { getMessageList, createMessage } from "@/api/modules/message";

// ========== 分页状态 ==========
const messages = ref<any[]>([]);
const totalCount = ref(0);
const currentPage = ref(1);
const pageSize = 20;
const hasMore = ref(true);
const loading = ref(true);
const loadingMore = ref(false);
let observer: IntersectionObserver | null = null;

// ========== 表单状态 ==========
const name = ref(localStorage.getItem("message_name") || "");
const content = ref("");
const isSending = ref(false);
const textareaRef = ref<HTMLTextAreaElement | null>(null);

// ========== 无限滚动哨兵 ==========
const sentinel = ref<HTMLElement | null>(null);

// ========== 数据获取 ==========
const loadMessages = async (page: number, append = false) => {
  if (page === 1) loading.value = true;
  else loadingMore.value = true;

  try {
    const res = await getMessageList({ page, pageSize });
    const newData = res.data || [];
    const pagination = res.pagination;

    if (append) {
      messages.value = [...messages.value, ...newData];
    } else {
      messages.value = newData;
    }
    totalCount.value = pagination.total;
    hasMore.value = page < pagination.totalPages;
    currentPage.value = page;

    await nextTick();
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
};

const loadNextPage = () => {
  if (!hasMore.value || loadingMore.value) return;
  loadMessages(currentPage.value + 1, true);
};

// ========== 提交留言 ==========
const submitMessage = async () => {
  if (!content.value.trim() || isSending.value) return;
  isSending.value = true;
  const payload = { name: name.value || "匿名", content: content.value };
  try {
    localStorage.setItem("message_name", name.value);
    content.value = "";
    await nextTick();
    await createMessage(payload);
    currentPage.value = 1;
    hasMore.value = true;
    await loadMessages(1, false);
    const listEl = document.querySelector(".message-list-inner");
    if (listEl) listEl.scrollTop = 0;
  } catch (err) {
    console.error(err);
  } finally {
    isSending.value = false;
  }
};

// ========== 辅助函数 ==========
const formatTime = (time: string) => {
  if (!time) return "";
  const d = new Date(time);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${hh}:${mm}`;
};

const getInitial = (n?: string) => {
  if (!n) return "匿";
  return n.trim().slice(0, 1).toUpperCase();
};

const autoGrow = (e?: Event) => {
  const ta = textareaRef.value;
  if (!ta) return;
  ta.style.height = "auto";
  const h = Math.min(ta.scrollHeight, 220);
  ta.style.height = h + "px";
};

// ========== 背景轮播 ==========
const modules = import.meta.glob("@/assets/images1/*.{jpg,png,jpeg,webp}", {
  eager: true,
});
const allSrcs: string[] = Object.values(modules).map((mod: any) => mod.default);
const modules2 = import.meta.glob("@/assets/images2/*.{jpg,png,jpeg,webp}", {
  eager: true,
});
const allSrcs2: string[] = Object.values(modules2).map(
  (mod: any) => mod.default
);

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const randomFive = ref<string[]>(shuffle(allSrcs).slice(0, 5));
const randomFive2 = ref<string[]>(shuffle(allSrcs2).slice(0, 5));
const currentIndex = ref(0);
let Imgtimer: number | undefined;

// ========== 装饰辅助 ==========
// 固定星空样式（20 个）
const starStyles = ref<Record<string, string>[]>([]);
// 固定泡泡样式（12 个）
const bubbleStyles = ref<Record<string, string>[]>([]);

function initStyles() {
  // 生成星空样式
  const stars: Record<string, string>[] = [];
  for (let i = 0; i < 20; i++) {
    stars.push({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${(i * 0.4) % 5}s`,
      width: `${1 + Math.random() * 2}px`,
      height: `${1 + Math.random() * 2}px`,
    });
  }
  starStyles.value = stars;

  // 生成泡泡样式
  const bubbles: Record<string, string>[] = [];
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
  for (let i = 0; i < 12; i++) {
    bubbles.push({
      top: positions[i % 12].top,
      left: positions[i % 12].left,
      animationDelay: delays[i % 12],
      animationDuration: durations[i % 12],
      width: sizes[i % 12],
      height: sizes[i % 12],
    });
  }
  bubbleStyles.value = bubbles;
}
// ========== 生命周期 ==========
onMounted(async () => {
  initStyles(); // 初始化装饰样式
  await loadMessages(1, false);

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore.value && !loadingMore.value) {
        loadNextPage();
      }
    },
    { threshold: 0.5 }
  );
  if (sentinel.value) observer.observe(sentinel.value);

  Imgtimer = window.setInterval(() => {
    currentIndex.value =
      (currentIndex.value + 1) % Math.max(1, randomFive.value.length);
  }, 5200);

  nextTick(() => autoGrow());
});

onUnmounted(() => {
  if (observer) observer.disconnect();
  if (Imgtimer) clearInterval(Imgtimer);
});
</script>

<style scoped lang="scss">
/* ===== 达妮娅留言板配色 ===== */
$deep-blue: #1a2540;
$dark-bg: #152038;
$pink: #f4a5b8;
$pink-light: #ffd9e5;
$blue: #5b8def;
$gold: #d4a843;
$gold-light: #e8cd7a;
$text-light: #f0edf5;
$card-bg: rgba(26, 37, 64, 0.6);
$card-border: rgba(244, 165, 184, 0.2);
$shadow-dark: rgba(10, 14, 30, 0.7);

.daniya-message-board {
  position: relative;
  min-height: 100vh;
  padding-top: 110px;
  display: flex;
  flex-direction: column;
  background: radial-gradient(circle at 30% 20%, $deep-blue, #0f1a30);
  font-family: "Cinzel", "Noto Serif SC", serif;
  color: $text-light;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;

  /* 背景轮播（保留原有图片，叠加达妮娅滤镜） */
  .carousel {
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: rgba(26, 37, 64, 0.6);
      z-index: 1;
      backdrop-filter: blur(3px);
      mix-blend-mode: multiply;
    }
    .carousel-image {
      position: absolute;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0;
      transition: opacity 1s ease;
      filter: saturate(0.6) brightness(0.5);
      &.active {
        opacity: 0.45;
      }
    }
  }
  .carousel2 {
    display: none;
  }

  /* 达妮娅装饰层 */
  .daniya-decor {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;

    .starfield .star {
      position: absolute;
      border-radius: 50%;
      background: #fff;
      opacity: 0;
      animation: starTwinkle 3s ease-in-out infinite;
      box-shadow: 0 0 6px rgba(91, 141, 239, 0.6);
      &:nth-child(even) {
        background: $pink;
        box-shadow: 0 0 6px rgba(244, 165, 184, 0.6);
      }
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
        box-shadow: 0 0 10px rgba($pink, 0.1);
      }
      &:nth-child(3n) {
        background: radial-gradient(
          circle at 30% 30%,
          rgba($gold, 0.2),
          rgba($pink, 0.05) 50%,
          transparent 80%
        );
        border-color: rgba($gold, 0.1);
        box-shadow: 0 0 12px rgba($gold, 0.08);
      }
    }

    .golden-ribbon {
      position: absolute;
      bottom: 8%;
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
      opacity: 0.25;
      animation: ribbonShift 8s linear infinite;
      &.golden-ribbon-2 {
        bottom: 12%;
        animation-direction: reverse;
        opacity: 0.2;
      }
    }

    .glow-ring {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 400px;
      height: 400px;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: radial-gradient(
        circle,
        rgba($blue, 0.04) 0%,
        rgba($pink, 0.02) 50%,
        transparent 70%
      );
      filter: blur(30px);
      animation: ringPulse 8s ease-in-out infinite;
    }
  }

  /* 顶部标题区 */
  .board-header {
    position: absolute;
    top: 72px;
    left: 50%;
    transform: translateX(-50%);
    width: calc(100% - 32px);
    max-width: 960px;
    padding: 12px 24px;
    border-radius: 40px;
    background: linear-gradient(
      135deg,
      rgba(26, 37, 64, 0.7),
      rgba(16, 24, 44, 0.8)
    );
    backdrop-filter: blur(8px);
    border: 1px solid rgba($gold, 0.2);
    box-shadow: 0 8px 20px $shadow-dark, inset 0 1px 0 rgba(255, 255, 255, 0.03);
    z-index: 6;

    .title-wrap {
      display: flex;
      align-items: baseline;
      gap: 12px;
      flex-wrap: wrap;
      justify-content: center;

      .sigil {
        font-size: 1.8rem;
        color: $gold;
        text-shadow: 0 0 10px $gold;
        animation: starPulse 3s ease-in-out infinite;
      }

      h1 {
        margin: 0;
        font-size: 1.6rem;
        font-weight: 700;
        background: linear-gradient(135deg, $pink-light, $blue);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        letter-spacing: 2px;
      }

      .title-count {
        font-size: 0.85rem;
        color: rgba($text-light, 0.7);
        font-weight: 500;
      }

      .subtitle {
        margin: 0;
        margin-left: auto;
        font-size: 0.85rem;
        color: $gold;
        font-style: italic;
        letter-spacing: 1px;
      }
    }
  }

  /* 留言列表 */
  .message-list {
    position: relative;
    z-index: 2;
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    margin-top: 18px;
    max-height: 60vh;
    .message-list-inner {
      max-width: 960px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    /* 骨架屏 */
    .skeleton-wrap {
      display: flex;
      flex-direction: column;
      gap: 16px;
      .skeleton {
        display: flex;
        gap: 14px;
        align-items: center;
        padding: 14px;
        background: $card-bg;
        border-radius: 20px;
        border: 1px solid $card-border;
      }
      .sk-avatar {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: linear-gradient(135deg, $pink, $blue);
      }
      .sk-lines {
        flex: 1;
        .sk-line {
          height: 12px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.08);
          margin-bottom: 8px;
          &.short {
            width: 40%;
          }
        }
      }
    }

    /* 留言卡片 */
    .message-card {
      background: linear-gradient(
        135deg,
        rgba(26, 37, 64, 0.7),
        rgba(16, 24, 44, 0.8)
      );
      backdrop-filter: blur(8px);
      border-radius: 24px;
      padding: 18px 20px;
      margin: 20px 0;
      border: 1px solid rgba($pink, 0.2);
      transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1);
      box-shadow: 0 8px 20px $shadow-dark;
      position: relative;
      overflow: hidden;
      &:hover {
        transform: translateY(-4px);
        border-color: $pink;
        box-shadow: 0 12px 28px rgba(244, 165, 184, 0.2);
        .card-glow {
          opacity: 0.4;
        }
      }
      .card-glow {
        position: absolute;
        inset: 0;
        background: radial-gradient(
          circle at 50% 0%,
          rgba($pink, 0.1),
          transparent 70%
        );
        opacity: 0;
        transition: opacity 0.4s;
      }

      .message-meta {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;
        position: relative;
        z-index: 1;
        .left-meta {
          display: flex;
          gap: 14px;
          align-items: center;
          .name-avatar {
            width: 52px;
            height: 52px;
            border-radius: 14px;
            background: linear-gradient(135deg, $pink, $blue);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 1.2rem;
            color: #1a2540;
            text-shadow: 0 1px 2px rgba(255, 255, 255, 0.3);
            box-shadow: inset 0 -2px 6px rgba(0, 0, 0, 0.2);
          }
          .meta-texts {
            .message-name {
              font-size: 1rem;
              font-weight: 700;
              color: $pink-light;
              letter-spacing: 0.5px;
            }
            .message-time {
              font-size: 0.7rem;
              color: rgba($text-light, 0.6);
              margin-top: 2px;
            }
          }
        }
      }

      .message-content {
        font-size: 0.95rem;
        line-height: 1.7;
        color: $text-light;
        white-space: pre-wrap;
        word-break: break-word;
        margin: 0;
        padding-left: 12px;
        border-left: 2px solid $blue;
        position: relative;
        z-index: 1;
      }
    }

    .sentinel {
      height: 20px;
      width: 100%;
      margin: 10px 0;
    }

    .loading-more,
    .end-message {
      text-align: center;
      padding: 20px;
      color: rgba($text-light, 0.6);
      font-size: 0.85rem;
      letter-spacing: 1px;
      .bubble-symbol {
        color: $pink;
        margin: 0 8px;
      }
    }
    .end-message {
      padding: 10px;
      font-style: italic;
    }
  }

  /* 底部表单 */
  .message-form {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 20px;
    width: calc(100% - 32px);
    max-width: 960px;
    background: linear-gradient(
      135deg,
      rgba(26, 37, 64, 0.9),
      rgba(16, 24, 44, 0.95)
    );
    backdrop-filter: blur(10px);
    padding: 16px;
    border-radius: 28px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 12px 32px $shadow-dark,
      inset 0 1px 0 rgba(255, 255, 255, 0.03);
    z-index: 6;
    border: 1px solid rgba($pink, 0.3);

    input,
    textarea {
      background: rgba(26, 37, 64, 0.7);
      border: 1px solid rgba($pink, 0.3);
      border-radius: 20px;
      padding: 12px 16px;
      font-size: 0.9rem;
      color: $text-light;
      outline: none;
      transition: all 0.2s;
      font-family: inherit;
      resize: none;
      &::placeholder {
        color: rgba($text-light, 0.4);
      }
      &:focus {
        border-color: $blue;
        box-shadow: 0 0 8px rgba($blue, 0.4);
        background: rgba(26, 37, 64, 0.9);
      }
    }
    textarea {
      min-height: 70px;
      max-height: 200px;
    }

    .form-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      .hint {
        font-size: 0.75rem;
        color: rgba($text-light, 0.7);
        display: flex;
        align-items: center;
        gap: 6px;
        .bubble-symbol {
          color: $pink;
        }
        kbd {
          background: rgba(0, 0, 0, 0.6);
          border-radius: 6px;
          padding: 2px 8px;
          font-size: 0.7rem;
          font-family: monospace;
          border: 1px solid rgba($pink, 0.2);
        }
      }
      button {
        background: linear-gradient(135deg, $pink, $blue);
        border: none;
        padding: 10px 24px;
        border-radius: 40px;
        font-weight: 700;
        color: $deep-blue;
        cursor: pointer;
        transition: all 0.2s;
        font-family: inherit;
        letter-spacing: 1px;
        box-shadow: 0 4px 12px rgba(244, 165, 184, 0.3);
        &:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(244, 165, 184, 0.5);
        }
        &:active:not(:disabled) {
          transform: translateY(1px);
        }
        &:disabled {
          opacity: 0.5;
          animation: cursorAnimation_disabled 1s infinite step-start;
        }
      }
    }
  }

  /* 动画 */
  @keyframes starTwinkle {
    0%,
    100% {
      opacity: 0.2;
      transform: scale(0.8);
    }
    50% {
      opacity: 1;
      transform: scale(1.2);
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
  @keyframes ribbonShift {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
  @keyframes ringPulse {
    0%,
    100% {
      opacity: 0.3;
      transform: translate(-50%, -50%) scale(1);
    }
    50% {
      opacity: 0.5;
      transform: translate(-50%, -50%) scale(1.15);
    }
  }
  @keyframes starPulse {
    0%,
    100% {
      opacity: 0.6;
      transform: scale(1);
    }
    50% {
      opacity: 1;
      transform: scale(1.2);
    }
  }

  /* 响应式 */
  @media (max-width: 980px) {
    padding-top: 90px;
    .carousel1 {
      display: none;
    }
    .carousel2 {
      display: block;
    }

    .board-header {
      left: 12px;
      transform: none;
      width: calc(100% - 24px);
      padding: 8px 16px;
      .title-wrap {
        justify-content: space-between;
        .sigil {
          font-size: 1.4rem;
        }
        h1 {
          font-size: 1.2rem;
        }
        .subtitle {
          display: none;
        }
      }
    }

    .message-list {
      padding: 16px 12px 150px;
      .message-list-inner {
        gap: 12px;
      }
      .message-card {
        padding: 14px 16px;
        .name-avatar {
          width: 44px;
          height: 44px;
          font-size: 1rem;
        }
        .message-content {
          font-size: 0.85rem;
        }
      }
    }

    .message-form {
      left: 12px;
      transform: none;
      width: calc(100% - 24px);
      padding: 12px;
      .form-row .hint {
        display: none;
      }
      button {
        padding: 8px 18px;
      }
    }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
}
</style>
