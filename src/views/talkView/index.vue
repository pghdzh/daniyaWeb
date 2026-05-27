<template>
  <div class="daniya-chat">
    <!-- 背景轮播（保留） -->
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

    <!-- 达妮娅风格背景叠加层 -->
    <div class="bg-overlay">
      <div class="stars"></div>
      <div class="bubbles">
        <span
          v-for="(style, idx) in bubbleStyles"
          :key="idx"
          class="bubble"
          :style="style"
        ></span>
      </div>
      <div class="golden-ribbon"></div>
    </div>

    <div class="chat-container">
      <!-- 统计面板：改为泡泡风格 -->
      <div class="stats-panel">
        <div class="stats-header">
          <span class="stats-icon">✦</span>
          <span class="stats-title">星穹档案</span>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">总对话</span>
            <span class="stat-value">{{ stats.totalChats }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">首次相遇</span>
            <span class="stat-value">{{
              new Date(stats.firstTimestamp).toISOString().slice(0, 10)
            }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">活跃天数</span>
            <span class="stat-value">{{ stats.activeDates.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">今日泡泡</span>
            <span class="stat-value">{{
              stats.dailyChats[new Date().toISOString().slice(0, 10)] || 0
            }}</span>
          </div>
        </div>
        <div class="panel-buttons">
          <button class="detail-btn" @click="showModal = true">
            <span class="btn-icon">✦</span>
            详细档案
          </button>
          <button class="settings-btn" @click="showSettingsModal = true">
            <span class="btn-icon">⚙️</span>
            设定
          </button>
        </div>
      </div>

      <!-- 对话消息区 -->
      <div class="messages" ref="msgList">
        <transition-group name="msg" tag="div">
          <div
            v-for="msg in chatLog"
            :key="msg.id"
            :class="[
              'message',
              msg.role,
              { error: msg.isError, egg: msg.isEgg },
            ]"
          >
            <div class="avatar" :class="msg.role"></div>
            <div class="bubble">
              <div class="content" v-html="msg.text"></div>
            </div>
          </div>
          <div v-if="loading" class="message bot" key="loading">
            <div class="avatar bot"></div>
            <div class="bubble loading">
              <span class="loading-text">泡泡凝聚中</span>
              <span class="dots">
                <span class="dot">.</span>
                <span class="dot">.</span>
                <span class="dot">.</span>
              </span>
            </div>
          </div>
        </transition-group>
      </div>

      <!-- 输入区 -->
      <form class="input-area" @submit.prevent="sendMessage">
        <textarea
          v-model="input"
          placeholder="向达妮娅说点什么…"
          :disabled="loading"
          @keydown="handleKeydown"
          rows="1"
        ></textarea>

        <div class="input-actions">
          <button
            type="button"
            class="clear-btn"
            @click="clearChat"
            :disabled="loading"
            title="清空对话"
          >
            <span class="btn-icon">🗑️</span>
          </button>

          <button
            type="submit"
            class="send-btn"
            :disabled="!input.trim() || loading"
          >
            <span v-if="!loading">放飞</span>
            <span v-else>飞行中</span>
          </button>
        </div>
      </form>
    </div>

    <!-- 详细统计弹窗（保留逻辑，仅改变样式） -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <span class="modal-icon">✦</span>
          <h3>星穹对话档案</h3>
        </div>
        <ul class="detail-list">
          <li>
            <span class="detail-label">总对话次数</span
            ><span class="detail-value">{{ stats.totalChats }}</span>
          </li>
          <li>
            <span class="detail-label">首次相遇</span
            ><span class="detail-value">{{
              new Date(stats.firstTimestamp).toISOString().slice(0, 10)
            }}</span>
          </li>
          <li>
            <span class="detail-label">活跃天数</span
            ><span class="detail-value">{{ stats.activeDates.length }} 天</span>
          </li>
          <li>
            <span class="detail-label">今日泡泡</span
            ><span class="detail-value"
              >{{
                stats.dailyChats[new Date().toISOString().slice(0, 10)] || 0
              }}
              次</span
            >
          </li>
          <li>
            <span class="detail-label">总相伴时光</span
            ><span class="detail-value">{{
              formatDuration(stats.totalTime)
            }}</span>
          </li>
          <li>
            <span class="detail-label">连续活跃天数</span
            ><span class="detail-value">{{ stats.currentStreak }} 天</span>
          </li>
          <li>
            <span class="detail-label">最长连续活跃</span
            ><span class="detail-value">{{ stats.longestStreak }} 天</span>
          </li>
          <li>
            <span class="detail-label">最活跃日</span
            ><span class="detail-value"
              >{{ mostActiveDayComputed }} ({{
                stats.dailyChats[mostActiveDayComputed] || 0
              }}次)</span
            >
          </li>
        </ul>
        <button class="close-btn" @click="showModal = false">确认归档</button>
      </div>
    </div>

    <!-- 设定弹窗 -->
    <div
      v-if="showSettingsModal"
      class="modal-overlay"
      @click.self="showSettingsModal = false"
    >
      <div class="modal-content settings-modal">
        <div class="modal-header">
          <span class="modal-icon">⚙️</span>
          <h3>对话设定</h3>
        </div>
        <div class="settings-form">
          <div class="setting-item">
            <label>额外指令 <span class="optional">（临时覆盖）</span></label>
            <textarea
              v-model="tempAdditionalPrompt"
              placeholder="例如：与你对话的人是XXX、你和ta的关系是XXX……"
              rows="3"
              maxlength="200"
            ></textarea>
            <div class="char-counter">
              {{ tempAdditionalPrompt.length }} / 200 字符
            </div>
            <div class="hint">
              追加在角色设定之后，优先级更高，可临时改变AI风格。
            </div>
          </div>

          <div class="setting-item">
            <label>温度 <span class="optional">（创造性）</span></label>
            <div class="temperature-control">
              <input
                type="range"
                v-model.number="tempTemperature"
                min="0.1"
                max="1.9"
                step="0.05"
              />
              <span class="temp-value">{{ tempTemperature.toFixed(2) }}</span>
            </div>
            <div class="hint">
              温度越高（接近2），回答越富有创造性和随机性；<br />
              ✦ 温度越低（接近0），回答越确定、保守。建议范围0.5~1.2。
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showSettingsModal = false">
            取消
          </button>
          <button class="save-btn" @click="saveSettings">保存设定</button>
        </div>
      </div>
    </div>

    <!-- floating-chibis -->
    <div class="floating-chibis">
      <img
        v-for="(pet, i) in chibiList"
        :key="i"
        :src="pet.src"
        :style="{ top: pet.top + 'px', left: pet.left + 'px' }"
        class="chibi-img"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  reactive,
  ref,
  computed,
  onMounted,
  nextTick,
  watch,
  onBeforeUnmount,
} from "vue";
import { sendMessageToHui } from "@/api/deepseekApi";
import gsap from "gsap";

// ==================== 本地存储 key ====================
const STORAGE_KEY = "daniya_chat_log";
const STORAGE_STATS_KEY = "daniya_chat_stats";
const STORAGE_SETTINGS_KEY = "daniya_chat_settings";

// ==================== 统计相关 ====================
interface Stats {
  firstTimestamp: number;
  totalChats: number;
  activeDates: string[];
  dailyChats: Record<string, number>;
  currentStreak: number;
  longestStreak: number;
  totalTime: number;
}

const defaultStats: Stats = {
  firstTimestamp: Date.now(),
  totalChats: 0,
  activeDates: [],
  dailyChats: {},
  currentStreak: 0,
  longestStreak: 0,
  totalTime: 0,
};

function loadStats(): Stats {
  const saved = localStorage.getItem(STORAGE_STATS_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return { ...defaultStats, ...parsed };
    } catch {
      console.warn("加载统计数据失败，使用默认值");
    }
  }
  return { ...defaultStats };
}

function saveStats() {
  localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
}

function updateActive(date: string) {
  if (!stats.activeDates.includes(date)) {
    stats.activeDates.push(date);
    updateStreak();
    saveStats();
  }
}

function updateStreak() {
  const dates = [...stats.activeDates].sort();
  let curr = 0,
    max = stats.longestStreak,
    prevTs = 0;
  const todayStr = new Date().toISOString().slice(0, 10);
  dates.forEach((d) => {
    const ts = new Date(d).getTime();
    if (prevTs && ts - prevTs === 86400000) curr++;
    else curr = 1;
    max = Math.max(max, curr);
    prevTs = ts;
  });
  stats.currentStreak = dates[dates.length - 1] === todayStr ? curr : 0;
  stats.longestStreak = max;
  saveStats();
}

function updateDaily(date: string) {
  stats.dailyChats[date] = (stats.dailyChats[date] || 0) + 1;
  saveStats();
}

const mostActiveDayComputed = computed(() => {
  let day = "",
    max = 0;
  for (const [d, c] of Object.entries(stats.dailyChats)) {
    if (c > max) {
      max = c;
      day = d;
    }
  }
  return day || new Date().toISOString().slice(0, 10);
});

function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h ? `${h} 小时 ${m} 分钟` : `${m} 分钟`;
}

const stats = reactive<Stats>(loadStats());
const sessionStart = Date.now();

// ==================== 对话相关 ====================
interface ChatMsg {
  id: number;
  role: "user" | "bot";
  text: string;
  isError?: boolean;
  isEgg?: boolean;
}

const chatLog = ref<ChatMsg[]>(loadChatLog());
const input = ref("");
const loading = ref(false);
const msgList = ref<HTMLElement>();

// ==================== 设定相关 ====================
const showModal = ref(false);
const showSettingsModal = ref(false);

const tempAdditionalPrompt = ref("");
const tempTemperature = ref(0.7);

const currentAdditionalPrompt = ref("");
const currentTemperature = ref(0.7);

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
  if (saved) {
    try {
      const settings = JSON.parse(saved);
      currentAdditionalPrompt.value = settings.additionalPrompt || "";
      currentTemperature.value = settings.temperature ?? 0.7;
      tempAdditionalPrompt.value = currentAdditionalPrompt.value;
      tempTemperature.value = currentTemperature.value;
    } catch (e) {
      console.warn("加载设定失败", e);
    }
  }
}

function saveSettings() {
  if (tempAdditionalPrompt.value.length > 200) {
    alert("额外指令不能超过200个字符");
    return;
  }
  currentAdditionalPrompt.value = tempAdditionalPrompt.value;
  currentTemperature.value = tempTemperature.value;
  localStorage.setItem(
    STORAGE_SETTINGS_KEY,
    JSON.stringify({
      additionalPrompt: currentAdditionalPrompt.value,
      temperature: currentTemperature.value,
    })
  );
  showSettingsModal.value = false;
}

async function sendMessage() {
  if (!input.value.trim()) return;
  if (stats.totalChats === 0 && !localStorage.getItem(STORAGE_STATS_KEY)) {
    stats.firstTimestamp = Date.now();
    saveStats();
  }
  const date = new Date().toISOString().slice(0, 10);
  stats.totalChats++;
  updateActive(date);
  updateDaily(date);
  saveStats();

  const userText = input.value;
  chatLog.value.push({
    id: Date.now(),
    role: "user",
    text: userText,
  });
  input.value = "";
  loading.value = true;

  try {
    const history = chatLog.value.filter((msg) => !msg.isEgg && !msg.isError);
    const options: any = { character: "daniya" }; // 改为达妮娅
    if (currentAdditionalPrompt.value && currentAdditionalPrompt.value.trim()) {
      options.additionalPrompt = currentAdditionalPrompt.value.trim();
    }
    if (
      currentTemperature.value !== undefined &&
      currentTemperature.value !== null
    ) {
      options.temperature = currentTemperature.value;
    }
    const botReply = await sendMessageToHui(userText, history, options);
    if (botReply === "error") {
      chatLog.value.push({
        id: Date.now() + 2,
        role: "bot",
        text: "泡泡能量不足了，去B站提醒我充能吧 ✦",
        isError: true,
      });
    } else {
      chatLog.value.push({
        id: Date.now() + 1,
        role: "bot",
        text: botReply,
      });
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
    await scrollToBottom();
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === "Enter") sendMessage();
}

function clearChat() {
  if (confirm("确定要清空全部泡泡吗？")) {
    chatLog.value = [
      {
        id: Date.now(),
        role: "bot",
        text: "哈啊……今天也打个盹吧。有什么想聊的吗？",
      },
    ];
    localStorage.removeItem(STORAGE_KEY);
  }
}

function loadChatLog(): ChatMsg[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("chatLog 解析失败：", e);
    }
  }
  return [
    {
      id: Date.now(),
      role: "bot",
      text: "哈啊……今天也打个盹吧。有什么想聊的吗？",
    },
  ];
}

async function scrollToBottom() {
  await nextTick();
  if (msgList.value) {
    msgList.value.scrollTop = msgList.value.scrollHeight;
  }
}

watch(
  chatLog,
  async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chatLog.value));
    await scrollToBottom();
  },
  { deep: true }
);

function handleBeforeUnload() {
  stats.totalTime += Date.now() - sessionStart;
  saveStats();
}

// ==================== 背景 & 小动物动画 ====================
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

interface Chibi {
  src: string;
  top: number;
  left: number;
}
const chibiList = ref<Chibi[]>([]);

// 泡泡样式
const bubbleStyles = ref<Record<string, string>[]>([]);
function initBubbleStyles() {
  const bubbles: Record<string, string>[] = [];
  const positions = [
    { top: "8%", left: "12%" },
    { top: "20%", left: "82%" },
    { top: "35%", left: "18%" },
    { top: "50%", left: "75%" },
    { top: "65%", left: "15%" },
    { top: "80%", left: "88%" },
    { top: "28%", left: "55%" },
    { top: "58%", left: "42%" },
    { top: "15%", left: "68%" },
    { top: "72%", left: "52%" },
    { top: "45%", left: "80%" },
    { top: "88%", left: "30%" },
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
    "14px",
    "10px",
    "18px",
    "12px",
    "16px",
    "11px",
    "17px",
    "13px",
    "15px",
    "12px",
    "16px",
    "14px",
  ];
  for (let i = 0; i < 12; i++) {
    bubbles.push({
      top: positions[i].top,
      left: positions[i].left,
      animationDelay: delays[i],
      animationDuration: durations[i],
      width: sizes[i],
      height: sizes[i],
    });
  }
  bubbleStyles.value = bubbles;
}

onMounted(async () => {
  initBubbleStyles();
  scrollToBottom();
  window.addEventListener("beforeunload", handleBeforeUnload);
  Imgtimer = window.setInterval(() => {
    currentIndex.value =
      (currentIndex.value + 1) % Math.max(1, randomFive.value.length);
  }, 5200);

  loadSettings();

  const total = 12;
  let pickCount = 3;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isMobile = window.innerWidth <= 768;
  const imgWidth = 100;
  const imgHeight = 100;

  function shuffleArray(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  if (isMobile) pickCount = 1;
  const nums = shuffleArray(Array.from({ length: total }, (_, k) => k + 1));
  const picks = nums.slice(0, pickCount);

  chibiList.value = [];
  picks.forEach((i) => {
    chibiList.value.push({
      src: `/QImages/1 (${i}).png`,
      left: Math.random() * (vw - imgWidth),
      top: Math.random() * (vh - imgHeight),
    });
  });

  await nextTick();
  const imgs = document.querySelectorAll<HTMLImageElement>(".chibi-img");
  imgs.forEach((img, index) => {
    gsap.fromTo(
      img,
      { opacity: 0, scale: 0.5 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "back.out(2)",
        delay: 0.2 * index,
      }
    );

    img.addEventListener("mouseenter", () => {
      gsap.killTweensOf(img);
      gsap.to(img, {
        x: `+=${((Math.random() - 0.5) * 400).toFixed(0)}`,
        y: `+=${((Math.random() - 0.5) * 400).toFixed(0)}`,
        duration: 1.2,
        ease: "back.out(2)",
        onComplete: () => animate(img),
      });
    });

    const animate = (el: HTMLImageElement) => {
      const rect = el.getBoundingClientRect();
      let dx = (Math.random() - 0.5) * 200,
        dy = (Math.random() - 0.5) * 200;
      if (rect.x + dx < 200) dx = 200 - rect.x;
      if (rect.x + dx + el.width > window.innerWidth - 200)
        dx = window.innerWidth - 200 - (rect.x + el.width);
      if (rect.y + dy < 200) dy = 200 - rect.y;
      if (rect.y + dy + el.height > window.innerHeight - 200)
        dy = window.innerHeight - 200 - (rect.y + el.height);
      gsap.to(el, {
        x: `+=${dx.toFixed(0)}`,
        y: `+=${dy.toFixed(0)}`,
        rotation: `+=${((Math.random() - 0.5) * 60).toFixed(0)}`,
        duration: 2 + Math.random() * 2,
        ease: "power1.inOut",
        onComplete: () => animate(el),
      });
    };
    animate(img);
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", handleBeforeUnload);
  if (Imgtimer) clearInterval(Imgtimer);
});
</script>

<style scoped lang="scss">
/* ===== 达妮娅对话 · 泡泡星穹风格 ===== */
$deep-blue: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;
$text-dim: rgba(240, 237, 245, 0.6);

.daniya-chat {
  position: relative;
  min-height: 100vh;
  padding-top: 64px;
  font-family: "Cinzel", "Noto Serif SC", serif;
  color: $text;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, $deep-blue 0%, #101a30 100%);
  overflow-x: hidden;

  .carousel {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    .carousel-image {
      position: absolute;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0;
      transition: opacity 1.2s ease;
      filter: brightness(0.45) saturate(0.7);
      &.active {
        opacity: 0.5;
      }
    }
  }
  .carousel2 {
    display: none;
  }

  .bg-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;

    .stars {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(
          1px 1px at 10% 15%,
          rgba(255, 255, 255, 0.4) 0%,
          transparent 100%
        ),
        radial-gradient(1.5px 1.5px at 85% 20%, $pink 0%, transparent 100%),
        radial-gradient(1px 1px at 30% 35%, $blue 0%, transparent 100%),
        radial-gradient(2px 2px at 60% 50%, $gold 0%, transparent 100%);
      opacity: 0.4;
    }

    .bubbles .bubble {
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(
        circle at 30% 30%,
        rgba($pink, 0.2),
        rgba($blue, 0.1) 50%,
        transparent 80%
      );
      border: 1px solid rgba($pink, 0.15);
      animation: bubbleFloat var(--duration) ease-in-out infinite;
      animation-delay: var(--delay);
      filter: blur(1px);
    }

    .golden-ribbon {
      position: absolute;
      bottom: 8%;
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
      opacity: 0.2;
      animation: ribbonShift 8s linear infinite;
    }
  }

  .chat-container {
    position: relative;
    z-index: 10;
    flex: 1;
    width: 920px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .stats-panel {
    background: rgba($deep-blue, 0.6);
    backdrop-filter: blur(12px);
    border-radius: 20px;
    padding: 18px 24px;
    border: 1px solid rgba($pink, 0.2);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: space-between;

    .stats-header {
      display: flex;
      align-items: center;
      gap: 8px;
      .stats-icon {
        color: $gold;
        font-size: 1.2rem;
      }
      .stats-title {
        font-weight: 700;
        color: $pink;
        letter-spacing: 2px;
      }
    }

    .stats-grid {
      display: flex;
      gap: 28px;
      .stat-item {
        text-align: center;
        .stat-label {
          display: block;
          font-size: 0.7rem;
          color: $text-dim;
        }
        .stat-value {
          display: block;
          font-size: 1.3rem;
          font-weight: 700;
          color: $blue;
        }
      }
    }

    .panel-buttons {
      display: flex;
      gap: 12px;
      .detail-btn,
      .settings-btn {
        display: flex;
        align-items: center;
        gap: 6px;
        background: rgba($pink, 0.15);
        border: 1px solid rgba($pink, 0.3);
        border-radius: 30px;
        padding: 8px 18px;
        color: $pink;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        &:hover {
          background: rgba($pink, 0.25);
          transform: translateY(-2px);
        }
      }
    }
  }

  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 12px 0 20px;
    max-height: calc(100vh - 320px);
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .message {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    &.user {
      flex-direction: row-reverse;
    }

    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background-size: cover;
      flex-shrink: 0;
      &.bot {
        transform: scaleX(-1);
        border: 2px solid $gold;
        background-image: url("@/assets/avatar/changli.png");
      }
      &.user {
        background: linear-gradient(135deg, $deep-blue, #101a30);
        border: 2px solid $pink;
      }
    }

    .bubble {
      max-width: 75%;
      padding: 16px 20px;
      background: rgba($deep-blue, 0.7);
      backdrop-filter: blur(8px);
      border: 1px solid rgba($pink, 0.2);
      border-radius: 18px;
      line-height: 1.7;
      word-break: break-word;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);

      .message.user & {
        background: linear-gradient(
          135deg,
          rgba($pink, 0.2),
          rgba($deep-blue, 0.8)
        );
        border-right: 3px solid $pink;
        border-radius: 18px 6px 18px 18px;
      }
      .message.bot & {
        background: linear-gradient(
          135deg,
          rgba($blue, 0.15),
          rgba($deep-blue, 0.8)
        );
        border-left: 3px solid $blue;
        border-radius: 6px 18px 18px 18px;
      }
      &.error {
        border-color: $pink;
        background: rgba($pink, 0.15);
      }
      &.loading .loading-text {
        color: $text-dim;
      }
      .content {
        font-size: 0.95rem;
      }
    }
  }

  .input-area {
    background: rgba($deep-blue, 0.7);
    backdrop-filter: blur(12px);
    border-radius: 20px;
    padding: 16px 20px;
    border: 1px solid rgba($pink, 0.25);
    display: flex;
    align-items: flex-end;
    gap: 16px;

    textarea {
      flex: 1;
      background: rgba(16, 24, 44, 0.7);
      border: 1px solid rgba($pink, 0.3);
      border-radius: 16px;
      padding: 14px 18px;
      color: $text;
      font-size: 0.95rem;
      outline: none;
      resize: none;
      min-height: 56px;
      max-height: 150px;
      font-family: inherit;
      &::placeholder {
        color: rgba($text, 0.4);
      }
      &:focus {
        border-color: $blue;
      }
    }

    .input-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      .clear-btn {
        background: transparent;
        border: 1px solid rgba($gold, 0.3);
        border-radius: 14px;
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: $text-dim;
        &:hover {
          border-color: $pink;
          color: $pink;
        }
      }
      .send-btn {
        padding: 0 28px;
        height: 44px;
        background: linear-gradient(135deg, $pink, $blue);
        border: none;
        border-radius: 14px;
        font-weight: 700;
        color: $deep-blue;
        cursor: pointer;
        &:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba($pink, 0.4);
        }
        &:disabled {
          opacity: 0.5;
          animation: cursorAnimation_disabled 1s infinite step-start;
        }
      }
    }
  }

  /* 弹窗 */
  .modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(10, 14, 30, 0.8);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;

    .modal-content {
      width: 480px;
      max-width: 100%;
      background: $deep-blue;
      border-radius: 24px;
      border: 1px solid $gold;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
      padding: 28px;

      .modal-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 24px;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba($gold, 0.3);
        .modal-icon {
          color: $gold;
        }
        h3 {
          margin: 0;
          color: $pink;
        }
      }

      .detail-list {
        list-style: none;
        padding: 0;
        li {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px dashed rgba($gold, 0.1);
          .detail-label {
            color: $text-dim;
          }
          .detail-value {
            color: $blue;
            font-weight: 600;
          }
        }
      }

      .close-btn {
        width: 100%;
        padding: 14px;
        background: linear-gradient(135deg, $pink, $blue);
        border: none;
        border-radius: 14px;
        font-weight: 700;
        color: $deep-blue;
        cursor: pointer;
        margin-top: 20px;
      }
    }
  }
  .settings-modal {
    .settings-form {
      margin-bottom: 28px;
      .setting-item {
        margin-bottom: 28px;
        label {
          display: block;
          font-weight: 600;
          color: $pink; // 樱粉标签
          margin-bottom: 8px;
          .optional {
            font-size: 0.8rem;
            color: $text-dim;
            font-weight: normal;
          }
        }
        textarea {
          width: 100%;
          background: rgba(16, 24, 44, 0.8);
          border: 1px solid rgba($pink, 0.3);
          border-radius: 12px;
          padding: 12px;
          color: $text;
          font-family: inherit;
          resize: vertical;
          &::placeholder {
            color: rgba($text, 0.4);
          }
          &:focus {
            border-color: $blue;
            outline: none;
            box-shadow: 0 0 8px rgba($blue, 0.3);
          }
        }
        .char-counter {
          text-align: right;
          font-size: 0.75rem;
          color: $text-dim;
          margin-top: 4px;
        }
        .temperature-control {
          display: flex;
          align-items: center;
          gap: 16px;
          input[type="range"] {
            flex: 1;
            height: 6px;
            -webkit-appearance: none;
            background: $text-dim;
            border-radius: 3px;
            outline: none;
            &::-webkit-slider-thumb {
              -webkit-appearance: none;
              width: 18px;
              height: 18px;
              background: $pink;
              border-radius: 50%;
              cursor: pointer;
              box-shadow: 0 0 6px $pink;
            }
          }
          .temp-value {
            min-width: 40px;
            text-align: center;
            font-weight: 700;
            color: $blue;
          }
        }
        .hint {
          font-size: 0.75rem;
          color: $text-dim;
          margin-top: 8px;
          line-height: 1.4;
          &::before {
            content: "✦ ";
            color: $gold;
          }
        }
      }
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      button {
        padding: 10px 20px;
        border-radius: 30px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        border: none;
      }
      .cancel-btn {
        background: rgba($gold, 0.1);
        color: $text-dim;
        border: 1px solid rgba($gold, 0.3);
        &:hover {
          background: rgba($gold, 0.2);
          color: $text;
        }
      }
      .save-btn {
        background: linear-gradient(135deg, $pink, $blue);
        color: $deep-blue;
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba($pink, 0.3);
        }
      }
    }
  }
  .floating-chibis {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 100;
    .chibi-img {
      position: absolute;
      width: 80px;
      pointer-events: auto;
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

  /* 响应式 */
  @media (max-width: 768px) {
    .carousel1 {
      display: none;
    }
    .carousel2 {
      display: block;
    }
    .stats-panel {
      .stats-grid {
        display: none;
      }
    }
    .message .bubble {
      max-width: 85%;
    }
  }
}
</style>
