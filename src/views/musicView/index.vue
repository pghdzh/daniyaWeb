<template>
  <section
    class="daniya-player"
    @keydown.space.prevent="onSpace"
    tabindex="0"
    ref="rootEl"
    aria-label="达妮娅 音乐泡泡"
  >
    <!-- 背景装饰层 -->
    <div class="bg-decor" aria-hidden="true">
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

    <div class="stage">
      <!-- 左侧：封面与控制 -->
      <div class="left" role="region" aria-label="播放器控制区">
        <div class="cover" :style="coverStyle">
          <video
            v-if="videoSrc"
            class="video-background"
            :src="videoSrc"
            autoplay
            muted
            loop
            playsinline
            aria-hidden="true"
            tabindex="-1"
            :class="videoClass"
          ></video>

          <div v-if="loadingAudio" class="loading-overlay" aria-hidden="true">
            <div class="spinner" />
            <div class="loading-text">✦ 泡泡生成中 ✦</div>
          </div>
        </div>

        <div class="controls">
          <div class="title" :title="current?.title || '未选择泡泡'">
            {{ current?.title || "未选择泡泡" }}
          </div>

          <div class="meta">
            <span class="time">{{ formatTime(currentTime) }}</span>
            <span class="divider">/</span>
            <span class="time">{{ formatTime(duration) }}</span>
          </div>

          <div
            class="progress-wrap"
            ref="progressWrap"
            @click="seekByClick"
            @pointerdown.prevent="onPointerDownProgress"
            role="slider"
            :aria-valuemin="0"
            :aria-valuemax="duration"
            :aria-valuenow="currentTime"
            aria-label="进度条"
          >
            <div class="progress-bar">
              <div
                class="progress"
                :style="{ width: progressPercent + '%' }"
              ></div>
            </div>
            <div
              class="progress-handle"
              :style="{ left: progressPercent + '%' }"
              aria-hidden="true"
            ></div>
          </div>

          <div class="btns">
            <button class="icon" @click="prev" aria-label="上一首">⟵</button>
            <button
              class="play"
              @click="togglePlay"
              :aria-pressed="playing"
              :aria-label="playing ? '暂停' : '播放'"
            >
              <span v-if="!playing">▶</span>
              <span v-else>❚❚</span>
            </button>
            <button class="icon" @click="next" aria-label="下一首">⟶</button>

            <div class="modes" role="group" aria-label="播放模式">
              <button
                :class="{ active: shuffle }"
                @click="toggleShuffle"
                title="随机播放"
              >
                🔀
              </button>
              <button
                :class="{ active: repeatMode !== 'off' }"
                @click="toggleRepeat"
                title="循环模式"
              >
                🔁
              </button>
            </div>

            <div class="volume" aria-label="音量控制">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                v-model.number="volume"
                aria-label="音量"
              />
            </div>
          </div>

          <div v-if="errorMessage" class="error-msg" role="status">
            {{ errorMessage }}
          </div>
        </div>
      </div>

      <!-- 右侧：播放列表 -->
      <div
        class="right"
        :class="{ collapsed: !playlistOpen && isMobile }"
        role="region"
        aria-label="播放列表"
      >
        <div class="playlist-header">
          <div class="left-head">
            <h3>✦ 泡泡曲库</h3>
            <button
              class="toggle-list-text"
              @click="togglePlaylist"
              :title="playlistOpen ? '收起播放列表' : '展开播放列表'"
            >
              {{ playlistOpen ? "收起" : "展开" }}
            </button>
            <div class="api-hint">
              {{ loading ? "加载中…" : list.length ? "" : "暂无泡泡" }}
            </div>
          </div>
          <div class="search-wrap">
            <input
              v-model="searchTerm"
              @input="onSearchInput"
              placeholder="搜索泡泡曲…"
              aria-label="搜索曲目"
            />
            <button
              v-if="searchTerm"
              class="clear"
              @click="clearSearch"
              aria-label="清除搜索"
            >
              ✕
            </button>
          </div>
        </div>

        <div class="list-area">
          <div v-if="loading" class="list-loading">
            <div class="small-spinner" />
            加载星穹曲库...
          </div>

          <ul class="playlist" role="list">
            <li
              v-for="(item, idx) in filteredList"
              :key="item.name || idx"
              :class="{ active: current && item.name === current.name }"
              @click="selectTrack(idx)"
              tabindex="0"
              @keyup.enter="selectTrack(idx)"
              role="listitem"
              :aria-current="idx === index ? 'true' : 'false'"
            >
              <div class="left-col">
                <div class="dot" aria-hidden="true"></div>
                <div class="title" :title="item.title">{{ item.title }}</div>
              </div>
              <div class="right-col">
                <div class="len">
                  {{ item.duration ? formatTime(item.duration) : "--:--" }}
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <audio
      ref="audioRef"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
      @loadedmetadata="onLoadedMetadata"
      @error="onAudioError"
      preload="metadata"
    ></audio>
  </section>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
} from "vue";
import { getMusicList, getMusicUrl } from "@/api/modules/music";

type MusicItem = {
  name: string;
  title: string;
  url?: string;
  duration?: number | null;
};

const list = ref<MusicItem[]>([]);
const loading = ref(false);
const index = ref<number>(-1);
const playing = ref(false);
const audioRef = ref<HTMLAudioElement | null>(null);
const currentTime = ref<number>(0);
const duration = ref<number>(0);
const volume = ref<number>(
  Number(localStorage.getItem("daniya_volume") ?? 0.8)
);
const shuffle = ref<boolean>(false);
const repeatMode = ref<"off" | "one" | "all">("off");

const rootEl = ref<HTMLElement | null>(null);
const progressWrap = ref<HTMLElement | null>(null);
const dragging = ref(false);
const playlistOpen = ref(true);
const errorMessage = ref<string | null>(null);
const loadingAudio = ref(false);

const isMobile = ref<boolean>(window.innerWidth <= 920);
window.addEventListener("resize", () => {
  isMobile.value = window.innerWidth <= 920;
});

const videoSrc = ref("");
const videoClass = ref("");

const searchTerm = ref("");
let searchTimer: any = null;
const searchDebounceMs = 240;

const current = computed(() =>
  index.value >= 0 && list.value[index.value] ? list.value[index.value] : null
);
const progressPercent = computed(() =>
  duration.value
    ? Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
    : 0
);

const coverStyle = computed(() => {
  const t = current.value?.title || "daniya";
  let hash = 0;
  for (let i = 0; i < t.length; i++)
    hash = (hash << 5) - hash + t.charCodeAt(i);
  const r1 = (Math.abs(hash) % 60) + 80; // 偏向亮色
  const r2 = (Math.abs(hash * 3) % 60) + 80;
  return {
    background: `radial-gradient(circle at 30% 30%, rgba(244,165,184,0.08), transparent 20%),
                 linear-gradient(135deg, rgba(${r1},${r2},255,0.1), rgba(91,141,239,0.1))`,
  };
});

const filteredList = computed(() => {
  const term = (searchTerm.value || "").trim().toLowerCase();
  if (!term) return list.value;
  return list.value.filter((i) => (i.title || "").toLowerCase().includes(term));
});

async function fetchList() {
  loading.value = true;
  try {
    const res = await getMusicList();
    const items =
      res?.ok && Array.isArray(res.list)
        ? res.list
        : Array.isArray(res)
        ? res
        : res?.list ?? [];
    list.value = items.map((it: any) => ({
      name: it.name,
      title: it.title ?? (it.name ? it.name.replace(/\.mp3$/i, "") : "未知"),
      url: getMusicUrl(it.name),
      duration: null,
    }));
  } catch (e) {
    console.error("获取音乐列表失败", e);
    list.value = [];
    errorMessage.value = "加载泡泡曲库失败";
  } finally {
    loading.value = false;
  }
}

async function safeSetSrc(url: string) {
  const a = audioRef.value!;
  errorMessage.value = null;
  loadingAudio.value = true;
  try {
    try {
      const head = await fetch(url, { method: "HEAD" });
      if (!head.ok) throw new Error(`资源响应 ${head.status}`);
    } catch (e) {}
    a.src = url;
    a.load();
  } catch (err) {
    console.error("设置音源失败", err);
    errorMessage.value = "无法加载音频";
    throw err;
  } finally {
    // loadingAudio 将在 loadedmetadata 或 error 中关闭
  }
}

async function loadCurrent(doPlay = false) {
  const a = audioRef.value;
  const curr = current.value;
  if (!a || !curr) return;
  a.pause();
  duration.value = 0;
  currentTime.value = 0;
  try {
    await safeSetSrc(curr.url || getMusicUrl(curr.name));
    if (doPlay) await play();
  } catch {
    playing.value = false;
    loadingAudio.value = false;
  }
}

async function play() {
  const a = audioRef.value;
  if (!a) return;
  try {
    await a.play();
    playing.value = true;
    errorMessage.value = null;
  } catch (e: any) {
    console.warn("播放失败", e);
    playing.value = false;
    errorMessage.value = "播放被阻止或资源不可用";
  }
}
function pause() {
  audioRef.value?.pause();
  playing.value = false;
}
function togglePlay() {
  if (!audioRef.value) return;
  if (playing.value) pause();
  else play();
}
function selectTrack(idxInFiltered: number) {
  const item = filteredList.value[idxInFiltered];
  if (!item) return;
  const originalIndex = list.value.findIndex((it) => it.name === item.name);
  if (originalIndex === -1) return;
  index.value = originalIndex;
  loadCurrent(true);
}

function onTimeUpdate(e: Event) {
  const t = e.target as HTMLAudioElement;
  currentTime.value = t.currentTime || 0;
}
function onLoadedMetadata(e: Event) {
  const t = e.target as HTMLAudioElement;
  duration.value = isFinite(t.duration) ? t.duration : 0;
  if (current.value && !current.value.duration)
    current.value.duration = duration.value;
  loadingAudio.value = false;
}
function onEnded() {
  loadingAudio.value = false;
  if (repeatMode.value === "one") {
    if (audioRef.value) {
      audioRef.value.currentTime = 0;
      play();
    }
    return;
  }
  if (shuffle.value) {
    playRandom();
    return;
  }
  if (index.value < list.value.length - 1) selectTrack(index.value + 1);
  else {
    if (repeatMode.value === "all") selectTrack(0);
    else playing.value = false;
  }
}
function onAudioError(e: Event) {
  console.error("audio error", audioRef.value?.error);
  errorMessage.value = "音频播放出错";
  playing.value = false;
  loadingAudio.value = false;
}

function next() {
  if (!list.value.length) return;
  if (shuffle.value) {
    playRandom();
    return;
  }
  if (index.value < list.value.length - 1) selectTrack(index.value + 1);
  else if (repeatMode.value === "all") selectTrack(0);
}
function prev() {
  if (!audioRef.value) return;
  if (audioRef.value.currentTime > 4) {
    audioRef.value.currentTime = 0;
    return;
  }
  if (index.value > 0) selectTrack(index.value - 1);
  else if (repeatMode.value === "all") selectTrack(list.value.length - 1);
}
function playRandom() {
  if (!list.value.length) return;
  if (list.value.length === 1) {
    selectTrack(0);
    return;
  }
  let i = index.value;
  while (i === index.value) i = Math.floor(Math.random() * list.value.length);
  selectTrack(i);
}

function seekByClick(e: MouseEvent | TouchEvent) {
  if (!progressWrap.value || !duration.value || !audioRef.value) return;
  const rect = progressWrap.value.getBoundingClientRect();
  const clientX =
    (e as MouseEvent).clientX ?? (e as TouchEvent).touches?.[0]?.clientX;
  if (clientX == null) return;
  const x = Math.min(Math.max(0, clientX - rect.left), rect.width);
  const ratio = x / rect.width;
  audioRef.value.currentTime = ratio * duration.value;
  currentTime.value = audioRef.value.currentTime;
}
function onPointerDownProgress(e: PointerEvent) {
  if (!progressWrap.value || !audioRef.value || !duration.value) return;
  dragging.value = true;
  (e.target as Element).setPointerCapture?.(e.pointerId);
  window.addEventListener("pointermove", onPointerMoveProgress);
  window.addEventListener("pointerup", onPointerUpProgress);
  handlePointer(e);
}
function onPointerMoveProgress(e: PointerEvent) {
  handlePointer(e);
}
function onPointerUpProgress(e: PointerEvent) {
  dragging.value = false;
  window.removeEventListener("pointermove", onPointerMoveProgress);
  window.removeEventListener("pointerup", onPointerUpProgress);
}
function handlePointer(e: PointerEvent) {
  if (!progressWrap.value || !audioRef.value || !duration.value) return;
  const rect = progressWrap.value.getBoundingClientRect();
  const x = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
  const ratio = x / rect.width;
  audioRef.value.currentTime = ratio * duration.value;
  currentTime.value = audioRef.value.currentTime;
}

watch(volume, (v) => {
  if (audioRef.value) audioRef.value.volume = v;
  localStorage.setItem("daniya_volume", String(v));
});

function toggleShuffle() {
  shuffle.value = !shuffle.value;
}
function toggleRepeat() {
  if (repeatMode.value === "off") repeatMode.value = "all";
  else if (repeatMode.value === "all") repeatMode.value = "one";
  else repeatMode.value = "off";
}

function onSpace() {
  if (
    document.activeElement &&
    ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
  )
    return;
  togglePlay();
}

function togglePlaylist() {
  playlistOpen.value = !playlistOpen.value;
  if (playlistOpen.value)
    nextTick(() => {
      const el = document.querySelector(".playlist li.active");
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
}

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchTimer = null;
  }, searchDebounceMs);
}
function clearSearch() {
  searchTerm.value = "";
}

function formatTime(sec?: number) {
  if (!sec || !isFinite(sec)) return "--:--";
  const s = Math.floor(sec % 60);
  const m = Math.floor(sec / 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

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
  audioRef.value =
    (document.querySelector(".daniya-player audio") as HTMLAudioElement) ??
    null;
  if (audioRef.value) audioRef.value.volume = volume.value;

  const isM = isMobile.value;
  const folder = isM ? "/mp1" : "/mp2";
  const idx = Math.floor(Math.random() * 3) + 1;
  videoSrc.value = `${folder}/1 (${idx}).mp4`;
  videoClass.value = isM ? "landscape" : "portrait";

  await fetchList();

  window.addEventListener("keydown", globalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", globalKeydown);
});

function globalKeydown(e: KeyboardEvent) {
  if (e.code === "Space") {
    if (
      document.activeElement &&
      ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
    )
      return;
    e.preventDefault();
    togglePlay();
  } else if (e.code === "Escape") {
    pause();
  }
}
</script>

<style scoped lang="scss">
// 达妮娅配色
$deep: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;
$glass: rgba(244, 165, 184, 0.06);
$shadow: rgba(10, 14, 30, 0.6);

.daniya-player {
  position: relative;
  min-height: 100vh;
  padding: 20px;
  padding-top: 80px;
  background: radial-gradient(circle at center, #1e3050, $deep);
  color: $text;
  font-family: "Cinzel", "Noto Serif SC", serif;
  outline: none;
  overflow: hidden;
}

.bg-decor {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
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
    opacity: 0.3;
  }
  .bubbles .bubble {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba($pink, 0.25),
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

.stage {
  display: flex;
  gap: 18px;
  max-width: 1100px;
  margin: 0 auto;
  align-items: flex-start;
  position: relative;
  z-index: 2;
}

.left {
  width: 420px;
  background: rgba($deep, 0.5);
  backdrop-filter: blur(12px);
  border: 1px solid rgba($pink, 0.15);
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 12px 32px $shadow;
}

.cover {
  width: 100%;
  height: 560px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 -6px 28px rgba(0, 0, 0, 0.45);
}
.video-background {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.85;
  filter: saturate(0.9) contrast(0.95);
}


.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba($deep, 0.4);
  z-index: 8;
  .spinner {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 4px solid rgba(255, 255, 255, 0.1);
    border-top-color: $pink;
    animation: spin 1s linear infinite;
  }
  .loading-text {
    margin-top: 10px;
    color: $text;
    font-weight: 600;
  }
}

.controls {
  margin-top: 14px;
}
.title {
  font-size: 1.1rem;
  font-weight: 800;
  background: linear-gradient(90deg, $pink, $blue);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.meta {
  margin-top: 6px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.progress-wrap {
  margin-top: 10px;
  cursor: pointer;
  touch-action: none;
}
.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  overflow: hidden;
}
.progress {
  height: 100%;
  background: linear-gradient(90deg, $pink, $blue);
  box-shadow: 0 0 8px $pink;
  transition: width 120ms linear;
}
.progress-handle {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: $gold;
  transform: translate(-50%, -3px);
  box-shadow: 0 0 8px $gold;
}

.btns {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  button {
    background: transparent;
    border: none;
    color: $text;
    font-size: 18px;
    cursor: pointer;
    padding: 8px;
    border-radius: 8px;
    transition: all 0.2s;
    &:hover {
      transform: translateY(-2px);
    }
  }
  .play {
    font-size: 20px;
    background: linear-gradient(135deg, $pink, $blue);
    border-radius: 12px;
    padding: 8px 16px;
    box-shadow: 0 4px 12px rgba($pink, 0.4);
  }
  .modes button {
    margin-right: 6px;
    border: 1px solid rgba($gold, 0.2);
    &.active {
      background: rgba($pink, 0.2);
      border-color: $pink;
    }
  }
  .volume input[type="range"] {
    width: 100px;
  }
}

.error-msg {
  margin-top: 8px;
  color: $pink;
  font-weight: 600;
}

.right {
  flex: 1;
  background: rgba($deep, 0.4);
  backdrop-filter: blur(12px);
  border: 1px solid rgba($pink, 0.15);
  border-radius: 16px;
  padding: 16px;
  max-height: 68vh;
  display: flex;
  flex-direction: column;
  &.collapsed {
    max-height: 64px;
  }
}
.playlist-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  h3 {
    margin: 0;
    color: $pink;
  }
  .toggle-list-text {
    display: none;
    background: transparent;
    border: 1px solid rgba($gold, 0.3);
    color: $text;
    padding: 6px 12px;
    border-radius: 8px;
    cursor: pointer;
  }
}
.search-wrap input {
  background: rgba($deep, 0.8);
  border: 1px solid rgba($pink, 0.3);
  border-radius: 10px;
  padding: 8px 12px;
  color: $text;
  width: 200px;
}
.list-area {
  flex: 1;
  overflow: hidden;
}
.playlist {
  list-style: none;
  padding: 0;
  margin: 0;
  overflow-y: auto;
  max-height: calc(68vh - 60px);
  padding-bottom: 20px;
}
.playlist li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: rgba($pink, 0.08);
    transform: translateX(-4px);
  }
  &.active {
    background: rgba($pink, 0.15);
    border-left: 3px solid $pink;
  }
  .left-col {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: $gold;
    flex-shrink: 0;
  }
  .title {
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: normal;
    word-break: break-word;
    font-weight: 600;
  }
  .len {
    color: rgba($text, 0.6);
    font-weight: 600;
    min-width: 45px;
    text-align: right;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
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

@media (max-width: 920px) {
  .toggle-list-text {
    display: block !important;
  }
  .stage {
    flex-direction: column;
  }
  .left {
    width: 100%;
  }
  .cover {
    height: 220px;
  }
  .right {
    width: 100%;
    max-height: none;
  }
}
@media (max-width: 520px) {
  .search-wrap input {
    width: 140px;
  }
}
</style>
