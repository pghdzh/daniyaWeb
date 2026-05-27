<template>
  <div class="daniya-gallery">
    <!-- 动态星空背景层 -->
    <div class="starfield-bg" aria-hidden="true">
      <div class="stars-layer stars-slow"></div>
      <div class="stars-layer stars-mid"></div>
      <div class="stars-layer stars-fast"></div>
    </div>

    <!-- 漂浮泡泡装饰 -->
    <div class="floating-bubbles" aria-hidden="true">
      <span
        v-for="(style, idx) in bubbleStyles"
        :key="idx"
        class="bubble"
        :style="style"
      ></span>
    </div>

    <!-- 顶部操作栏 -->
    <header class="gallery-header">
      <h1 class="gallery-title">
        <span class="title-icon">✦</span> 星穹泡泡图集
        <span class="title-icon">✦</span>
      </h1>
      <div class="header-actions">
        <button class="upload-btn" @click="openUploadModal">
          <span>+ 上传泡泡</span>
        </button>
        <button class="sort-btn" @click="toggleSort">
          按 {{ sortBy === "like_count" ? "星光数" : "最新" }} 排序
        </button>
        <button class="ranking-toggle" @click="expanded = !expanded">
          星光榜 {{ expanded ? "▾" : "▸" }}
        </button>
      </div>
    </header>

    <!-- 图片网格（泡泡卡片） -->
    <section class="bubble-grid">
      <div
        v-for="(img, index) in images"
        :key="img.id"
        class="bubble-card"
        @click="openLightbox(index)"
        ref="cards"
      >
        <div class="card-inner">
          <img
            :src="img.src"
            :alt="img.alt"
            loading="lazy"
            @load="onImageLoad($event)"
          />
          <div class="card-overlay">
            <span>✦ 查看星穹 ✦</span>
          </div>
          <button class="like-btn" @click.stop="handleLike(img)">
            <i class="heart" :class="{ liked: img.liked }"></i>
            <span class="like-count">{{ img.likeCount }}</span>
          </button>
        </div>
      </div>
      <div ref="sentinel" class="sentinel"></div>
      <div class="loading" v-if="loading">
        <span class="bubble-icon">✦</span> 泡泡凝聚中...
      </div>
      <div class="finished" v-if="finished">
        —— 已到达星穹边界 · 更多泡泡等待中 ——
      </div>
    </section>

    <!-- 侧边排行榜面板 -->
    <aside class="ranking-panel" :class="{ collapsed: !expanded }">
      <div class="panel-header">
        <h3>✦ 星光榜 ✦</h3>
        <span class="total-count">共{{ imgTotal }}张</span>
      </div>
      <transition name="slide">
        <ul v-if="expanded" class="ranking-list">
          <li
            v-for="(item, idx) in rankingList"
            :key="idx"
            class="ranking-item"
            :class="`rank-${idx + 1}`"
          >
            <span class="rank">{{ idx + 1 }}</span>
            <span class="name">{{ item.nickname }}</span>
            <span class="count">{{ item.count }} 张</span>
          </li>
        </ul>
      </transition>
    </aside>

    <!-- Lightbox -->
    <div v-if="lightboxOpen" class="lightbox" @click.self="closeLightbox">
      <span class="close" @click="closeLightbox">✕</span>
      <span class="prev" @click.stop="prevImage">‹</span>
      <img :src="images[currentIndex].src" :alt="images[currentIndex].alt" />
      <span class="next" @click.stop="nextImage">›</span>
    </div>

    <!-- 上传弹窗 -->
    <div
      v-if="uploadModalOpen"
      class="modal-overlay"
      @click.self="closeUploadModal"
    >
      <div class="modal-content">
        <h3>✦ 上传你的泡泡 ✦</h3>
        <div class="tip-container">
          <ul class="tips-list">
            <li>
              审核规则：1.不要色情倾向（不要露三点，我怕被封）
              2.要我能认出是达妮娅。
            </li>
            <li>
              由于没有用户系统，我这边不好做审核反馈，但只要显示上传成功，我这边肯定能收到。
            </li>
            <li>
              如果图片数量较多请在B站私信联系我给我网盘链接，因为云服务器比较小一次性上传太多图片可能会导致上传不上，感谢理解。
            </li>
            <li>
              因为审核上传一次比较麻烦，所以审核时间不定，最晚一周，感谢谅解。
            </li>
          </ul>
        </div>
        <p class="stats">
          今日已上传：<strong>{{ uploadedToday }}</strong> 张，
          剩余可上传：<strong>{{ remaining }}</strong> 张
        </p>
        <label>
          昵称
          <input v-model="nickname" type="text" placeholder="留下你的名字" />
        </label>
        <label>
          选择图片（最多 {{ remaining }} 张）
          <input
            ref="fileInput"
            type="file"
            multiple
            accept="image/*"
            @change="handleFileSelect"
          />
        </label>
        <p class="tip" v-if="selectedFiles.length">
          已选 {{ selectedFiles.length }} 张泡泡碎片
        </p>
        <div class="modal-actions">
          <button :disabled="!canSubmit || isUploading" @click="submitUpload">
            {{ isUploading ? "泡泡飞行中..." : "放飞泡泡" }}
          </button>
          <button class="cancel" @click="closeUploadModal">取消</button>
        </div>
      </div>
    </div>

    <!-- 浮动小人 -->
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
import { ref, onMounted, computed, nextTick, onBeforeUnmount } from "vue";
import { uploadImages } from "@/api/modules/images";
import { getRankingList } from "@/api/modules/ranking";
import { getImagesLikesList, likeImage } from "@/api/modules/imagesLikes";
import { gsap } from "gsap";
import { debounce } from "lodash";

const sortBy = ref<"uploaded_at" | "like_count">("like_count");
const order = ref<"asc" | "desc">("desc");

function toggleSort() {
  if (sortBy.value === "uploaded_at") {
    sortBy.value = "like_count";
  } else {
    sortBy.value = "uploaded_at";
  }
  order.value = "desc";

  pageImage.value = 1;
  images.value = [];
  loading.value = false;
  finished.value = false;

  window.scrollTo(0, 0);

  loadNextPage().then(() => {
    fillViewportIfNeeded();
  });
}

// 点赞相关
function getLikedIds(): number[] {
  const data = localStorage.getItem("likedImageIds");
  return data ? JSON.parse(data) : [];
}
function setLikedIds(ids: number[]) {
  localStorage.setItem("likedImageIds", JSON.stringify(ids));
}

async function handleLike(img: ImageItem) {
  if (img.liked) return;
  try {
    await likeImage(img.id);
    img.likeCount += 1;
    img.liked = true;
    const likedIds = getLikedIds();
    likedIds.push(img.id);
    setLikedIds(likedIds);
  } catch (error) {
    console.error("点赞失败", error);
    alert("星光闪烁失败，请稍后");
  }
}

interface ImageItem {
  src: string;
  alt: string;
  likeCount: number;
  id: number;
  liked: boolean;
}
interface RankingItem {
  id?: number;
  nickname: string;
  count: number;
}

const rankingList = ref<RankingItem[]>([]);
const expanded = ref(true);

const fetchRanking = async () => {
  const res = await getRankingList({
    page: 1,
    pageSize: 99,
    character_key: "daniya",
  });
  if (res.success) {
    rankingList.value = res.data;
  } else {
    console.error("获取排行榜失败", res.message);
  }
};

const images = ref<ImageItem[]>([]);
const pageImage = ref(1);
const limit = ref(10);
const loading = ref(false);
const finished = ref(false);
const sentinel = ref<HTMLElement | null>(null);

// 卡片渐显观察器
const observerCard = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observerCard.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

async function observeNewCards(startIndex = 0) {
  await nextTick();
  const cards = document.querySelectorAll<HTMLElement>(".bubble-card");
  for (let i = startIndex; i < cards.length; i++) {
    observerCard.observe(cards[i]);
  }
}

const fixImageUrl = (url: string): string => {
  if (url.includes("127.0.0.1")) {
    return url.replace("http://127.0.0.1", window.location.origin);
  }
  return url;
};

const imgTotal = ref(0);

async function loadNextPage() {
  if (loading.value || finished.value) return;
  loading.value = true;
  try {
    const res = await getImagesLikesList({
      page: pageImage.value,
      limit: limit.value,
      sortBy: sortBy.value,
      character_key: "daniya",
      order: order.value,
    });
    imgTotal.value = res.total;
    const likedIds = getLikedIds();
    const list = (
      res.images as Array<{ url: string; like_count: number; id: number }>
    ).map((item) => ({
      src: fixImageUrl(item.url),
      alt: "",
      likeCount: item.like_count,
      id: item.id,
      liked: likedIds.includes(item.id),
    }));
    if (list.length === 0) {
      finished.value = true;
      return;
    }
    const oldLength = images.value.length;
    const existingIds = new Set(images.value.map((i) => i.id));
    const filtered = list.filter((item) => !existingIds.has(item.id));
    images.value.push(...filtered);
    pageImage.value++;
    observeNewCards(oldLength);
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
}

// 防抖加载（哨兵触发时使用）
const debouncedLoad = debounce(
  () => {
    loadNextPage();
  },
  200,
  { leading: true, trailing: false }
);

// 自动填满视口函数
async function fillViewportIfNeeded() {
  if (loading.value || finished.value) return;
  await nextTick();
  const el = sentinel.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.top < window.innerHeight) {
    await loadNextPage();
    // 递归，直到哨兵被推出视口或数据加载完毕
    fillViewportIfNeeded();
  }
}

// Lightbox
const lightboxOpen = ref(false);
const currentIndex = ref(0);
function openLightbox(index: number) {
  currentIndex.value = index;
  lightboxOpen.value = true;
}
function closeLightbox() {
  lightboxOpen.value = false;
}
function prevImage() {
  currentIndex.value =
    (currentIndex.value + images.value.length - 1) % images.value.length;
}
function nextImage() {
  currentIndex.value = (currentIndex.value + 1) % images.value.length;
}
function onImageLoad(e: Event) {
  const img = e.target as HTMLImageElement;
  const card = img.closest(".bubble-card");
  card?.classList.add("loaded");
}

// 上传相关
const uploadModalOpen = ref(false);
const nickname = ref("");
const fileInput = ref<HTMLInputElement>();
const selectedFiles = ref<File[]>([]);

function getTodayKey() {
  return `uploaded_${new Date().toISOString().slice(0, 10)}`;
}
const uploadedToday = ref<number>(
  Number(localStorage.getItem(getTodayKey()) || 0)
);
const remaining = computed(() => Math.max(27 - uploadedToday.value, 0));
const canSubmit = computed(() => {
  return (
    nickname.value.trim().length > 0 &&
    selectedFiles.value.length > 0 &&
    selectedFiles.value.length <= remaining.value
  );
});

function clearOldUploadRecords() {
  const today = new Date();
  const storage = window.localStorage;
  for (const key of Object.keys(storage)) {
    if (!key.startsWith("uploaded_")) continue;
    const dateStr = key.slice("uploaded_".length);
    const recordDate = new Date(dateStr);
    if (isNaN(recordDate.getTime())) continue;
    const diffMs = today.getTime() - recordDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays > 2) storage.removeItem(key);
  }
}
function openUploadModal() {
  clearOldUploadRecords();
  nickname.value = "";
  selectedFiles.value = [];
  if (fileInput.value) fileInput.value.value = "";
  uploadedToday.value = Number(localStorage.getItem(getTodayKey()) || 0);
  uploadModalOpen.value = true;
}
function closeUploadModal() {
  uploadModalOpen.value = false;
}
function handleFileSelect(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files || []);
  if (!files) return;
  const validFiles: File[] = [];
  for (const file of files) {
    if (file.size > 20 * 1024 * 1024) {
      alert(`泡泡太大啦：${file.name}，请控制在20MB内`);
      continue;
    }
    validFiles.push(file);
  }
  if (validFiles.length === 0) return;
  if (validFiles.length > remaining.value) {
    alert(
      `今天最多还能上传 ${remaining.value} 张，已为你保留前 ${remaining.value} 张`
    );
    selectedFiles.value = files.slice(0, remaining.value);
  } else {
    selectedFiles.value = files;
  }
}
const isUploading = ref(false);
async function submitUpload() {
  if (!canSubmit.value) return;
  isUploading.value = true;
  try {
    const res = await uploadImages(
      selectedFiles.value,
      nickname.value.trim(),
      "daniya"
    );
    const uploadedCount = res.data.length;
    uploadedToday.value += uploadedCount;
    localStorage.setItem(getTodayKey(), String(uploadedToday.value));
    alert(`成功上传 ${uploadedCount} 片泡泡`);
    closeUploadModal();
  } catch (err: any) {
    console.error(err);
    alert(err.message || "泡泡飞走了，上传失败");
  } finally {
    isUploading.value = false;
  }
}

// 浮动小人
interface Chibi {
  src: string;
  top: number;
  left: number;
}
const chibiList = ref<Chibi[]>([]);
let sentinelObserver: IntersectionObserver;

// 固定泡泡样式
const bubbleStyles = ref<Record<string, string>[]>([]);
function initBubbleStyles() {
  const bubbles: Record<string, string>[] = [];
  const positions = [
    { top: "5%", left: "10%" },
    { top: "15%", left: "80%" },
    { top: "25%", left: "20%" },
    { top: "35%", left: "70%" },
    { top: "45%", left: "15%" },
    { top: "55%", left: "85%" },
    { top: "65%", left: "25%" },
    { top: "75%", left: "60%" },
    { top: "85%", left: "40%" },
    { top: "10%", left: "50%" },
    { top: "90%", left: "75%" },
    { top: "50%", left: "45%" },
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
  await fetchRanking();
  await loadNextPage();
  observeNewCards(0);

  sentinelObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) debouncedLoad();
    },
    { rootMargin: "0px", threshold: 0.1 }
  );
  if (sentinel.value) sentinelObserver.observe(sentinel.value);

  // 初次加载也自动填充视口
  fillViewportIfNeeded();

  // 浮动小人动画
  const total = 12;
  let pickCount = window.innerWidth <= 768 ? 1 : 3;
  const vw = window.innerWidth,
    vh = window.innerHeight;
  function shuffle(arr: any[]) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  const nums = shuffle(Array.from({ length: total }, (_, k) => k + 1));
  const picks = nums.slice(0, pickCount);
  chibiList.value = [];
  picks.forEach((i) => {
    chibiList.value.push({
      src: `/QImages/1 (${i}).png`,
      left: Math.random() * (vw - 100),
      top: Math.random() * (vh - 100),
    });
  });
  await nextTick();
  const imgs = document.querySelectorAll<HTMLImageElement>(".chibi-img");
  imgs.forEach((img, idx) => {
    gsap.fromTo(
      img,
      { opacity: 0, scale: 0.5 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "back.out(2)",
        delay: 0.2 * idx,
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
  observerCard.disconnect();
  if (sentinelObserver) sentinelObserver.disconnect();
});
</script>

<style scoped lang="scss">
// 达妮娅配色
$deep: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;
.sentinel {
  height: 20px;
  width: 100%;
  margin: 10px 0;
}
.daniya-gallery {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(180deg, $deep 0%, #101a30 100%);
  color: $text;
  font-family: "Noto Serif SC", "Cinzel", serif;
  overflow-x: hidden;
}

// ========== 动态星空背景 ==========
.starfield-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  .stars-layer {
    position: absolute;
    width: 100%;
    height: 300%;
    background: transparent;
    animation: starScroll linear infinite;
    &::before {
      content: "";
      position: absolute;
      width: 2px;
      height: 2px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 120px 80px #fff, 340px 200px $pink, 560px 120px $blue,
        780px 340px $gold, 980px 90px #fff, 1180px 280px $pink,
        1380px 160px $blue, 1580px 360px $gold, 180px 400px #fff,
        420px 520px $pink, 680px 440px $blue, 880px 580px $gold,
        1080px 420px #fff, 1280px 560px $pink, 1480px 480px $blue,
        1680px 620px $gold;
      animation: twinkle 4s ease-in-out infinite alternate;
    }
  }
  .stars-slow {
    animation-duration: 120s;
  }
  .stars-mid {
    animation-duration: 80s;
    &::before {
      opacity: 0.7;
      box-shadow: /* 另一组星点 */ 200px 150px $pink, 500px 320px #fff,
        800px 180px $blue, 1100px 400px $gold;
    }
  }
  .stars-fast {
    animation-duration: 50s;
    &::before {
      opacity: 0.5;
      box-shadow: /* 再一组 */ 380px 100px #fff, 720px 280px $blue,
        1060px 140px $pink, 1420px 320px $gold;
    }
  }
}

@keyframes starScroll {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-33.33%);
  }
}
@keyframes twinkle {
  from {
    opacity: 0.4;
  }
  to {
    opacity: 0.9;
  }
}

// ========== 漂浮泡泡 ==========
.floating-bubbles {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  .bubble {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba($pink, 0.3),
      rgba($blue, 0.1) 50%,
      transparent 80%
    );
    border: 1px solid rgba($pink, 0.2);
    filter: blur(1px);
    animation: bubbleFloat var(--duration) ease-in-out infinite;
    animation-delay: var(--delay);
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

// ========== 顶部栏 ==========
.gallery-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 40px;
  background: rgba($deep, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba($gold, 0.2);
  margin-bottom: 30px;

  .gallery-title {
    margin: 0;
    font-size: 2rem;
    background: linear-gradient(90deg, $pink, $blue);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    .title-icon {
      -webkit-text-fill-color: $gold;
    }
  }
  .header-actions {
    display: flex;
    gap: 12px;
    align-items: center;
  }
  .upload-btn {
    padding: 10px 20px;
    background: linear-gradient(135deg, $pink, $blue);
    border: none;
    border-radius: 30px;
    color: $deep;
    font-weight: bold;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba($pink, 0.4);
    }
  }
  .sort-btn,
  .ranking-toggle {
    padding: 10px 16px;
    background: rgba($deep, 0.8);
    border: 1px solid rgba($gold, 0.3);
    border-radius: 20px;
    color: $text;
    cursor: pointer;
    transition: 0.2s;
    &:hover {
      border-color: $pink;
    }
  }
}

// ========== 泡泡网格 ==========
.bubble-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 30px;
  padding: 20px 40px 120px;
  position: relative;
  z-index: 2;
  max-width: 1400px;
  margin: 0 auto;

  .bubble-card {
    width: 240px;
    height: 240px;
    perspective: 800px;
    cursor: pointer;
    transition: transform 0.3s;
    &:hover {
      transform: scale(1.05);
    }
    .card-inner {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba($pink, 0.2);
      transition: box-shadow 0.3s;
      &:hover {
        box-shadow: 0 12px 40px rgba($pink, 0.4);
      }
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: filter 0.5s;
      }
      .card-overlay {
        position: absolute;
        inset: 0;
        background: radial-gradient(circle, transparent 60%, rgba($deep, 0.7));
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s;
        span {
          color: $text;
          font-weight: bold;
          background: rgba($deep, 0.7);
          padding: 6px 14px;
          border-radius: 20px;
        }
      }
      &:hover .card-overlay {
        opacity: 1;
      }
      .like-btn {
        position: absolute;
        bottom: 10px;
        right: 25%;
        background: none;
        border: none;
        color: $pink;
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        .heart {
          width: 20px;
          height: 20px;
          background: url("/icons/heart-red-outline.svg") no-repeat center;
          background-size: contain;
          filter: drop-shadow(0 0 6px $pink);
          &.liked {
            background-image: url("/icons/heart-red-filled.svg");
            animation: pop 0.3s ease;
          }
        }
        .like-count {
          font-size: 0.9rem;
          font-weight: bold;
        }
      }
    }
  }
}

// ========== 排行榜面板 ==========
.ranking-panel {
  position: fixed;
  right: 20px;
  top: 120px;
  width: 220px;
  background: rgba($deep, 0.85);
  backdrop-filter: blur(10px);
  border: 1px solid rgba($gold, 0.2);
  border-radius: 20px;
  padding: 16px;
  z-index: 50;
  &.collapsed {
    .ranking-list {
      display: none;
    }
  }
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    h3 {
      margin: 0;
      color: $pink;
    }
    .total-count {
      font-size: 0.8rem;
    }
  }
  .ranking-list {
    list-style: none;
    padding: 0;
    .ranking-item {
      display: flex;
      justify-content: space-between;
      padding: 8px;
      border-radius: 10px;
      margin-bottom: 6px;
      background: rgba(255, 255, 255, 0.03);
      .rank {
        color: $gold;
        font-weight: bold;
        width: 24px;
      }
      .name {
        flex: 1;
      }
      .count {
        color: $blue;
      }
      &.rank-1 {
        background: linear-gradient(135deg, rgba($pink, 0.3), rgba($blue, 0.3));
      }
    }
  }
}

// ========== Lightbox ==========
.lightbox {
  position: fixed;
  inset: 0;
  background: rgba($deep, 0.95);
  backdrop-filter: blur(10px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    max-width: 90%;
    max-height: 90%;
    border-radius: 12px;
    box-shadow: 0 0 60px rgba($pink, 0.2);
  }
  .close,
  .prev,
  .next {
    position: absolute;
    color: $text;
    font-size: 2.5rem;
    cursor: pointer;
    &:hover {
      color: $pink;
    }
  }
  .close {
    top: 20px;
    right: 30px;
  }
  .prev {
    left: 20px;
  }
  .next {
    right: 20px;
  }
}

// 弹窗样式（简略，实际保持原组件完整样式）
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}
.modal-content {
  background: linear-gradient(
    180deg,
    rgba(26, 37, 64, 0.96),
    rgba(16, 24, 44, 0.98)
  );
  border: 1px solid rgba(212, 168, 67, 0.2);
  border-radius: 24px;
  padding: 32px;
  width: 640px;
  max-width: 90vw;
  color: #f0edf5;
  font-family: "Noto Serif SC", "PingFang SC", sans-serif;
  box-shadow: 0 30px 60px rgba(10, 14, 30, 0.8),
    inset 0 1px 0 rgba(244, 165, 184, 0.05);

  h3 {
    text-align: center;
    margin: 0 0 20px;
    font-size: 1.6rem;
    background: linear-gradient(90deg, #f4a5b8, #5b8def);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .tip-container {
    background: rgba(26, 37, 64, 0.5);
    border-left: 4px solid #f4a5b8;
    border-radius: 12px;
    padding: 16px 20px;
    margin-bottom: 20px;
    .tips-list {
      list-style: none;
      padding: 0;
      margin: 0;
      li {
        position: relative;
        padding-left: 24px;
        margin-bottom: 10px;
        font-size: 0.9rem;
        color: rgba(240, 237, 245, 0.9);
        line-height: 1.5;
        &::before {
          content: "✦";
          position: absolute;
          left: 0;
          top: 0;
          color: #d4a843;
        }
      }
    }
  }

  .stats {
    text-align: center;
    font-size: 0.95rem;
    margin: 16px 0;
    strong {
      color: #f4a5b8;
    }
  }

  label {
    display: block;
    margin-bottom: 16px;
    font-size: 0.95rem;
    input {
      display: block;
      width: 100%;
      margin-top: 6px;
      padding: 12px 14px;
      background: rgba(16, 24, 44, 0.8);
      border: 1px solid rgba(244, 165, 184, 0.3);
      border-radius: 12px;
      color: #f0edf5;
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      &:focus {
        border-color: #5b8def;
        box-shadow: 0 0 10px rgba(91, 141, 239, 0.3);
      }
      &::placeholder {
        color: rgba(240, 237, 245, 0.4);
      }
    }
  }

  .tip {
    text-align: right;
    color: #d4a843;
    font-size: 0.85rem;
    margin: 4px 0 16px;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 14px;
    margin-top: 20px;
    button:not(.cancel) {
      background: linear-gradient(135deg, #f4a5b8, #5b8def);
      border: none;
      border-radius: 40px;
      padding: 12px 28px;
      font-weight: 700;
      color: #1a2540;
      cursor: pointer;
      transition: all 0.2s;
      &:disabled {
        opacity: 0.5;
        animation: cursorAnimation_disabled 1s infinite step-start;
      }
      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(244, 165, 184, 0.4);
      }
    }
    .cancel {
      background: transparent;
      border: 1px solid rgba(212, 168, 67, 0.3);
      border-radius: 40px;
      padding: 12px 24px;
      color: #f0edf5;
      cursor: pointer;
      transition: 0.2s;
      &:hover {
        border-color: #f4a5b8;
        color: #f4a5b8;
      }
    }
  }
}

// 浮动小人
.floating-chibis {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  .chibi-img {
    position: absolute;
    width: 70px;
    pointer-events: auto;
  }
}

// 响应式
@media (max-width: 768px) {
  .gallery-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .bubble-grid {
    gap: 20px;
    padding: 10px 20px;
  }
  .bubble-card {
    width: 160px;
    height: 160px;
  }
  .ranking-panel {
    right: 10px;
    top: 160px;
    width: 180px;
  }
}

@keyframes pop {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.4);
  }
  100% {
    transform: scale(1);
  }
}
</style>
