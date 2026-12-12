<script setup lang="ts">
import { randInt } from "@/composables";
import type { Fruit } from "@/entities/fruit";
import { computed, onMounted, onUnmounted, ref } from "vue";
import appleImage from "@/assets/icons/fruits/apple.png";
import grapefruitImage from "@/assets/icons/fruits/grapefruit.png";
import grushaImage from "@/assets/icons/fruits/grusha.png";
import corzinaImage from "@/assets/backgrounds/corzina.png";
import { useGameStore } from "@/stores/gameStore";
import GameOverModal from "@/components/modals/GameOverModal.vue";

const autoCollectDurationMs = 4000;
const autoCollectCooldownMs = 5000;
const columns = ref<Fruit[][]>([]);
const elapsedMs = ref(0); // собственно таймер
const isPaused = ref(false);
const autoCollectStatus = ref<"ready" | "active" | "cooldown">("ready");
const autoCollectEndsAt = ref(0);
const pendingLandings: Fruit[] = []; // тут просто если внезапно у фрукта анимация закончилась, но во время паузы не засчитали. в общем, микроконтенйре для засчёта
let nextFruitId = 0;
let startedAt = 0;
let fruitSpawnDeadline = 0;
let fruitTimer: ReturnType<typeof setTimeout> | undefined;
let clockTimer: ReturnType<typeof setTimeout> | undefined;
let autoCollectTimer: ReturnType<typeof setTimeout> | undefined;

const fruitImages: Fruit["image"][] = [appleImage, grapefruitImage, grushaImage];

const gameStore = useGameStore();
const isGameOver = computed(() => gameStore.lives === 0);
const isAutoCollecting = computed(() => autoCollectStatus.value === "active");
const autoCollectSecondsLeft = computed(() =>
  Math.ceil(Math.max(0, autoCollectEndsAt.value - elapsedMs.value) / 1000),
);
const elapsedTime = computed(() => {
  const totalSeconds = Math.floor(elapsedMs.value / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

function getElapsedMs() {
  return performance.now() - startedAt;
}

function updateClock() {
  elapsedMs.value = getElapsedMs();
}

function refreshClock() {
  updateClock();
  const nextSecond = (Math.floor(elapsedMs.value / 1000) + 1) * 1000;
  clockTimer = setTimeout(refreshClock, Math.ceil(nextSecond - elapsedMs.value));
}

function scheduleFruit(delay = gameStore.respawnTime) {
  fruitSpawnDeadline = getElapsedMs() + delay;
  fruitTimer = setTimeout(() => {
    spawnFruit();
    scheduleFruit();
  }, delay);
}

function scheduleAutoCollect() {
  clearTimeout(autoCollectTimer);
  const delay = Math.max(0, autoCollectEndsAt.value - getElapsedMs());
  autoCollectTimer = setTimeout(() => {
    updateClock();
    if (isAutoCollecting.value) {
      stopAutoCollect(autoCollectEndsAt.value);
    } else {
      autoCollectStatus.value = "ready";
    }
  }, Math.ceil(delay));
}

function stopAutoCollect(at = elapsedMs.value) {
  autoCollectStatus.value = "cooldown";
  autoCollectEndsAt.value = at + autoCollectCooldownMs;
  if (!isPaused.value) scheduleAutoCollect();
}

function stopTimers() {
  clearTimeout(fruitTimer);
  clearTimeout(clockTimer);
  clearTimeout(autoCollectTimer);
}

function startGame() {
  stopTimers();
  gameStore.clearScore();
  gameStore.resetLive();
  columns.value = Array.from({ length: gameStore.columnsCount }, () => []);
  gameStore.setPadPosition(Math.floor(columns.value.length / 2));
  elapsedMs.value = 0;
  isPaused.value = false;
  autoCollectStatus.value = "ready";
  autoCollectEndsAt.value = 0;
  pendingLandings.length = 0;
  startedAt = performance.now();
  scheduleFruit();
  refreshClock();
}

function spawnFruit() {
  const columnIndex = randInt(0, columns.value.length - 1);
  const column = columns.value[columnIndex];
  if (!column) {
    console.log("column not found! wrong call");
    return;
  }

  column.push({
    id: nextFruitId++,
    image: fruitImages[randInt(0, fruitImages.length - 1)] ?? appleImage,
    column_id: columnIndex,
    fallDurationMs: randInt(1000, 6000),
    autoCollected: isAutoCollecting.value,
  });
}

const keys = {
  keysRight: ["ArrowRight", "KeyD"],
  keysLeft: ["ArrowLeft", "KeyA"],
};

function togglePause() {
  if (!isPaused.value) {
    updateClock();
    isPaused.value = true;
    stopTimers();
    if (isAutoCollecting.value) stopAutoCollect();
    return;
  }

  const fruitDelay = Math.max(0, fruitSpawnDeadline - elapsedMs.value);
  startedAt = performance.now() - elapsedMs.value;
  isPaused.value = false;
  // An animationend event can already be queued when Escape pauses the field.
  for (const fruit of pendingLandings.splice(0)) {
    onFruitLanded(fruit);
  }
  if (isGameOver.value) return;

  scheduleFruit(fruitDelay);
  refreshClock();
  if (autoCollectStatus.value === "cooldown") scheduleAutoCollect();
}

function startAutoCollect() {
  if (autoCollectStatus.value !== "ready") return;

  updateClock();
  autoCollectStatus.value = "active";
  autoCollectEndsAt.value = elapsedMs.value + autoCollectDurationMs;
  for (const column of columns.value) {
    for (const fruit of column) {
      fruit.autoCollected = true;
    }
  }
  scheduleAutoCollect();
}

function releaseAutoCollect() {
  if (isGameOver.value || !isAutoCollecting.value) return;

  updateClock();
  stopAutoCollect();
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (isGameOver.value) return;

  if (e.code === "Escape") {
    if (!e.repeat) togglePause();
    return;
  }
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat && !isPaused.value) startAutoCollect();
    return;
  }
  if (isPaused.value || isAutoCollecting.value) return;

  if (keys.keysLeft.includes(e.code) && gameStore.padPosition > 0) {
    gameStore.padPosition -= 1;
  } else if (keys.keysRight.includes(e.code) && gameStore.padPosition < columns.value.length - 1) {
    gameStore.padPosition += 1;
  }
}

function onGlobalKeyup(e: KeyboardEvent) {
  if (e.code === "Space") releaseAutoCollect();
}

onMounted(() => {
  startGame();
  window.addEventListener("keydown", onGlobalKeydown);
  window.addEventListener("keyup", onGlobalKeyup);
  window.addEventListener("blur", releaseAutoCollect); // на всякий если чел держит пробел и альтабнулся
});

onUnmounted(() => {
  stopTimers();
  window.removeEventListener("keydown", onGlobalKeydown);
  window.removeEventListener("keyup", onGlobalKeyup);
  window.removeEventListener("blur", releaseAutoCollect);
});

function onFruitLanded(fruit: Fruit) {
  if (isGameOver.value) return;
  if (isPaused.value) {
    pendingLandings.push(fruit);
    return;
  }

  const column = columns.value[fruit.column_id];
  if (!column) return;

  const index = column.findIndex((item) => item.id === fruit.id);
  if (index === -1) return;
  column.splice(index, 1);

  if (fruit.autoCollected || gameStore.padPosition === fruit.column_id) {
    gameStore.appendScore(1);
    return;
  }

  gameStore.KILL();
  if (isGameOver.value) {
    updateClock();
    stopTimers();
  }
}
</script>

<template>
  <!-- типа будут колонки -->

  <div class="holder">
    <div class="score">
      <p>Игрок: {{ gameStore.nickname }}</p>
      <p>
        Время: {{ elapsedTime }} · Жизни: {{ gameStore.lives }} · Поймано: {{ gameStore.score }}
      </p>
      <p v-if="autoCollectStatus === 'active'">Автосбор: {{ autoCollectSecondsLeft }} с</p>
      <p v-else-if="autoCollectStatus === 'cooldown'">
        Восстановление: {{ autoCollectSecondsLeft }} с
      </p>
      <p v-else>Автосбор готов</p>
    </div>
    <div
      class="holderColumns"
      :class="{ 'game-stopped': isPaused || isGameOver, 'auto-collecting': isAutoCollecting }"
    >
      <div class="column" v-for="(column, index) in columns" :key="index">
        <div>
          <div
            class="fruit"
            v-for="fruit in column"
            :key="fruit.id"
            :class="{ 'auto-collected': fruit.autoCollected }"
            :style="{ '--time-for-animation': `${fruit.fallDurationMs}ms` }"
            @animationend.self="onFruitLanded(fruit)"
          >
            <img class="fruit-img" :src="fruit.image" alt="Fruit" width="48" />
          </div>
        </div>
        <img
          v-if="gameStore.padPosition === index && !isAutoCollecting"
          class="pad"
          :src="corzinaImage"
        />
      </div>
    </div>
    <p class="text-help">
      {{ isPaused ? "Пауза · Esc: продолжить" : "← →: движение · Пробел: автосбор · Esc: пауза" }}
    </p>
  </div>
  <GameOverModal
    :is-open="isGameOver"
    :status="elapsedMs > 10_000 ? 'win' : 'lose'"
    :time="elapsedTime"
    :score="gameStore.score"
    @restart="startGame"
  />
</template>

<style scoped>
.text-help {
  color: white;
  text-align: center;
}

.holder {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.score {
  font-weight: bold;
  font-size: 20px;
  font-family: monospace;
  color: white;
  max-width: 100%;
  text-align: center;
  overflow-wrap: anywhere;
}

.pad {
  width: 60px;
  height: auto;
  aspect-ratio: 1/1;
  border-radius: 20px;
}

.holderColumns {
  display: flex;
  flex-direction: row;
  justify-content: center;
  height: 80%;
  width: fit-content;
  border: 2px solid #020202;
  background-color: transparent;
  transition: background-color 200ms ease;
}

.holderColumns.auto-collecting {
  background-color: rgba(68, 116, 148, 0.5);
}

.holderColumns.game-stopped {
  transition: none;
}

.column {
  width: 60px;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  /* border: 2px solid #202020; */
}

.fruit {
  position: absolute;
  left: 50%;
  animation-name: fall;
  animation-timing-function: linear;
  animation-duration: var(--time-for-animation, 4s);
}

.fruit.auto-collected {
  animation-duration: 1ms;
}

.game-stopped .fruit {
  animation-play-state: paused;
}

@keyframes fall {
  from {
    top: 0;
    transform: translateX(-50%);
  }

  to {
    top: 100%;
    transform: translate(-50%, -100%);
  }
}
</style>
