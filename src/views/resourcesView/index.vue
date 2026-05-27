<template>
  <div class="daniya-resources">
    <!-- 背景轮播 -->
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
    <div class="daniya-decor" aria-hidden="true">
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

    <!-- 顶部标题区 -->
    <header class="hero">
      <div class="hero-inner">
        <h1>
          <span class="title-icon">✦</span> 泡泡资源站
          <span class="title-icon">✦</span>
        </h1>
        <p class="subtitle">分享关于达妮娅的链接，让泡泡载着它们飘向星穹</p>
      </div>
    </header>

    <main class="container">
      <!-- 上传区域 -->
      <section class="uploader" :class="{ collapsed: uploaderCollapsed }">
        <div class="uploader-head">
          <button
            class="toggle"
            @click="toggleUploader"
            :aria-expanded="!uploaderCollapsed"
          >
            <span v-if="uploaderCollapsed">✦ 展开上传区</span>
            <span v-else>✦ 收起上传区</span>
          </button>
        </div>

        <form
          @submit.prevent="addResource"
          class="upload-form"
          :aria-hidden="uploaderCollapsed"
        >
          <div class="row">
            <input
              v-model="form.title"
              type="text"
              placeholder="标题（必填，如有解压码也写这里吧）"
              aria-label="标题"
            />
            <input
              v-model="form.type"
              type="text"
              placeholder="链接类型（网页、B站视频、网盘等）"
              aria-label="来源"
            />
          </div>

          <div class="row">
            <input
              v-model="form.uploader"
              type="text"
              placeholder="你的名字（可选）"
              aria-label="上传人"
            />
            <input
              v-model="form.link"
              type="url"
              placeholder="链接地址（需以https开头）"
              aria-label="链接"
            />
          </div>

          <div class="actions">
            <button type="submit" class="btn primary">✦ 放飞泡泡</button>
          </div>
        </form>
      </section>

      <!-- 资源列表 -->
      <section class="list">
        <div class="list-header">
          <h2>✦ 泡泡资源（{{ resources.length }}）</h2>
          <div class="sort">
            <label>
              排序：
              <select v-model="sortBy">
                <option value="time">按时间（新→旧）</option>
                <option value="likes">按星光数（高→低）</option>
              </select>
            </label>
          </div>
        </div>

        <ul class="items">
          <li v-for="item in sortedResources" :key="item.id" class="item">
            <a
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              class="title"
            >
              {{ item.title }}
            </a>

            <div class="meta">
              <div class="left">
                <span class="uploader">{{ item.uploader || "匿名" }}</span>
                <span class="dot">•</span>
                <time :datetime="item.time">{{ formatTime(item.time) }}</time>
              </div>

              <div class="right">
                <button
                  @click.prevent="handleLike(item)"
                  :aria-pressed="likedIds.has(String(item.id))"
                  class="like-btn"
                  :class="{ active: likedIds.has(String(item.id)) }"
                >
                  <img
                    :src="
                      likedIds.has(String(item.id))
                        ? '/icons/heart-red-filled.svg'
                        : '/icons/heart-red-outline.svg'
                    "
                    class="heart-icon"
                    alt="heart"
                  />
                  <span class="count">{{ item.likes }}</span>
                </button>

                <span class="badge">{{ item.type }}</span>
              </div>
            </div>
          </li>
        </ul>

        <p v-if="resources.length === 0" class="empty">
          ✦ 目前没有泡泡，快来分享第一个链接吧！
        </p>
      </section>
    </main>

    <footer class="foot">✦ 点击标题即可跟随泡泡前往 ✦</footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import {
  getResourceList,
  createResource,
  likeResource,
} from "@/api/modules/resource";
import { ElMessage } from "element-plus";

interface Resource {
  id: number | string;
  title: string;
  uploader?: string;
  time: string;
  likes: number;
  link: string;
  type: string;
  role_key?: string;
}

const STORAGE_KEY = "fll_resources_v1";
const DEFAULT_ROLE = "daniya";

const form = ref<{
  title: string;
  uploader: string;
  link: string;
  type: string;
}>({
  title: "",
  uploader: "",
  link: "",
  type: "",
});

const resources = ref<Resource[]>([]);
const likedIds = ref(new Set<string>());
const sortBy = ref<"time" | "likes">("time");
const uploaderCollapsed = ref(false);

function mapServerToLocal(row: any): Resource {
  return {
    id: row.id,
    title: row.title,
    uploader: row.uploader || "匿名",
    time: row.created_at || row.time || new Date().toISOString(),
    likes: row.likes ?? 0,
    link: row.link,
    type: row.storage_type || row.type || "other",
    role_key: row.role_key,
  };
}

async function loadResources() {
  try {
    const res: any = await getResourceList({
      role_key: DEFAULT_ROLE,
      page: 1,
      pageSize: 100,
    });
    if (res && res.success && Array.isArray(res.data)) {
      resources.value = res.data.map(mapServerToLocal);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed.liked && Array.isArray(parsed.liked)) {
            parsed.liked.forEach((id: string) => likedIds.value.add(id));
          }
        } catch (e) {}
      }
      return;
    }
  } catch (err) {
    console.warn("拉取资源失败，使用本地缓存", err);
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.liked && Array.isArray(parsed.liked)) {
        parsed.liked.forEach((id: string) => likedIds.value.add(id));
      }
    }
  } catch (e) {
    console.warn("本地加载失败", e);
  }
}

function saveLocalCache() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ liked: Array.from(likedIds.value) })
    );
  } catch (e) {
    console.warn("保存本地缓存失败", e);
  }
}

// 背景轮播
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

// 固定泡泡样式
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

onMounted(() => {
  initBubbleStyles();
  loadResources();
  Imgtimer = window.setInterval(() => {
    currentIndex.value =
      (currentIndex.value + 1) % Math.max(1, randomFive.value.length);
  }, 5200);
  uploaderCollapsed.value = window.innerWidth <= 640;
});

function toggleUploader() {
  uploaderCollapsed.value = !uploaderCollapsed.value;
}

onBeforeUnmount(() => {
  if (Imgtimer) clearInterval(Imgtimer);
});

async function addResource() {
  const t = form.value.title.trim();
  const l = form.value.link.trim();
  if (!t || !l) return ElMessage.warning("请填写完整信息");
  if (!/^https?:\/\//i.test(l))
    return ElMessage.error("请输入正确的链接(https开头)");
  try {
    const payload = {
      title: t,
      uploader: form.value.uploader.trim() || "匿名",
      link: l,
      storage_type: form.value.type,
      role_key: DEFAULT_ROLE,
    };
    const res: any = await createResource(payload);
    if (res && res.success && res.data) {
      resources.value.unshift(mapServerToLocal(res.data));
      saveLocalCache();
      resetForm();
      ElMessage.success("泡泡飘向星穹，上传成功！");
      return;
    }
    ElMessage.error("上传失败");
  } catch (err) {
    console.warn("创建资源失败", err);
  }
}

function resetForm() {
  form.value = { title: "", uploader: "", link: "", type: "" };
}

async function handleLike(item: Resource) {
  const id = item.id;
  const wasLiked = likedIds.value.has(String(id));
  if (wasLiked) {
    likedIds.value.delete(String(id));
    item.likes = Math.max(0, item.likes - 1);
  } else {
    likedIds.value.add(String(id));
    item.likes++;
  }
  saveLocalCache();
  try {
    const res: any = await likeResource(id, wasLiked ? "unlike" : "like");
    if (res?.success && res.data && typeof res.data.likes !== "undefined") {
      item.likes = res.data.likes;
    }
  } catch (err) {
    if (wasLiked) {
      likedIds.value.add(String(id));
      item.likes++;
    } else {
      likedIds.value.delete(String(id));
      item.likes = Math.max(0, item.likes - 1);
    }
    saveLocalCache();
  }
}

const sortedResources = computed(() => {
  const arr = [...resources.value];
  if (sortBy.value === "time") {
    arr.sort((a, b) => +new Date(b.time) - +new Date(a.time));
  } else {
    arr.sort((a, b) => b.likes - a.likes);
  }
  return arr;
});

function formatTime(iso: string) {
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch (e) {
    return iso;
  }
}
</script>

<style scoped lang="scss">
$deep: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;

.daniya-resources {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(180deg, $deep 0%, #101a30 100%);
  color: $text;
  font-family: "Cinzel", "Noto Serif SC", "PingFang SC", sans-serif;
  display: flex;
  flex-direction: column;
  

  .carousel {
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: rgba($deep, 0.55);
      z-index: 1;
    }
    .carousel-image {
      position: absolute;
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: saturate(0.6) brightness(0.5);
      opacity: 0;
      transition: opacity 1s ease;
      &.active {
        opacity: 0.45;
      }
    }
  }
  .carousel2 {
    display: none;
  }

  .daniya-decor {
    position: fixed;
    inset: 0;
    z-index: 0;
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
        radial-gradient(2px 2px at 60% 50%, $gold 0%, transparent 100%),
        radial-gradient(
          1px 1px at 90% 55%,
          rgba(255, 255, 255, 0.4) 0%,
          transparent 100%
        ),
        radial-gradient(2px 2px at 15% 65%, $pink 0%, transparent 100%),
        radial-gradient(1.5px 1.5px at 70% 75%, $blue 0%, transparent 100%),
        radial-gradient(1px 1px at 45% 85%, $gold 0%, transparent 100%);
      opacity: 0.5;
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
      filter: blur(1px);
      animation: bubbleFloat var(--duration) ease-in-out infinite;
      animation-delay: var(--delay);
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
      opacity: 0.2;
      animation: ribbonShift 8s linear infinite;
    }
  }

  .hero {
    position: relative;
    z-index: 2;
    padding: 18px 12px;
    background: rgba($deep, 0.5);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid rgba($gold, 0.15);
    .hero-inner {
      max-width: 1000px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      h1 {
        margin: 0;
        font-size: 1.6rem;
        font-weight: 900;
        background: linear-gradient(90deg, $pink, $blue);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        .title-icon {
          -webkit-text-fill-color: $gold;
        }
      }
      .subtitle {
        margin: 4px 0 0;
        color: rgba($text, 0.7);
        font-size: 0.9rem;
        font-style: italic;
      }
    }
  }

  .container {
    position: relative;
    z-index: 2;
    max-width: 1000px;
    margin: 16px auto;
    padding: 0 12px;
    width: 100%;
    box-sizing: border-box;

    .uploader {
      border-radius: 16px;
      background: rgba($deep, 0.6);
      backdrop-filter: blur(8px);
      border: 1px solid rgba($pink, 0.2);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
      overflow: hidden;

      .uploader-head {
        display: flex;
        justify-content: flex-end;
        padding: 10px 14px;
        .toggle {
          background: transparent;
          border: 1px solid rgba($gold, 0.3);
          color: $gold;
          padding: 6px 14px;
          border-radius: 20px;
          cursor: pointer;
          font-weight: 700;
          font-size: 0.85rem;
          transition: all 0.2s;
          &:hover {
            border-color: $pink;
            color: $pink;
          }
        }
      }

      .upload-form {
        padding: 14px;
        max-height: 1600px;
        overflow: hidden;
        transition: max-height 0.3s ease, padding 0.3s ease;
        .row {
          display: flex;
          gap: 8px;
          margin-bottom: 10px;
          input {
            flex: 1;
            padding: 10px 14px;
            border-radius: 12px;
            border: 1px solid rgba($pink, 0.25);
            background: rgba(16, 24, 44, 0.7);
            color: $text;
            font-size: 0.9rem;
            outline: none;
            transition: border-color 0.2s, box-shadow 0.2s;
            &::placeholder {
              color: rgba($text, 0.4);
            }
            &:focus {
              border-color: $blue;
              box-shadow: 0 0 10px rgba($blue, 0.3);
            }
          }
        }
        .actions {
          .btn.primary {
            background: linear-gradient(135deg, $pink, $blue);
            border: none;
            padding: 10px 28px;
            border-radius: 30px;
            font-weight: 700;
            color: $deep;
            cursor: pointer;
            transition: all 0.2s;
            &:hover {
              transform: translateY(-2px);
              box-shadow: 0 8px 20px rgba($pink, 0.4);
            }
          }
        }
      }

      &.collapsed .upload-form {
        max-height: 0;
        padding-top: 0;
        padding-bottom: 0;
      }
    }

    .list {
      margin-top: 20px;
      .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        h2 {
          font-size: 1.1rem;
          color: $pink;
          margin: 0;
        }
        .sort select {
          padding: 6px 10px;
          border-radius: 10px;
          border: 1px solid rgba($gold, 0.3);
          background: rgba($deep, 0.7);
          color: $text;
          outline: none;
        }
      }

      .items {
        list-style: none;
        padding: 0;
        margin: 0;
        max-height: 60vh;
        overflow-y: auto;
        .item {
          background: rgba($deep, 0.5);
          backdrop-filter: blur(6px);
          border: 1px solid rgba($pink, 0.15);
          border-radius: 14px;
          padding: 14px 16px;
          margin-bottom: 10px;
          transition: all 0.25s;
          &:hover {
            transform: translateY(-3px);
            border-color: $pink;
            box-shadow: 0 8px 24px rgba($pink, 0.15);
          }
          .title {
            display: block;
            color: $text;
            font-weight: 700;
            text-decoration: none;
            font-size: 1rem;
            margin-bottom: 8px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            &:hover {
              color: $pink;
            }
          }
          .meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.8rem;
            .left {
              display: flex;
              align-items: center;
              gap: 6px;
              .uploader {
                color: $gold;
                font-weight: 600;
                padding: 6px;
              }
              .dot {
                opacity: 0.4;
              }
              time {
                color: rgba($text, 0.7);
              }
            }
            .right {
              display: flex;
              align-items: center;
              gap: 8px;
              .like-btn {
                background: none;
                border: none;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 4px;
                color: $pink;
                font-weight: 700;
                transition: transform 0.15s;
                &:hover {
                  transform: scale(1.1);
                }
                .heart-icon {
                  width: 16px;
                  height: 16px;
                }
                &.active .heart-icon {
                  filter: drop-shadow(0 0 4px $pink);
                }
              }
              .badge {
                padding: 3px 10px;
                border-radius: 20px;
                font-size: 0.7rem;
                font-weight: 700;
                background: rgba($blue, 0.2);
                color: $blue;
                border: 1px solid rgba($blue, 0.3);
              }
            }
          }
        }
      }
      .empty {
        text-align: center;
        color: rgba($text, 0.6);
        padding: 40px 0;
        font-style: italic;
      }
    }
  }

  .foot {
    position: relative;
    z-index: 2;
    text-align: center;
    color: rgba($gold, 0.7);
    font-size: 0.8rem;
    margin: 20px 0 40px;
    font-style: italic;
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

@media (max-width: 640px) {
  .daniya-resources {
   
    .carousel1 {
      display: none;
    }
    .carousel2 {
      display: block;
    }
    .hero .hero-inner h1 {
      font-size: 1.3rem;
    }
    .upload-form .row {
      flex-direction: column;
    }
    .items .item .title {
      white-space: normal;
    }
  }
}
</style>
