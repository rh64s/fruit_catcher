<script setup lang="ts">
import { randInt } from "@/composables";
import type { Fruit } from "@/entities/fruit";
import { computed, onMounted, onUnmounted, ref } from "vue";
import appleImage from "@/assets/icons/fruits/apple.png";
import corzinaImage from "@/assets/backgrounds/corzina.png";
import { useGameStore } from "@/stores/gameStore";
import GameOverModal from "@/components/modals/GameOverModal.vue";

const columns = ref<Fruit[][]>([]);
const elapsedMs = ref(0);
let nextFruitId = 0;
let startedAt = 0;
let fruitTimer: ReturnType<typeof setInterval> | undefined;
let clockTimer: ReturnType<typeof setInterval> | undefined;

const gameStore = useGameStore();
const isGameOver = computed(() => gameStore.lives === 0);
const elapsedTime = computed(() => {
  const totalSeconds = Math.floor(elapsedMs.value / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

function stopTimers() {
  clearInterval(fruitTimer);
  clearInterval(clockTimer);
}

function updateClock() {
  elapsedMs.value = performance.now() - startedAt;
}

function startGame() {
  stopTimers();
  gameStore.clearScore();
  gameStore.resetLive();
  columns.value = Array.from({ length: gameStore.columnsCount }, () => []);
  gameStore.setPadPosition(Math.floor(columns.value.length / 2));
  elapsedMs.value = 0;
  startedAt = performance.now();
  fruitTimer = setInterval(spawnFruit, gameStore.respawnTime);
  clockTimer = setInterval(updateClock, 1000);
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
    image: appleImage,
    column_id: columnIndex,
    fallDurationMs: randInt(1000, 6000),
  });
}

const keys = {
  keysRight: ["ArrowRight", "KeyD"],
  keysLeft: ["ArrowLeft", "KeyA"],
};

function onGlobalKeydown(e: KeyboardEvent) {
  if (isGameOver.value) return;

  if (keys.keysLeft.includes(e.code) && gameStore.padPosition > 0) {
    gameStore.padPosition -= 1;
  } else if (keys.keysRight.includes(e.code) && gameStore.padPosition < columns.value.length - 1) {
    gameStore.padPosition += 1;
  }
}

onMounted(() => {
  startGame();
  window.addEventListener("keydown", onGlobalKeydown);
});

onUnmounted(() => {
  stopTimers();
  window.removeEventListener("keydown", onGlobalKeydown);
});

function onFruitLanded(fruit: Fruit) {
  if (isGameOver.value) return;

  const column = columns.value[fruit.column_id];
  if (!column) return;

  const index = column.findIndex((item) => item.id === fruit.id);
  if (index === -1) return;
  column.splice(index, 1);

  if (gameStore.padPosition === fruit.column_id) {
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
    </div>
    <div class="holderColumns" :class="{ 'game-over': isGameOver }">
      <div class="column" v-for="(column, index) in columns" :key="index">
        <div>
          <div
            class="fruit"
            v-for="fruit in column"
            :key="fruit.id"
            :style="{ '--time-for-animation': `${fruit.fallDurationMs}ms` }"
            @animationend="onFruitLanded(fruit)"
          >
            <img class="fruit-img" :src="fruit.image" alt="Fruit" width="48" />
          </div>
        </div>
        <img class="pad" :src="corzinaImage" v-if="gameStore.padPosition === index" />
      </div>
    </div>
    <p class="text-help">Используйте стрелки вправо и влево для управления</p>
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

.game-over .fruit {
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
