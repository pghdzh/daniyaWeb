<template>
  <div class="daniya-wiki">
    <!-- 背景轮播（固定100vh高度，不拉伸） -->
    <div class="carousel" aria-hidden="true">
      <img
        v-for="(src, idx) in randomFive"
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
      <div class="glow-orb"></div>
    </div>

    <!-- 头部 -->
    <header class="wiki-header">
      <div class="title">
        <h1>
          <span class="title-icon">✦</span> 达妮娅泡泡笔记
          <span class="title-icon">✦</span>
        </h1>
        <p class="subtitle">每片星尘，都是一个未说完的故事</p>
      </div>
      <div class="actions">
        <input
          v-model="search"
          class="search"
          placeholder="搜索标题或者标签..."
        />
        <button class="btn btn-new" @click="openCreate">✦ 新建泡泡</button>
      </div>
    </header>

    <!-- 词条列表 -->
    <main class="wiki-body">
      <div v-if="filteredEntries.length === 0" class="empty">
        ✦ 没有找到匹配的泡泡 ✦
      </div>

      <ul class="entry-list">
        <li v-for="entry in filteredEntries" :key="entry.id" class="entry-card">
          <div class="entry-head">
            <div class="entry-meta" @click="openDetail(entry)">
              <div class="entry-title-wrap">
                <h2 class="entry-title">{{ entry.title }}</h2>
                <span class="entry-badge">✦ {{ entry.slug || "未设置" }}</span>
              </div>
              <div class="entry-info">
                <span class="meta-item">作者：{{ entry.author }}</span>
                <span class="meta-item"
                  >时间：{{ formatTime(entry.updatedAt) }}</span
                >
              </div>
            </div>

            <div class="entry-actions">
              <button
                class="like"
                :class="{ active: isLiked(entry.id) }"
                :aria-pressed="isLiked(entry.id)"
                @click.stop="toggleLike(entry.id)"
              >
                <img
                  :src="
                    isLiked(entry.id)
                      ? '/icons/heart-red-filled.svg'
                      : '/icons/heart-red-outline.svg'
                  "
                  alt="like"
                />
                <span class="like-count">{{ entry.likes }}</span>
              </button>
              <div class="edit-delete" v-if="canEdit(entry.id)">
                <button class="small" @click="openEdit(entry)">编辑</button>
                <button class="small danger" @click="remove(entry.id)">
                  删除
                </button>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </main>

    <!-- 编辑/新建弹窗 -->
    <transition name="fade-zoom">
      <div class="modal-overlay" v-if="showModal">
        <div class="modal">
          <header class="modal-header">
            <h3>{{ editing ? "编辑泡泡" : "新建泡泡" }}</h3>
            <button class="close" @click="closeModal">✕</button>
          </header>
          <section class="modal-body">
            <label>
              标题
              <input v-model="form.title" placeholder="输入标题" />
            </label>
            <label>
              标签
              <input
                v-model="form.slug"
                placeholder="比如：彩蛋、祝福、二创小说等等"
              />
            </label>
            <label>
              作者
              <input v-model="form.author" placeholder="你的名字" />
            </label>
            <label>
              内容
              <textarea
                v-model="form.content"
                rows="8"
                placeholder="在这里写下词条内容…"
              ></textarea>
            </label>
          </section>
          <footer class="modal-footer">
            <button class="btn ghost" @click="closeModal">取消</button>
            <button class="btn" @click="submit">
              {{ editing ? "保存" : "放飞泡泡" }}
            </button>
          </footer>
        </div>
      </div>
    </transition>

    <!-- 详情弹窗 -->
    <transition name="fade-zoom">
      <div class="modal-overlay" v-if="detailEntry">
        <div class="modal detail-modal">
          <header class="modal-header">
            <h3>{{ detailEntry.title }}</h3>
            <button class="close" @click="detailEntry = null">✕</button>
          </header>
          <section class="modal-body">
            <div class="detail-content">{{ detailEntry.content }}</div>
          </section>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { ElMessage } from "element-plus";
import {
  getWikiList,
  createWiki,
  updateWiki,
  deleteWiki,
  likeWiki,
} from "@/api/modules/wiki";

const LS_MY_WIKI_IDS = "daniya:wiki:my_ids";
const myWikiIds: string[] = JSON.parse(
  localStorage.getItem(LS_MY_WIKI_IDS) || "[]"
);
const markAsMine = (id: string | number) => {
  if (!myWikiIds.includes(String(id))) {
    myWikiIds.push(String(id));
    localStorage.setItem(LS_MY_WIKI_IDS, JSON.stringify(myWikiIds));
  }
};
const canEdit = (id: string | number) => myWikiIds.includes(String(id));

const entries = ref<any[]>([]);
const LS_LIKED_IDS = "daniya:wiki:liked_ids";
const likedIds = ref<string[]>(
  JSON.parse(localStorage.getItem(LS_LIKED_IDS) || "[]")
);

const showModal = ref(false);
const editing = ref(false);
const editingId = ref<string | number | null>(null);
const detailEntry = ref<any>(null);
const form = reactive({ title: "", slug: "", author: "", content: "" });
const search = ref("");

function formatTime(ts: string | number | null | undefined) {
  if (!ts) return "未知时间";
  const date = new Date(ts);
  if (isNaN(date.getTime())) return "未知时间";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

async function loadEntries() {
  try {
    const res: any = await getWikiList();
    entries.value = res.data.map((e: any) => ({
      ...e,
      createdAt: e.createdAt || e.created_at,
      updatedAt: e.updatedAt || e.updated_at,
    }));
  } catch (err) {
    console.error(err);
    ElMessage.error("加载泡泡笔记失败");
  }
}

function openCreate() {
  editing.value = false;
  editingId.value = null;
  form.title = "";
  form.slug = "";
  form.author = "";
  form.content = "";
  showModal.value = true;
}
function openEdit(entry: any) {
  if (!canEdit(entry.id)) {
    ElMessage.warning("只有笔记的主人可以编辑");
    return;
  }
  editing.value = true;
  editingId.value = entry.id;
  form.title = entry.title;
  form.slug = entry.slug;
  form.author = entry.author;
  form.content = entry.content;
  showModal.value = true;
}
function closeModal() {
  showModal.value = false;
}

const canSubmit = computed(() => form.title.trim() && form.content.trim());

async function submit() {
  if (!canSubmit.value) {
    ElMessage.warning("请填写标题和内容");
    return;
  }
  const payload: any = {
    title: form.title.trim(),
    author: form.author.trim() || "匿名",
    content: form.content.trim(),
    slug: form.slug.trim() || null,
  };
  try {
    if (editing.value && editingId.value) {
      await updateWiki(editingId.value, payload);
      ElMessage.success("泡泡笔记已更新");
    } else {
      const res: any = await createWiki(payload);
      markAsMine(res.data.id);
      ElMessage.success("泡泡飞向星穹，笔记已创建");
    }
    showModal.value = false;
    loadEntries();
  } catch (err) {
    console.error(err);
    ElMessage.error("提交失败");
  }
}

async function remove(id: string | number) {
  if (!canEdit(id)) {
    ElMessage.warning("只有笔记的主人可以删除");
    return;
  }
  if (!confirm("确认删除这个泡泡笔记？此操作不可撤销")) return;
  try {
    await deleteWiki(id);
    const index = myWikiIds.indexOf(String(id));
    if (index !== -1) myWikiIds.splice(index, 1);
    localStorage.setItem(LS_MY_WIKI_IDS, JSON.stringify(myWikiIds));
    ElMessage.success("泡泡已消散");
    loadEntries();
  } catch (err) {
    console.error(err);
    ElMessage.error("删除失败");
  }
}

function persistLikedIds() {
  localStorage.setItem(LS_LIKED_IDS, JSON.stringify(likedIds.value));
}
function isLiked(id: string | number) {
  return likedIds.value.includes(String(id));
}

async function toggleLike(id: string | number) {
  const entry = entries.value.find((e) => e.id === id);
  if (!entry) return;
  const idStr = String(id);
  const wasLiked = likedIds.value.includes(idStr);
  if (wasLiked) {
    entry.likes = Math.max(0, (entry.likes || 0) - 1);
    likedIds.value = likedIds.value.filter((x) => x !== idStr);
  } else {
    entry.likes = (entry.likes || 0) + 1;
    likedIds.value.push(idStr);
  }
  persistLikedIds();
  try {
    await likeWiki(id, wasLiked ? "unlike" : "like");
  } catch (err) {
    if (wasLiked) {
      entry.likes = (entry.likes || 0) + 1;
      if (!likedIds.value.includes(idStr)) likedIds.value.push(idStr);
    } else {
      entry.likes = Math.max(0, (entry.likes || 0) - 1);
      likedIds.value = likedIds.value.filter((x) => x !== idStr);
    }
    persistLikedIds();
    ElMessage.error("星光闪烁失败，请稍后");
  }
}

function openDetail(entry: any) {
  detailEntry.value = entry;
}

const filteredEntries = computed(() => {
  const q = String(search.value || "")
    .trim()
    .toLowerCase();
  let list = entries.value;
  if (q) {
    list = list.filter(
      (e) =>
        (e.title || "").toLowerCase().includes(q) ||
        (e.slug || "").toLowerCase().includes(q)
    );
  }
  return [...list].sort((a, b) => (b.likes || 0) - (a.likes || 0));
});

// 背景轮播
const pcModules = import.meta.glob("@/assets/images1/*.{jpg,png,jpeg,webp}", {
  eager: true,
});
const mobileModules = import.meta.glob(
  "@/assets/images2/*.{jpg,png,jpeg,webp}",
  { eager: true }
);
const pcSrcs: string[] = Object.values(pcModules).map((m: any) => m.default);
const mobileSrcs: string[] = Object.values(mobileModules).map(
  (m: any) => m.default
);

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const randomFive = ref<string[]>([]);
const currentIndex = ref(0);
let timer: number;

function pickImages() {
  const isMobile = window.innerWidth < 768;
  const all = isMobile ? mobileSrcs : pcSrcs;
  randomFive.value = shuffle(all).slice(0, 5);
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

onMounted(() => {
  initBubbleStyles();
  loadEntries();
  pickImages();
  window.addEventListener("resize", pickImages);
  timer = window.setInterval(() => {
    if (randomFive.value.length > 0) {
      currentIndex.value = (currentIndex.value + 1) % randomFive.value.length;
    }
  }, 5000);
});

onUnmounted(() => {
  clearInterval(timer);
  window.removeEventListener("resize", pickImages);
});
</script>

<style scoped lang="scss">
$deep: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;
$card-bg: rgba($deep, 0.5);
$card-border: rgba($pink, 0.2);
$shadow: rgba(10, 14, 30, 0.6);

.daniya-wiki {
  min-height: 100vh;
  color: $text;
  font-family: "Cinzel", "Noto Serif SC", serif;
  background: linear-gradient(180deg, $deep 0%, #101a30 100%);
  position: relative;
  overflow-x: hidden;

  /* 背景轮播：固定100vh高度，不拉伸 */
  .carousel {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    z-index: 0;
    overflow: hidden;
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
      opacity: 0;
      transition: opacity 1s ease;
      filter: saturate(0.7) brightness(0.5);
      &.active {
        opacity: 0.45;
      }
    }
  }

  /* 装饰层 */
  .daniya-decor {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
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
        radial-gradient(2px 2px at 60% 50%, $gold 0%, transparent 100%),
        radial-gradient(
          1px 1px at 90% 55%,
          rgba(255, 255, 255, 0.4) 0%,
          transparent 100%
        ),
        radial-gradient(2px 2px at 15% 65%, $pink 0%, transparent 100%),
        radial-gradient(1.5px 1.5px at 70% 75%, $blue 0%, transparent 100%);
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
      opacity: 0.25;
      animation: ribbonShift 8s linear infinite;
    }
    .glow-orb {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 300px;
      height: 300px;
      background: radial-gradient(
        circle,
        rgba($blue, 0.06) 0%,
        rgba($pink, 0.03) 50%,
        transparent 70%
      );
      transform: translate(-50%, -50%);
      filter: blur(40px);
      animation: orbPulse 6s ease-in-out infinite;
    }
  }

  /* 头部 */
  .wiki-header {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 16px 24px;
    margin: 80px 20px 24px;
    background: rgba($deep, 0.6);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    border: 1px solid rgba($pink, 0.2);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    flex-wrap: wrap;

    .title {
      h1 {
        margin: 0;
        font-size: 1.6rem;
        font-weight: 800;
        background: linear-gradient(90deg, $pink, $blue);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        .title-icon {
          -webkit-text-fill-color: $gold;
        }
      }
      .subtitle {
        margin: 4px 0 0;
        font-size: 0.85rem;
        color: rgba($text, 0.7);
        font-style: italic;
      }
    }
    .actions {
      display: flex;
      gap: 8px;
      align-items: center;
      .search {
        padding: 8px 14px;
        border-radius: 12px;
        border: 1px solid rgba($pink, 0.3);
        background: rgba($deep, 0.8);
        color: $text;
        font-size: 0.9rem;
        outline: none;
        transition: border-color 0.2s;
        &:focus {
          border-color: $blue;
        }
      }
      .btn-new {
        background: linear-gradient(135deg, $pink, $blue);
        color: $deep;
        border: none;
        border-radius: 30px;
        padding: 10px 22px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba($pink, 0.4);
        }
      }
    }
  }

  /* 词条列表 */
  .wiki-body {
    position: relative;
    z-index: 2;
    padding: 0 20px 40px;
    max-width: 900px;
    margin: 0 auto;
    .empty {
      text-align: center;
      padding: 80px 20px;
      color: rgba($text, 0.6);
      font-style: italic;
      font-size: 1.1rem;
    }
    .entry-list {
      list-style: none;
      padding: 0;
      display: grid;
      gap: 16px;
      .entry-card {
        background: rgba($deep, 0.45);
        backdrop-filter: blur(8px);
        border: 1px solid rgba($pink, 0.15);
        border-radius: 20px;
        padding: 18px 22px;
        transition: all 0.25s ease;
        &:hover {
          transform: translateY(-4px);
          border-color: $pink;
          box-shadow: 0 12px 32px rgba($pink, 0.15);
        }
        .entry-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          flex-wrap: wrap;
          .entry-meta {
            flex: 1;
            min-width: 0;
            cursor: pointer;
            .entry-title-wrap {
              display: flex;
              align-items: center;
              gap: 10px;
              flex-wrap: wrap;
            }
            .entry-title {
              font-size: 1.1rem;
              margin: 0;
              color: $text;
              font-weight: 700;
              word-break: break-word;
            }
            .entry-badge {
              padding: 2px 12px;
              border-radius: 20px;
              background: rgba($pink, 0.15);
              color: $pink;
              font-size: 0.75rem;
              white-space: nowrap;
            }
            .entry-info {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;
              margin-top: 8px;
              .meta-item {
                font-size: 0.8rem;
                color: rgba($text, 0.6);
                background: rgba($deep, 0.6);
                border-radius: 8px;
                padding: 3px 10px;
              }
            }
          }
          .entry-actions {
            display: flex;
            gap: 8px;
            align-items: center;
            flex-shrink: 0;
            .like {
              background: transparent;
              border: none;
              display: flex;
              align-items: center;
              gap: 6px;
              cursor: pointer;
              transition: transform 0.2s;
              &:hover {
                transform: scale(1.1);
              }
              img {
                width: 20px;
                height: 20px;
              }
              .like-count {
                font-size: 0.9rem;
                color: $pink;
                font-weight: 600;
              }
            }
            .edit-delete {
              display: flex;
              gap: 6px;
              .small {
                padding: 6px 12px;
                border-radius: 10px;
                background: rgba($blue, 0.2);
                border: 1px solid rgba($blue, 0.3);
                color: $text;
                font-size: 0.8rem;
                cursor: pointer;
                transition: all 0.2s;
                &:hover {
                  background: rgba($blue, 0.3);
                }
                &.danger {
                  color: $pink;
                  border-color: rgba($pink, 0.3);
                  &:hover {
                    background: rgba($pink, 0.2);
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  /* 弹窗 */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(10, 14, 30, 0.8);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    .modal {
      width: min(720px, 94%);
      max-height: 90vh;
      overflow-y: auto;
      background: rgba($deep, 0.9);
      backdrop-filter: blur(12px);
      border-radius: 24px;
      padding: 24px;
      border: 1px solid rgba($gold, 0.2);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba($gold, 0.2);
        h3 {
          margin: 0;
          color: $pink;
          font-size: 1.3rem;
        }
        .close {
          background: transparent;
          border: none;
          font-size: 1.4rem;
          color: $text;
          cursor: pointer;
        }
      }
      .modal-body {
        padding: 20px 0;
        display: flex;
        flex-direction: column;
        gap: 14px;
        .detail-content {
          white-space: pre-wrap;
        }
        label {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 0.9rem;
          color: rgba($text, 0.8);
          input,
          textarea {
            background: rgba($deep, 0.8);
            border: 1px solid rgba($pink, 0.3);
            border-radius: 12px;
            padding: 10px 14px;
            color: $text;
            font-family: inherit;
            outline: none;
            &:focus {
              border-color: $blue;
            }
          }
          textarea {
            resize: vertical;
            min-height: 120px;
          }
        }
      }
      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        .btn {
          background: linear-gradient(135deg, $pink, $blue);
          color: $deep;
          padding: 10px 22px;
          border-radius: 30px;
          border: none;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          &:hover {
            transform: translateY(-2px);
          }
          &.ghost {
            background: transparent;
            border: 1px solid rgba($gold, 0.3);
            color: $text;
          }
        }
      }
    }
  }

  .fade-zoom-enter-active,
  .fade-zoom-leave-active {
    transition: all 0.3s ease;
  }
  .fade-zoom-enter-from,
  .fade-zoom-leave-to {
    opacity: 0;
    transform: scale(0.96);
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
@keyframes orbPulse {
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

@media (max-width: 720px) {
  .wiki-header {
    flex-direction: column;
    align-items: flex-start;
    .actions {
      width: 100%;
      justify-content: space-between;
    }
  }
  .entry-actions {
    flex-direction: column;
  }
}
</style>
