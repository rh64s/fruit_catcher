<script setup lang="ts">
import { randInt } from "@/composables";
import type { Fruit } from "@/entities/fruit";
import { computed, onMounted, onUnmounted, ref } from "vue";
import appleImage from "@/assets/icons/fruits/apple.png";
import corzinaImage from "@/assets/backgrounds/corzina.png";
import { useGameStore } from "@/stores/gameStore";
import GameOverModal from "@/components/modals/GameOverModal.vue";

const columns = ref<Fruit[][]>([]);
let nextFruitId = 0;

const gameStore = useGameStore();

for (let i = 0; i < gameStore.columnsCount; i++) {
  columns.value.push([]);
}

const fruitFall = computed(() => ({
  "--time-for-animation": `${Math.floor(20 / gameStore.speed)}s`,
}));

let timer: ReturnType<typeof setTimeout> | undefined;

function стартФруктопада() {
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
  });
}

const keys = {
  keysRight: ["ArrowRight", "KeyD"],
  keysLeft: ["ArrowLeft", "KeyA"],
};

function onGlobalKeydown(e: KeyboardEvent) {
  if (
    keys["keysLeft"]
      .map((value) => {
        return value;
      })
      .includes(e.key) &&
    gameStore.padPosition > 0
  ) {
    gameStore.padPosition -= 1;
  } else if (
    keys["keysRight"]
      .map((value) => {
        return value;
      })
      .includes(e.key) &&
    gameStore.padPosition < columns.value.length - 1
  ) {
    gameStore.padPosition += 1;
  }
}

onMounted(() => {
  timer = setInterval(стартФруктопада, gameStore.respawnTime);
  gameStore.padPosition = Math.floor(columns.value.length / 2);
  window.addEventListener("keydown", onGlobalKeydown);
});

onUnmounted(() => {
  clearInterval(timer);
  window.removeEventListener("keydown", onGlobalKeydown);
});

function onFruitLanded(fruit: Fruit) {
  if (gameStore.padPosition === fruit.column_id) {
    gameStore.appendScore(1);
  } else {
  }
  columns.value[fruit.column_id]?.shift();
}
</script>

<template>
  <!-- типа будут колонки -->

  <div class="holder">
    <p class="score">Поймано: {{ gameStore.score }}</p>
    <div></div>
    <div class="holderColumns">
      <div class="column" v-for="(column, index) in columns" :key="index">
        <div>
          <div
            class="fruit"
            v-for="fruit in column"
            :key="fruit.id"
            :style="fruitFall"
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
  <div class="modal">
    <GameOverModal :is-open="gameStore.opened"></GameOverModal>
  </div>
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
