<script setup lang="ts">
import Button from "@/components/ui/button/AppButton.vue";
import imgPlay from "@/assets/icons/play-button-arrowhead.png";
import imgSettings from "@/assets/icons/settings.png";
import { useRouter } from "vue-router";
import SettingsModal from "@/components/modals/SettingsModal.vue";
import { useGameStore } from "@/stores/gameStore";

const gameStore = useGameStore();
const router = useRouter();
const router_goToGame = () => router.push({ name: "game" });
const assetsButtons = [
  {
    backgroundColor: "#f31562",
    icon: imgPlay,
    action: router_goToGame,
  },
  {
    backgroundColor: "#309b32",
    icon: imgSettings,
    action: gameStore.flipOpenedState,
  },
];
</script>

<template>
  <div class="main bg-wrapper">
    <div class="buttons">
      <div class="line"></div>
      <template v-for="(item, id) in assetsButtons" :key="id">
        <Button
          :style="{ backgroundColor: item.backgroundColor, color: 'white' }"
          :path-to-icon="item.icon"
          @click="item.action"
        />
      </template>
    </div>
  </div>
  <div class="modal">
    <SettingsModal :is-open="gameStore.opened"></SettingsModal>
  </div>
</template>

<style scoped>
.main {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.bg-wrapper {
  position: relative;
  overflow: hidden;
}
.bg-wrapper::before {
  content: "";
  position: absolute;
  inset: -10%;
  background-image: url("../assets/backgrounds/main.jpg");
  background-size: cover;
  background-position: center;
  animation: floatTransformBg 12s ease-in-out infinite alternate;
  z-index: -2;
}

.buttons {
  display: flex;
  flex-direction: row;
  justify-content: center;
  position: relative;
  gap: 30px;
  rotate: 5deg;
}
.buttons > .line {
  position: absolute;
  background-color: #333333;
  width: 60%;
  border-radius: 10px;
  height: 60px;
  z-index: -1;
  top: 50%;
  animation: floatTransformBg 2s ease-in-out infinite alternate;
}

@keyframes floatLine {
  0% {
    transform: translateY(-5%);
  }
  100% {
    transform: translateY(5%);
  }
}

@keyframes floatTransformBg {
  0% {
    transform: translateY(-5%);
  }
  100% {
    transform: translateY(5%);
  }
}
</style>
