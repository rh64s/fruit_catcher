<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "@/components/ui/button/AppButton.vue";
import imgPlay from "@/assets/icons/play-button-arrowhead.png";
import imgSettings from "@/assets/icons/settings.png";
import { useRouter } from "vue-router";
import SettingsModal from "@/components/modals/SettingsModal.vue";
import { useGameStore } from "@/stores/gameStore";

const gameStore = useGameStore();
const router = useRouter();
const nicknameInput = ref(gameStore.nickname);
const nickname = computed(() => nicknameInput.value.trim());

function enterGame() {
  if (!nickname.value) return;

  gameStore.nickname = nickname.value;
  return router.push({ name: "game" });
}
</script>

<template>
  <form class="main bg-wrapper" @submit.prevent="enterGame">
    <div class="nickname-field">
      <label for="nickname">Никнейм</label>
      <p>Введите никнейм чтобы войти в игру</p>
      <input id="nickname" v-model="nicknameInput" name="nickname" type="text" required />
    </div>
    <div class="buttons">
      <div class="line"></div>
      <Button
        type="submit"
        aria-label="Начать игру"
        :style="{ backgroundColor: '#f31562', color: 'white' }"
        :path-to-icon="imgPlay"
        :disabled="!nickname"
      />
      <Button
        type="button"
        aria-label="Настройки"
        :style="{ backgroundColor: '#309b32', color: 'white' }"
        :path-to-icon="imgSettings"
        @click="gameStore.flipOpenedState"
      />
    </div>
  </form>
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
  gap: 24px;
}

.nickname-field {
  display: grid;
  align-self: center;
  gap: 6px;
  background-color: #303030d0;
  padding: 30px;
  border-radius: 14px;
  width: fit-content;
  color: white;
}

.nickname-field > label {
  font-family: sans;
  font-size: 20px;
}

p {
  font-family: sans;
}

.nickname-field input {
  padding: 8px 12px;
  font: inherit;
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
