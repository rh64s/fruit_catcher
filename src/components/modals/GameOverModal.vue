<script setup lang="ts">
import ModalBody from "./ModalBody.vue";

defineProps<{
  isOpen: boolean;
  status: "win" | "lose";
  time: string;
  score: number;
}>();

defineEmits<{ (e: "restart"): void }>();
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-result"
    >
      <ModalBody hide-close>
        <h2 id="game-result">{{ status === "win" ? "Победа!" : "Проигрыш" }}</h2>
        <p>Время: {{ time }}</p>
        <p>Поймано фруктов: {{ score }}</p>
        <button type="button" @click="$emit('restart')">Перезапуск</button>
      </ModalBody>
    </div>
  </Teleport>
</template>
