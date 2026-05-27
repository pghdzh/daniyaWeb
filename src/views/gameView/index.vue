<template>
  <div class="daniya-tetris-page" @click.once="handleFirstInteraction">
    <!-- 动态背景层 -->
    <div class="bg-layer" aria-hidden="true">
      <div class="glow-orb orb-1"></div>
      <div class="glow-orb orb-2"></div>
      <div class="glow-orb orb-3"></div>

      <!-- 泡泡群（修正后） -->
      <div class="bubbles">
        <span
          v-for="i in 20"
          :key="i"
          class="bubble"
          :style="getBubbleStyle(i)"
        ></span>
      </div>

      <!-- 星轨粒子 -->
      <div class="star-trails">
        <span
          v-for="i in 12"
          :key="i"
          class="trail"
          :style="getTrailStyle(i)"
        ></span>
      </div>
      <div class="golden-stream"></div>
      <div class="starfield"></div>
    </div>

    <!-- 达妮娅团子 3D 层 -->
    <div class="chibi-layer" ref="chibiLayer">
      <canvas ref="chibiCanvas" class="chibi-canvas"></canvas>
    </div>

    <!-- 标题栏 -->
    <header class="page-header">
      <span class="icon">✦</span> 泡泡星落 <span class="icon">✦</span>
      <div class="header-buttons">
        <button
          class="icon-btn"
          @click.stop="toggleMute"
          :title="isMuted ? '开启声音' : '静音'"
        >
          {{ isMuted ? "🔇" : "🔊" }}
        </button>
        <button class="icon-btn" @click.stop="openRanking" title="排行榜">
          🏆
        </button>
        <button class="icon-btn" @click.stop="showHelp = true" title="玩法说明">
          ?
        </button>
      </div>
    </header>

    <!-- 游戏卡片 -->
    <div class="game-card">
      <div class="card-body">
        <div class="canvas-section">
          <div class="canvas-wrapper" ref="canvasWrapper">
            <canvas ref="mainCanvas"></canvas>
            <!-- 游戏结束弹窗（整合排行榜提交） -->
            <div v-if="gameOver" class="canvas-overlay game-over-panel">
              <p class="overlay-title">✦ 泡泡破了…… ✦</p>
              <div class="final-score">
                最终得分：<strong>{{ score }}</strong>
              </div>
              <div class="submit-area">
                <input
                  v-model="nickname"
                  placeholder="留下你的名字"
                  maxlength="10"
                  class="nickname-input"
                />
                <button
                  class="submit-btn"
                  @click.stop="submitScore"
                  :disabled="!nickname.trim() || scoreSubmitted"
                >
                  {{ scoreSubmitted ? "已提交" : "提交分数" }}
                </button>
              </div>
              <div class="game-over-actions">
                <button class="act-btn restart-btn" @click.stop="startGame">
                  ✦ 再来一局
                </button>
                <button class="act-btn ghost-btn" @click.stop="openRanking">
                  查看排行
                </button>
              </div>
            </div>
            <!-- 暂停遮罩 -->
            <div v-else-if="paused" class="canvas-overlay pause">
              <p class="overlay-title">暂停中</p>
            </div>
          </div>
        </div>

        <div class="info-panel">
          <div class="next-box">
            <div class="next-label">✦ 下一块</div>
            <div class="next-canvas-wrap">
              <canvas ref="nextCanvas"></canvas>
            </div>
          </div>

          <div class="stats-box">
            <div class="stat-row">
              <span class="stat-label">分数</span>
              <span class="stat-value">{{ score }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">等级</span>
              <span class="stat-value">{{ level }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">行数</span>
              <span class="stat-value">{{ lines }}</span>
            </div>
            <div class="stat-row combo-row" v-if="combo > 1">
              <span class="stat-label">连击</span>
              <span class="stat-value combo-value">×{{ combo }}</span>
            </div>
          </div>

          <div class="action-btns">
            <button
              class="act-btn"
              @click="rotate"
              :disabled="gameOver || paused"
            >
              ↑ 旋转
            </button>
            <button
              class="act-btn drop-btn"
              @click="hardDrop"
              :disabled="gameOver || paused"
            >
              空格 直落
            </button>
            <button class="act-btn" @click="togglePause" :disabled="gameOver">
              {{ paused ? "▶" : "❚❚" }}
            </button>
            <button class="act-btn restart-btn" @click="startGame">
              ✦ 重来
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 移动端触控按钮 -->
    <div class="mobile-controls">
      <div class="mob-row">
        <button class="mob-btn" @touchstart.prevent="moveLeft">←</button>
        <button class="mob-btn" @touchstart.prevent="moveRight">→</button>
        <button class="mob-btn" @touchstart.prevent="moveDown">↓</button>
      </div>
      <div class="mob-row">
        <button class="mob-btn" @touchstart.prevent="rotate">↻</button>
        <button class="mob-btn drop-mob" @touchstart.prevent="hardDrop">
          ▼ 直落
        </button>
        <button class="mob-btn" @click="togglePause" :disabled="gameOver">
          {{ paused ? "▶" : "❚❚" }}
        </button>
      </div>
    </div>

    <!-- 行为提示气泡 -->
    <Transition name="steal-pop">
      <div v-if="actionNotice" class="steal-toast" :style="toastStyle">
        {{ actionNotice }}
      </div>
    </Transition>

    <!-- 帮助弹窗 -->
    <Transition name="modal">
      <div v-if="showHelp" class="help-overlay" @click.self="showHelp = false">
        <div class="help-card">
          <h3>✦ 玩法说明 ✦</h3>
          <ul>
            <li>移动和旋转方块，填满整行即可消除得分。</li>
            <li>连续消除可获得连击加分，每10行提升等级加速。</li>
            <li><kbd>← →</kbd> 移动 | <kbd>↑</kbd> 旋转 | <kbd>↓</kbd> 加速</li>
            <li><kbd>空格</kbd> 直落到底 | <kbd>P</kbd> 暂停</li>
            <li>达妮娅团子会随机偷走方块、帮你填补空缺，或只是过来看看你～</li>
          </ul>
          <button @click="showHelp = false">知道啦 ✦</button>
        </div>
      </div>
    </Transition>

    <!-- 排行榜弹窗 -->
    <Transition name="modal">
      <div
        v-if="showRanking"
        class="ranking-overlay"
        @click.self="showRanking = false"
      >
        <div class="ranking-card">
          <h3>✦ 泡泡星落排行榜 ✦</h3>
          <div class="ranking-list">
            <div v-if="rankingList.length === 0" class="ranking-empty">
              暂无记录，快来上榜吧！
            </div>
            <div
              v-for="(item, idx) in rankingList"
              :key="idx"
              class="ranking-item"
            >
              <span class="rank">{{ idx + 1 }}</span>
              <span class="name">{{ item.nickname }}</span>
              <span class="score">{{ item.count }} 分</span>
            </div>
          </div>
          <button class="close-btn" @click="showRanking = false">关闭</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import * as THREE from "three";
import * as Tone from "tone";
import { getRankingList, addRankingItem } from "@/api/modules/ranking";
import { ElMessage } from "element-plus";

// ==================== 音效管理器 ====================
const isMuted = ref(true);
let audioInitialized = false;
const actionAudios = [];

function handleFirstInteraction() {
  if (!audioInitialized && !isMuted.value) initAudio();
}

function toggleMute() {
  isMuted.value = !isMuted.value;
  if (!isMuted.value && !audioInitialized) initAudio();
}

function initAudio() {
  if (audioInitialized) return;
  audioInitialized = true;
  Tone.start();
  for (let i = 1; i <= 6; i++) {
    const audio = new Audio(`/sounds/action (${i}).mp3`);
    audio.preload = "auto";
    actionAudios.push(audio);
  }
}

function playMoveSound() {
  if (isMuted.value || !audioInitialized) return;
  const synth = new Tone.Synth({
    oscillator: { type: "square" },
    envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.05 },
  }).toDestination();
  synth.triggerAttackRelease("C6", "16n");
}

function playRotateSound() {
  if (isMuted.value || !audioInitialized) return;
  const now = Tone.now();
  const synth = new Tone.Synth({
    oscillator: { type: "square" },
    envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.05 },
  }).toDestination();
  synth.triggerAttackRelease("E6", "32n", now);
  synth.triggerAttackRelease("G6", "32n", now + 0.05);
}

function playDropSound() {
  if (isMuted.value || !audioInitialized) return;
  const synth = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.1 },
  }).toDestination();
  synth.triggerAttackRelease("C4", "8n");
}

function playClearSound() {
  if (isMuted.value || !audioInitialized) return;
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.2 },
  }).toDestination();
  const now = Tone.now();
  synth.triggerAttackRelease(["C5", "E5", "G5", "C6"], "8n", now);
}

function playLevelUpSound() {
  if (isMuted.value || !audioInitialized) return;
  const synth = new Tone.FMSynth({
    harmonicity: 3,
    modulationIndex: 10,
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.2 },
  }).toDestination();
  synth.triggerAttackRelease("C7", "8n");
}

function playGameOverSound() {
  if (isMuted.value || !audioInitialized) return;
  const synth = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.01, decay: 0.5, sustain: 0, release: 0.1 },
  }).toDestination();
  synth.triggerAttackRelease("8n");
}

function playRandomActionSound() {
  if (isMuted.value || !audioInitialized || actionAudios.length === 0) return;
  const idx = Math.floor(Math.random() * actionAudios.length);
  const audio = actionAudios[idx];
  audio.currentTime = 0;
  audio.volume = 0.6;
  audio.play().catch(() => {});
}

// ==================== 排行榜 ====================
const showRanking = ref(false);
const rankingList = ref([]);
const nickname = ref("");
const scoreSubmitted = ref(false);
const currentCharacter = "daniyaGame";

async function loadRanking() {
  try {
    const res = await getRankingList({
      page: 1,
      pageSize: 999,
      character_key: currentCharacter,
    });
    rankingList.value = res.data || [];
  } catch (err) {
    console.error("加载排行榜失败", err);
  }
}

async function submitScore() {
  if (!nickname.value.trim() || scoreSubmitted.value) return;
  try {
    await addRankingItem({
      character_key: currentCharacter,
      nickname: nickname.value.trim(),
      count: score.value,
    });
    scoreSubmitted.value = true;
    ElMessage.success("分数已提交！");
    await loadRanking();
  } catch (err) {
    console.error("提交分数失败", err);
    ElMessage.error("提交失败，请稍后再试");
  }
}

function openRanking() {
  loadRanking();
  showRanking.value = true;
}

// ==================== 达妮娅主题色 ====================
const COLORS = {
  I: "#5b8def",
  O: "#d4a843",
  T: "#f4a5b8",
  S: "#9dc6ff",
  Z: "#ff8cba",
  J: "#7fc9ff",
  L: "#f0edf5",
  GIFT: "#e8cd7a",
};

const SHAPES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

const COLS = 10,
  ROWS = 20;

// ==================== 游戏状态 ====================
const score = ref(0);
const level = ref(1);
const lines = ref(0);
const gameOver = ref(false);
const paused = ref(false);
const combo = ref(0);
const showHelp = ref(false);
const actionNotice = ref("");
const toastStyle = ref({});

const mainCanvas = ref(null);
const nextCanvas = ref(null);
const canvasWrapper = ref(null);
const chibiLayer = ref(null);
const chibiCanvas = ref(null);

let board = [],
  currentPiece = null,
  nextPiece = null;
let dropInterval = 700;
let lastDropTime = 0,
  animFrameId = null;
let ctx = null,
  nextCtx = null,
  flashTimer = null;

// ==================== 游戏逻辑 ====================
function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function randomPiece() {
  const keys = Object.keys(SHAPES);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const shape = SHAPES[key].map((r) => [...r]);
  const x = Math.floor((COLS - shape[0].length) / 2);
  const y = -shape.length;
  return { key, shape, x, y };
}

function collide(piece) {
  const { shape, x, y } = piece;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[0].length; c++) {
      if (!shape[r][c]) continue;
      const nx = x + c,
        ny = y + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function getGhostY(piece) {
  let gy = piece.y;
  while (gy >= -piece.shape.length) {
    if (collide({ ...piece, y: gy - 1 })) break;
    gy--;
  }
  return gy;
}

function lockPiece() {
  const { key, shape, x, y } = currentPiece;
  const color = COLORS[key];
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[0].length; c++) {
      if (!shape[r][c]) continue;
      const ny = y + r,
        nx = x + c;
      if (ny < 0) {
        gameOver.value = true;
        return;
      }
      if (ny >= ROWS || nx < 0 || nx >= COLS) {
        gameOver.value = true;
        return;
      }
      board[ny][nx] = color;
    }
  }
  triggerChibiAction();

  let cleared = 0;
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row].every((cell) => cell !== 0)) {
      board.splice(row, 1);
      board.unshift(new Array(COLS).fill(0));
      cleared++;
      row++;
    }
  }
  if (cleared > 0) {
    lines.value += cleared;
    combo.value++;
    // 新得分：每行10分 * 等级 * 连击加成
    let baseScore = cleared * 10 * level.value;
    if (combo.value > 1)
      baseScore = Math.floor(baseScore * (1 + combo.value * 0.2));
    score.value += baseScore;
    playClearSound();
    triggerFlash();
    const newLevel = Math.floor(lines.value / 10) + 1;
    if (newLevel > level.value) {
      level.value = newLevel;
      dropInterval = Math.max(100, 700 - (newLevel - 1) * 60);
      playLevelUpSound();
    }
  } else {
    combo.value = 0;
  }

  currentPiece = {
    ...nextPiece,
    x: Math.floor((COLS - nextPiece.shape[0].length) / 2),
    y: -nextPiece.shape.length,
  };
  nextPiece = randomPiece();
  if (collide(currentPiece)) {
    gameOver.value = true;
    scoreSubmitted.value = false;
    playGameOverSound();
  }
}

function move(dx, dy) {
  if (gameOver.value || paused.value || !currentPiece) return false;
  const moved = {
    ...currentPiece,
    x: currentPiece.x + dx,
    y: currentPiece.y + dy,
  };
  if (!collide(moved)) {
    currentPiece = moved;
    if (dx !== 0 && dy === 0) playMoveSound();
    return true;
  }
  return false;
}

function rotate() {
  if (gameOver.value || paused.value || !currentPiece) return;
  const shape = currentPiece.shape;
  const rotated = shape[0].map((_, idx) =>
    shape.map((row) => row[idx]).reverse()
  );
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    const test = { ...currentPiece, shape: rotated, x: currentPiece.x + kick };
    if (!collide(test)) {
      currentPiece = test;
      playRotateSound();
      return;
    }
  }
}

function hardDrop() {
  while (move(0, 1)) {}
  lockPiece();
  playDropSound();
}
function moveLeft() {
  move(-1, 0);
}
function moveRight() {
  move(1, 0);
}
function moveDown() {
  move(0, 1);
}
function togglePause() {
  if (!gameOver.value) paused.value = !paused.value;
}

function triggerFlash() {
  const wrapper = canvasWrapper.value;
  if (!wrapper) return;
  wrapper.classList.add("flash");
  if (flashTimer) clearTimeout(flashTimer);
  flashTimer = setTimeout(() => wrapper.classList.remove("flash"), 300);
}

function startGame() {
  board = createBoard();
  score.value = 0;
  level.value = 1;
  lines.value = 0;
  combo.value = 0;
  gameOver.value = false;
  paused.value = false;
  scoreSubmitted.value = false;
  dropInterval = 700;
  currentPiece = randomPiece();
  nextPiece = randomPiece();
  lastDropTime = performance.now();
  nickname.value = "";
  resizeCanvas();
  drawAll();
  // 重置团子状态
  if (chibiState) {
    if (expressTimer) clearTimeout(expressTimer);
    chibiState = "idle";
    chibiTimer = 0;
    actionTarget = null;
    nextActionAvailable = performance.now() / 1000 + 3;
    applyExpression("idle");
    scheduleIdleExpress();
  }
}

// ==================== 绘制函数 ====================
function drawBlock(ctx, x, y, color, size, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(x * size + 3, y * size + 2, size - 6, 3);
  ctx.globalAlpha = 1;
}

function drawBoard() {
  const canvas = mainCanvas.value;
  if (!canvas || !ctx) return;
  const w = canvas.width,
    h = canvas.height,
    bs = w / COLS;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(244,165,184,0.09)";
  ctx.lineWidth = 0.5;
  for (let i = 1; i < COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * bs, 0);
    ctx.lineTo(i * bs, h);
    ctx.stroke();
  }
  for (let j = 1; j < ROWS; j++) {
    ctx.beginPath();
    ctx.moveTo(0, j * bs);
    ctx.lineTo(w, j * bs);
    ctx.stroke();
  }
  for (let row = 0; row < ROWS; row++)
    for (let col = 0; col < COLS; col++)
      if (board[row][col]) drawBlock(ctx, col, row, board[row][col], bs);
  if (currentPiece && !gameOver.value) {
    const ghostY = getGhostY(currentPiece);
    if (ghostY !== currentPiece.y) {
      for (let r = 0; r < currentPiece.shape.length; r++)
        for (let c = 0; c < currentPiece.shape[0].length; c++)
          if (currentPiece.shape[r][c] && ghostY + r >= 0)
            drawBlock(
              ctx,
              currentPiece.x + c,
              ghostY + r,
              COLORS[currentPiece.key],
              bs,
              0.2
            );
    }
    for (let r = 0; r < currentPiece.shape.length; r++)
      for (let c = 0; c < currentPiece.shape[0].length; c++)
        if (currentPiece.shape[r][c] && currentPiece.y + r >= 0)
          drawBlock(
            ctx,
            currentPiece.x + c,
            currentPiece.y + r,
            COLORS[currentPiece.key],
            bs
          );
  }
}

function drawNext() {
  if (!nextCanvas.value || !nextCtx || !nextPiece) return;
  const canvas = nextCanvas.value,
    w = canvas.width,
    h = canvas.height,
    size = Math.floor(w / 6);
  nextCtx.clearRect(0, 0, w, h);
  const { key, shape } = nextPiece,
    color = COLORS[key];
  const ox = (w - shape[0].length * size) / 2,
    oy = (h - shape.length * size) / 2;
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[0].length; c++)
      if (shape[r][c]) {
        nextCtx.fillStyle = color;
        nextCtx.fillRect(
          ox + c * size + 1,
          oy + r * size + 1,
          size - 2,
          size - 2
        );
        nextCtx.fillStyle = "rgba(255,255,255,0.3)";
        nextCtx.fillRect(ox + c * size + 2, oy + r * size + 2, size - 4, 2);
      }
}

function drawAll() {
  drawBoard();
  drawNext();
}

function resizeCanvas() {
  const wrapper = canvasWrapper.value,
    canvas = mainCanvas.value,
    nextCvs = nextCanvas.value;
  if (!wrapper || !canvas) return;
  const w = wrapper.clientWidth;
  canvas.width = w;
  canvas.height = w * 2;
  if (nextCvs) {
    const nw = Math.min(120, w * 0.4);
    nextCvs.width = nw;
    nextCvs.height = nw;
  }
  drawAll();
}

function gameLoop(timestamp) {
  animFrameId = requestAnimationFrame(gameLoop);
  if (!gameOver.value && !paused.value) {
    if (timestamp - lastDropTime > dropInterval) {
      if (!move(0, 1)) lockPiece();
      lastDropTime = timestamp;
    }
  }
  drawAll();
}

function handleKeyDown(e) {
  if (gameOver.value) return;
  switch (e.key) {
    case "ArrowLeft":
      moveLeft();
      e.preventDefault();
      break;
    case "ArrowRight":
      moveRight();
      e.preventDefault();
      break;
    case "ArrowDown":
      move(0, 1);
      e.preventDefault();
      break;
    case "ArrowUp":
      rotate();
      e.preventDefault();
      break;
    case " ":
      hardDrop();
      e.preventDefault();
      break;
    case "p":
    case "P":
      togglePause();
      break;
  }
}

// 泡泡随机样式（返回 CSS 变量 --duration 和 --delay）
const getBubbleStyle = (i) => {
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
    { top: "20%", left: "35%" },
    { top: "40%", left: "65%" },
    { top: "60%", left: "35%" },
    { top: "80%", left: "15%" },
    { top: "30%", left: "90%" },
    { top: "70%", left: "55%" },
    { top: "95%", left: "60%" },
    { top: "55%", left: "80%" },
  ];
  const delays = [
    "0s",
    "1.2s",
    "2.4s",
    "3.6s",
    "4.8s",
    "6s",
    "1s",
    "2s",
    "3s",
    "4s",
    "5s",
    "7s",
    "0.6s",
    "1.8s",
    "3.2s",
    "4.4s",
    "5.6s",
    "6.8s",
    "2.2s",
    "3.4s",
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
    "7s",
    "9s",
    "8s",
    "6s",
    "10s",
    "7.5s",
    "8.5s",
    "9s",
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
    "13px",
    "11px",
    "15px",
    "10px",
    "17px",
    "14px",
    "12px",
    "16px",
  ];
  const idx = (i - 1) % positions.length;
  return {
    top: positions[idx].top,
    left: positions[idx].left,
    "--duration": durations[idx],
    "--delay": delays[idx],
    width: sizes[idx],
    height: sizes[idx],
  };
};

// 星轨随机样式
const getTrailStyle = (i) => {
  const startX = Math.random() * 100;
  const startY = Math.random() * 100;
  const duration = 6 + Math.random() * 8;
  const delay = Math.random() * 5;
  return {
    left: `${startX}%`,
    top: `${startY}%`,
    "--duration": `${duration}s`,
    "--delay": `${delay}s`,
  };
};

// ==================== 达妮娅团子 Three.js ====================
let chibiScene, chibiCamera, chibiRenderer, modelMesh, clock;
let chibiAnimFrameId = 0,
  headMesh = null;
let chibiState = "idle",
  actionTarget = null,
  chibiTimer = 0;
const ACTION_COOLDOWN_MIN = 15,
  ACTION_COOLDOWN_MAX = 30;
let nextActionAvailable = 0;

const EXPRESSIONS = {
  idle: ["笑い", "なごみ", "照れ", "笑い目", "垂れ目"],
  observing: ["じと目", "ｷﾘｯ", "垂れ目", "なぬ！"],
  approaching: ["じと目", "ｷﾘｯ", "怒目", "にやり"],
  stealing: ["ウィンク", "にやり", "てへぺろ", "ω"],
  playing: ["笑い", "O(∩_∩)O", "喜(=゜ω゜)ノ", "はぁと", "星目"],
  helping: ["照れ", "なごみ", "笑い2", "d(^*)"],
  retreating: ["笑い2", "てへぺろ", "星目", "照れ２"],
};

let expressTimer = null;
function scheduleIdleExpress() {
  if (expressTimer) clearTimeout(expressTimer);
  if (chibiState !== "idle") return;
  expressTimer = setTimeout(() => {
    if (chibiState === "idle") applyExpression("idle");
    scheduleIdleExpress();
  }, 4000 + Math.random() * 5000);
}

function applyExpression(state) {
  if (!headMesh) return;
  for (const key in headMesh.morphTargetDictionary)
    setExpression(headMesh, key, 0);
  const pool = EXPRESSIONS[state] || EXPRESSIONS["idle"];
  const expr = pool[Math.floor(Math.random() * pool.length)];
  if (headMesh.morphTargetDictionary[expr] !== undefined)
    setExpression(headMesh, expr, 0.8);
}

function setExpression(mesh, name, weight) {
  if (!mesh || !mesh.morphTargetDictionary) return;
  const index = mesh.morphTargetDictionary[name];
  if (index !== undefined) mesh.morphTargetInfluences[index] = weight;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function findSuitableGap() {
  let maxRow = -1;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (board[r][c]) maxRow = Math.max(maxRow, r);
  if (maxRow === -1) return null;
  const candidates = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] || r > maxRow) continue;
      if (r === ROWS - 1 || board[r + 1][c])
        candidates.push({ row: r, col: c });
    }
  return candidates.length
    ? candidates[Math.floor(Math.random() * candidates.length)]
    : null;
}

function countFilledBlocks() {
  let count = 0;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) if (board[r][c]) count++;
  return count;
}
function pickRandomFilledBlock() {
  const filled = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (board[r][c]) filled.push({ row: r, col: c });
  return filled.length
    ? filled[Math.floor(Math.random() * filled.length)]
    : null;
}

let toastTimer = null;
function showToast(msg) {
  actionNotice.value = msg;
  const wrapper = canvasWrapper.value;
  if (wrapper) {
    const rect = wrapper.getBoundingClientRect();
    toastStyle.value = {
      top: rect.top + rect.height * 0.7 + "px",
      left: rect.left + rect.width / 2 + "px",
    };
  }
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    actionNotice.value = "";
  }, 2000);
}

function triggerChibiAction() {
  const now = performance.now() / 1000;
  if (now < nextActionAvailable || gameOver.value || chibiState !== "idle")
    return;
  const roll = Math.random();
  if (roll < 0.35 && countFilledBlocks() > 0) {
    chibiState = "approaching";
    chibiTimer = 0;
    applyExpression("approaching");
  } else if (roll < 0.65) {
    const gap = findSuitableGap();
    if (gap) {
      actionTarget = gap;
      chibiState = "helping";
      chibiTimer = 0;
      applyExpression("helping");
    } else {
      chibiState = "observing";
      chibiTimer = 0;
      applyExpression("observing");
    }
  } else if (roll < 0.8) {
    chibiState = "observing";
    chibiTimer = 0;
    applyExpression("observing");
  }
}

async function initChibiScene() {
  const canvas = chibiCanvas.value;
  if (!canvas) return;
  const container = canvas.parentElement;
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  chibiScene = new THREE.Scene();
  chibiCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  chibiCamera.position.set(0, 0, 4.5);
  chibiCamera.lookAt(0, 0, 0);

  chibiRenderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  chibiRenderer.setSize(width, height);
  chibiRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  chibiRenderer.setClearColor(0x000000, 0);

  chibiScene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dl = new THREE.DirectionalLight(0xffffff, 1.2);
  dl.position.set(2, 3, 4);
  chibiScene.add(dl);
  const bl = new THREE.DirectionalLight(0xf4a5b8, 0.4);
  bl.position.set(-1, 0.5, -2);
  chibiScene.add(bl);

  try {
    const { MMDLoader } = await import(
      "three/examples/jsm/loaders/MMDLoader.js"
    );
    const loader = new MMDLoader();
    const mesh = await new Promise((resolve, reject) => {
      loader.load(
        "/daniya/model.pmx",
        (m) => resolve(m),
        () => {},
        (err) => reject(err)
      );
    });
    modelMesh = mesh;
    chibiScene.add(mesh);
    mesh.scale.set(0.05, 0.05, 0.05);
    mesh.position.set(0, -0.2, 0);
    mesh.traverse((child) => {
      if (child.isSkinnedMesh && child.morphTargetDictionary) headMesh = child;
    });
  } catch (err) {
    console.error("团子模型加载失败:", err);
  }

  clock = new THREE.Clock();
  nextActionAvailable = performance.now() / 1000 + 5;
  applyExpression("idle");
  scheduleIdleExpress();
  chibiAnimFrameId = requestAnimationFrame(chibiAnimate);
}

function chibiAnimate() {
  chibiAnimFrameId = requestAnimationFrame(chibiAnimate);
  if (!modelMesh || !clock) return;
  const dt = Math.min(clock.getDelta(), 0.1);
  const time = performance.now() / 1000;

  modelMesh.position.y = -0.2 + Math.sin(time * 1.5) * 0.08;
  modelMesh.rotation.y = Math.sin(time * 0.5) * 0.15;
  if (chibiState !== "playing" && chibiState !== "stealing") {
    modelMesh.rotation.z = Math.sin(time * 0.7) * 0.06;
    modelMesh.rotation.x = 0;
  }

  switch (chibiState) {
    case "idle":
      modelMesh.position.x += Math.sin(time * 0.5) * 0.005;
      modelMesh.scale.set(0.05, 0.05, 0.05);
      break;
    case "observing":
      chibiTimer += dt;
      modelMesh.position.x += (0 - modelMesh.position.x) * 0.04;
      modelMesh.position.y += (0.3 - modelMesh.position.y) * 0.04;
      modelMesh.rotation.z = 0;
      if (chibiTimer > 2.5) {
        chibiState = "retreating";
        chibiTimer = 0;
        applyExpression("retreating");
        actionTarget = null;
        nextActionAvailable =
          time + randRange(ACTION_COOLDOWN_MIN, ACTION_COOLDOWN_MAX);
      }
      break;
    case "approaching":
      chibiTimer += dt;
      modelMesh.position.x += (0 - modelMesh.position.x) * 0.05;
      modelMesh.position.y += (0.5 - modelMesh.position.y) * 0.05;
      if (chibiTimer > 1.2) {
        actionTarget = pickRandomFilledBlock();
        if (actionTarget) {
          chibiState = "stealing";
          chibiTimer = 0;
          applyExpression("stealing");
        } else {
          chibiState = "retreating";
          chibiTimer = 0;
          applyExpression("retreating");
          actionTarget = null;
          nextActionAvailable =
            time + randRange(ACTION_COOLDOWN_MIN, ACTION_COOLDOWN_MAX);
        }
      }
      break;
    case "stealing":
      chibiTimer += dt;
      modelMesh.rotation.z = Math.sin(time * 8) * 0.15;
      if (chibiTimer > 0.8) {
        if (actionTarget && board[actionTarget.row]?.[actionTarget.col]) {
          board[actionTarget.row][actionTarget.col] = 0;
          showToast("✦ 达妮娅偷走了一个泡泡 ✦");
          playRandomActionSound();
        }
        chibiState = "playing";
        chibiTimer = 0;
        applyExpression("playing");
        modelMesh.scale.set(0.045, 0.045, 0.045);
      }
      break;
    case "playing":
      chibiTimer += dt;
      modelMesh.position.x += Math.sin(time * 6) * 0.03;
      modelMesh.rotation.z = Math.sin(time * 8) * 0.2;
      if (chibiTimer > 3.0) {
        chibiState = "retreating";
        chibiTimer = 0;
        applyExpression("retreating");
        modelMesh.scale.set(0.05, 0.05, 0.05);
        actionTarget = null;
        nextActionAvailable =
          time + randRange(ACTION_COOLDOWN_MIN, ACTION_COOLDOWN_MAX);
      }
      break;
    case "helping":
      chibiTimer += dt;
      modelMesh.position.x += (0 - modelMesh.position.x) * 0.05;
      modelMesh.position.y += (0.5 - modelMesh.position.y) * 0.05;
      if (chibiTimer > 1.2) {
        if (actionTarget) {
          board[actionTarget.row][actionTarget.col] = COLORS.GIFT;
          showToast("✦ 达妮娅悄悄放下了一个泡泡 ✦");
          playRandomActionSound();
        }
        chibiState = "playing";
        chibiTimer = 0;
        applyExpression("playing");
        modelMesh.scale.set(0.045, 0.045, 0.045);
      }
      break;
    case "retreating":
      chibiTimer += dt;
      modelMesh.position.x += (1.5 - modelMesh.position.x) * 0.03;
      modelMesh.position.y += (-1.0 - modelMesh.position.y) * 0.03;
      if (chibiTimer > 2.0) {
        chibiState = "idle";
        chibiTimer = 0;
        applyExpression("idle");
        scheduleIdleExpress();
      }
      break;
  }
  chibiRenderer.render(chibiScene, chibiCamera);
}

function onChibiResize() {
  if (!chibiRenderer || !chibiCamera || !chibiLayer.value) return;
  const w = chibiLayer.value.clientWidth,
    h = chibiLayer.value.clientHeight;
  chibiRenderer.setSize(w, h);
  chibiCamera.aspect = w / h;
  chibiCamera.updateProjectionMatrix();
}

onMounted(async () => {
  await nextTick();
  ctx = mainCanvas.value?.getContext("2d");
  nextCtx = nextCanvas.value?.getContext("2d");
  startGame();
  lastDropTime = performance.now();
  animFrameId = requestAnimationFrame(gameLoop);
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("keydown", handleKeyDown);
  await initChibiScene();
  window.addEventListener("resize", onChibiResize);
});

onUnmounted(() => {
  cancelAnimationFrame(animFrameId);
  if (flashTimer) clearTimeout(flashTimer);
  if (toastTimer) clearTimeout(toastTimer);
  if (expressTimer) clearTimeout(expressTimer);
  window.removeEventListener("resize", resizeCanvas);
  window.removeEventListener("keydown", handleKeyDown);
  window.removeEventListener("resize", onChibiResize);
  if (chibiAnimFrameId) cancelAnimationFrame(chibiAnimFrameId);
  if (chibiRenderer) chibiRenderer.dispose();
});
</script>

<style scoped lang="scss">
$deep: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;
$card-bg: rgba(21, 32, 54, 0.7);

.daniya-tetris-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: "Cinzel", "Noto Serif SC", serif;
  color: $text;
  position: relative;
  user-select: none;
  background: $deep;
}

.bg-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  .glow-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.2;
    &.orb-1 {
      width: 500px;
      height: 500px;
      top: -15%;
      left: -10%;
      background: radial-gradient(circle, $pink 0%, transparent 70%);
      animation: orbDrift1 14s ease-in-out infinite;
    }
    &.orb-2 {
      width: 400px;
      height: 400px;
      bottom: -10%;
      right: -8%;
      background: radial-gradient(circle, $blue 0%, transparent 70%);
      animation: orbDrift2 18s ease-in-out infinite;
    }
    &.orb-3 {
      width: 300px;
      height: 300px;
      top: 50%;
      left: 50%;
      background: radial-gradient(circle, $gold 0%, transparent 70%);
      animation: orbDrift3 12s ease-in-out infinite;
      opacity: 0.15;
    }
  }

  // 泡泡（关键修改：使用 CSS 变量 --duration / --delay）
  .bubbles .bubble {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba($pink, 0.35),
      rgba($blue, 0.1) 50%,
      transparent 80%
    );
    border: 1px solid rgba($pink, 0.18);
    filter: blur(0.5px);
    animation: bubbleFloat var(--duration, 8s) ease-in-out infinite;
    animation-delay: var(--delay, 0s);
    box-shadow: 0 0 12px rgba($blue, 0.15);
    &:nth-child(even) {
      background: radial-gradient(
        circle at 30% 30%,
        rgba($blue, 0.35),
        rgba($pink, 0.1) 50%,
        transparent 80%
      );
      border-color: rgba($blue, 0.2);
    }
    &:nth-child(3n) {
      background: radial-gradient(
        circle at 30% 30%,
        rgba($gold, 0.3),
        rgba($pink, 0.1) 50%,
        transparent 80%
      );
      border-color: rgba($gold, 0.15);
      box-shadow: 0 0 14px rgba($gold, 0.2);
    }
  }

  // 星轨粒子
  .star-trails .trail {
    position: absolute;
    width: 2px;
    height: 2px;
    background: white;
    border-radius: 50%;
    box-shadow: 0 0 6px 1px rgba($pink, 0.8);
    animation: trailFloat linear infinite;
    animation-duration: var(--duration, 8s);
    animation-delay: var(--delay, 0s);
    opacity: 0;
    &:nth-child(even) {
      box-shadow: 0 0 6px 1px rgba($blue, 0.8);
    }
    &:nth-child(3n) {
      box-shadow: 0 0 8px 2px rgba($gold, 0.7);
    }
  }

  .golden-stream {
    position: absolute;
    bottom: 10%;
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
    filter: blur(2px);
    opacity: 0.18;
    animation: streamSlide 8s linear infinite;
  }
  .starfield {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(
        1px 1px at 12% 18%,
        rgba(255, 255, 255, 0.5) 0%,
        transparent 100%
      ),
      radial-gradient(1.5px 1.5px at 82% 22%, $pink 0%, transparent 100%),
      radial-gradient(1px 1px at 35% 40%, $blue 0%, transparent 100%),
      radial-gradient(2px 2px at 65% 55%, $gold 0%, transparent 100%);
    opacity: 0.4;
  }
}

@keyframes orbDrift1 {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(40px, -30px) scale(1.15);
  }
  66% {
    transform: translate(-20px, 20px) scale(0.9);
  }
}
@keyframes orbDrift2 {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(-50px, -20px) scale(1.2);
  }
}
@keyframes orbDrift3 {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-45%, -55%) scale(1.25);
  }
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-35px) scale(1.05);
  }
}
@keyframes trailFloat {
  0% {
    transform: translateX(0) translateY(0);
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  90% {
    opacity: 0;
  }
  100% {
    transform: translateX(80px) translateY(-100px);
    opacity: 0;
  }
}
@keyframes streamSlide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.chibi-layer {
  position: fixed;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  .chibi-canvas {
    width: 100%;
    height: 100%;
  }
}

/* 标题栏 */
.page-header {
  position: relative;
  z-index: 3;
  padding: 16px 20px 8px;
  flex-shrink: 0;
  font-size: 1.7rem;
  font-weight: 800;
  text-align: center;
  background: linear-gradient(90deg, $pink, $blue);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  .icon {
    -webkit-text-fill-color: $gold;
  }
}

.header-buttons {
  position: absolute;
  top: 150%;
  transform: translateY(-50%);
  display: flex;
  gap: 10px;
  align-items: center;
  -webkit-text-fill-color: initial;
}

.icon-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba($pink, 0.18);
  border: 1px solid rgba($pink, 0.35);
  color: $text;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: rgba($pink, 0.35);
    border-color: $pink;
  }
}

/* 游戏卡片 */
.game-card {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 580px;
  padding: 0 12px;
  margin: 0 auto;
}
.card-body {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  background: $card-bg;
  backdrop-filter: blur(16px);
  border: 1px solid rgba($pink, 0.2);
  border-radius: 24px;
  padding: 20px;
  width: 100%;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba($pink, 0.08);
}
.canvas-section {
  flex-shrink: 0;
}
.canvas-wrapper {
  position: relative;
  width: 280px;
  max-width: 45vw;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba($pink, 0.25);
  box-shadow: 0 0 25px rgba($pink, 0.06) inset, 0 8px 24px rgba(0, 0, 0, 0.3);
  transition: box-shadow 0.3s, border-color 0.3s;
  &.flash {
    border-color: $gold !important;
    box-shadow: 0 0 40px rgba($gold, 0.5), 0 0 80px rgba($pink, 0.3) !important;
  }
  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 1/2;
    background: rgba($deep, 0.5);
  }
  .canvas-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba($deep, 0.82);
    backdrop-filter: blur(8px);
    padding: 16px;
    .overlay-title {
      font-size: 1.3rem;
      color: $pink;
      margin: 0 0 10px;
      font-weight: 700;
    }
    &.pause .overlay-title {
      color: $gold;
    }
  }
}

/* 游戏结束面板 */
.game-over-panel {
  gap: 12px;
  .final-score {
    font-size: 1.1rem;
    color: $text;
    strong {
      color: $gold;
      font-size: 1.4rem;
    }
  }
  .submit-area {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 80%;
    max-width: 240px;
  }
  .nickname-input {
    flex: 1;
    padding: 8px 12px;
    border-radius: 20px;
    border: 1px solid rgba($pink, 0.4);
    background: rgba(0, 0, 0, 0.3);
    color: $text;
    outline: none;
    font-family: inherit;
    &:focus {
      border-color: $blue;
    }
  }
  .submit-btn {
    padding: 8px 16px;
    border-radius: 20px;
    background: linear-gradient(135deg, $pink, $blue);
    border: none;
    color: $deep;
    font-weight: bold;

    white-space: nowrap;

    &:disabled {
      opacity: 0.5;
      animation: cursorAnimation_disabled 1s infinite step-start;
    }
  }
  .game-over-actions {
    display: flex;
    gap: 8px;
    margin-top: 4px;
  }
  .restart-btn {
    background: linear-gradient(135deg, $pink, $blue);
    color: $deep;
    border: none;
  }
  .ghost-btn {
    background: transparent;
    border: 1px solid rgba($gold, 0.4);
    color: $gold;
  }
}

/* 信息面板 */
.info-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 120px;
}
.next-box {
  text-align: center;
  .next-label {
    color: $gold;
    font-size: 0.8rem;
    margin-bottom: 6px;
  }
  .next-canvas-wrap canvas {
    width: 100px;
    height: 100px;
    background: rgba($deep, 0.4);
    border-radius: 12px;
    border: 1px solid rgba($pink, 0.2);
  }
}
.stats-box {
  display: flex;
  flex-direction: column;
  gap: 7px;
  .stat-row {
    display: flex;
    justify-content: space-between;
    .stat-label {
      font-size: 0.7rem;
      color: rgba($text, 0.5);
    }
    .stat-value {
      font-size: 1.2rem;
      font-weight: 700;
      color: $gold;
    }
    .combo-value {
      color: $blue !important;
      animation: popIn 0.35s ease;
    }
  }
}
.action-btns {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 4px;
  .act-btn {
    background: rgba($pink, 0.1);
    border: 1px solid rgba($pink, 0.25);
    border-radius: 12px;
    padding: 8px 10px;
    color: $text;
    font-weight: 600;
    font-size: 0.8rem;
    cursor: pointer;
    text-align: center;
    transition: all 0.2s;
    &:hover:not(:disabled) {
      background: rgba($pink, 0.25);
      border-color: $pink;
      transform: translateY(-1px);
    }
    &:disabled {
      opacity: 0.35;
      cursor: default;
    }
    &.drop-btn {
      color: $gold;
      border-color: rgba($gold, 0.35);
    }
    &.restart-btn {
      background: linear-gradient(135deg, $pink, $blue);
      color: $deep;
      border: none;
      font-weight: 700;
    }
  }
}

.mobile-controls {
  display: none;
  z-index: 5;
  padding: 8px 0 12px;
  .mob-row {
    display: flex;
    gap: 10px;
    justify-content: center;
    margin-bottom: 6px;
  }
  .mob-btn {
    width: 54px;
    height: 54px;
    border-radius: 14px;
    background: rgba($pink, 0.18);
    border: 1px solid rgba($pink, 0.3);
    color: $text;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    &:active {
      background: rgba($pink, 0.45);
    }
    &.drop-mob {
      width: auto;
      padding: 0 18px;
      font-size: 1.1rem;
      color: $gold;
    }
  }
}

.steal-toast {
  position: fixed;
  z-index: 10;
  transform: translate(-50%, -50%);
  background: rgba(26, 37, 64, 0.9);
  border: 1px solid $gold;
  border-radius: 30px;
  padding: 8px 20px;
  color: $gold;
  font-weight: 600;
  font-size: 0.95rem;
  letter-spacing: 1px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
  white-space: nowrap;
  pointer-events: none;
}
.steal-pop-enter-active {
  transition: all 0.4s ease-out;
}
.steal-pop-leave-active {
  transition: all 0.3s ease-in;
}
.steal-pop-enter-from {
  opacity: 0;
  transform: translate(-50%, -40%);
}
.steal-pop-leave-to {
  opacity: 0;
  transform: translate(-50%, -60%);
}

.help-overlay,
.ranking-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.help-card,
.ranking-card {
  background: $deep;
  border: 1px solid $gold;
  border-radius: 24px;
  padding: 28px;
  max-width: 420px;
  width: 90%;
  text-align: center;
  color: $text;
  h3 {
    color: $pink;
    margin: 0 0 16px;
  }
}
.help-card ul {
  text-align: left;
  line-height: 1.8;
  padding-left: 20px;
  kbd {
    background: rgba($pink, 0.2);
    padding: 2px 6px;
    border-radius: 4px;
  }
  button {
    margin-top: 20px;
    background: linear-gradient(135deg, $pink, $blue);
    border: none;
    border-radius: 20px;
    padding: 10px 24px;
    color: $deep;
    font-weight: bold;
    cursor: pointer;
  }
}
.ranking-list {
  max-height: 240px;
  overflow-y: auto;
  margin-bottom: 16px;
}
.ranking-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px dashed rgba($gold, 0.2);
  .rank {
    color: $gold;
    font-weight: bold;
    width: 30px;
  }
  .name {
    flex: 1;
    text-align: left;
  }
  .score {
    color: $blue;
    font-weight: bold;
  }
}
.ranking-empty {
  padding: 20px;
  color: rgba($text, 0.5);
}
.close-btn {
  background: transparent;
  border: 1px solid rgba($gold, 0.3);
  color: $gold;
  padding: 8px 20px;
  border-radius: 20px;
  cursor: pointer;
  margin-top: 12px;
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@keyframes popIn {
  0% {
    transform: scale(0.8);
    opacity: 0;
  }
  60% {
    transform: scale(1.25);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 680px) {
  .page-header {
    font-size: 1.2rem;
    padding: 8px 14px 4px;
  }

  .header-buttons {
    
    gap: 4px;
    .icon-btn {
      width: 38px;
      height: 38px;
      font-size: 0.9rem;
    }
  }

  .game-card {
    max-width: 100%;
    padding: 0 4px;
    flex: 0 1 auto;
    max-height: calc(100vh - 190px);
    max-height: calc(100dvh - 190px);
  }

  .card-body {
    flex-direction: column;
    align-items: center;
    padding: 10px;
    gap: 6px;
    overflow-y: auto;
  }

  .canvas-wrapper {
    width: 240px;
    max-width: 75vw;
    max-height: calc(100vh - 300px);
    max-height: calc(100dvh - 300px);
  }

  .canvas-wrapper canvas {
    max-height: calc(100vh - 300px);
    max-height: calc(100dvh - 300px);
    height: auto;
    aspect-ratio: 1/2;
  }

  .info-panel {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 6px;
    width: 100%;
    justify-content: center;
    padding: 0;
  }

  .next-box {
    order: 1;
    .next-label {
      font-size: 0.7rem;
    }
  }
  .next-box canvas {
    width: 55px;
    height: 55px;
  }

  .stats-box {
    order: 2;
    flex-direction: row;
    gap: 8px;
    .stat-row {
      gap: 4px;
      .stat-label {
        font-size: 0.65rem;
      }
      .stat-value {
        font-size: 1rem;
      }
    }
  }

  .action-btns {
    display: none;
  }

  .mobile-controls {
    display: flex;
    flex-shrink: 0;
    padding: 4px 0 8px;
    gap: 6px;
    .mob-row {
      gap: 8px;
      margin-bottom: 4px;
    }
    .mob-btn {
      width: 48px;
      height: 48px;
      font-size: 1.3rem;
      border-radius: 12px;
    }
    .drop-mob {
      width: auto;
      padding: 0 14px;
      font-size: 1rem;
    }
  }

  // 游戏结束面板移动端适配
  .game-over-panel {
    .overlay-title {
      font-size: 1rem;
    }
    .final-score {
      font-size: 0.9rem;
    }
    .submit-area {
      width: 85%;
    }
    .nickname-input {
      font-size: 0.85rem;
      padding: 6px 10px;
    }
    .submit-btn {
      font-size: 0.8rem;
      padding: 6px 12px;
    }
  }
}
</style>
