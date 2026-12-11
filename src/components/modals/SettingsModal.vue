<script setup lang="ts">
import ModalBody from "./ModalBody.vue";
import { useGameStore } from "@/stores/gameStore";

const settingsStore = useGameStore();
defineProps({
  isOpen: { type: Boolean, required: true },
});

function updateNumber(event: Event, save: (value: number) => void) {
  const input = event.currentTarget;
  if (!(input instanceof HTMLInputElement)) return;

  const value = input.valueAsNumber;
  if (Number.isFinite(value) && input.validity.valid) {
    save(value);
  }
}
</script>
<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-overlay">
      <ModalBody @close="settingsStore.flipOpenedState">
        <h2>Настройки</h2>
        <p>Настройки применяются моментально при вводе</p>
        <p>Сбрасываются при обновлении страницы!</p>
        <br />
        <div class="modal-form">
          <div class="input">
            <p>Скорость</p>
            <input
              id="scrollSpeed"
              type="number"
              min="1"
              max="20"
              :value="settingsStore.speed"
              @input="updateNumber($event, settingsStore.setSpeed)"
            />
          </div>
          <div class="input">
            <p>Скорость появления фруктиков (миллисекунды)</p>
            <input
              id="spawnInterval"
              type="number"
              min="1"
              :value="settingsStore.respawnTime"
              @input="updateNumber($event, settingsStore.setRespawnTime)"
            />
          </div>
          <div class="input">
            <p>Количество колонок (ну не больше 2, пж)</p>
            <input
              id="spawnInterval"
              type="number"
              min="2"
              :value="settingsStore.columnsCount"
              @input="updateNumber($event, settingsStore.setColumnsCount)"
            />
          </div>
        </div>
      </ModalBody>
    </div>
  </Teleport>
</template>
