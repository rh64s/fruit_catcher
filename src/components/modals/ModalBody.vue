<script setup lang="ts">
import imgClose from "@/assets/icons/close.png";
import Button from "@/components/ui/button/AppButton.vue";

defineProps<{ hideClose?: boolean }>();
defineEmits<{ (e: "close"): void }>();
</script>
<template>
  <div class="modal">
    <div v-if="!hideClose" class="modal-bar">
      <Button
        :style="{ width: '40px', height: '40px' }"
        :path-to-icon="imgClose"
        @click="$emit('close')"
      ></Button>
    </div>
    <div class="modal-body">
      <slot></slot>
    </div>
  </div>
</template>
<style scoped>
.modal {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: rgb(163, 186, 228);
  border-radius: 24px;
  padding: 12px;
  min-width: 340px;
  min-height: 200px;
}
.modal-bar {
  display: flex;
  gap: 4px;
  height: fit-content;
  flex-direction: row-reverse;
  width: 100%;
  z-index: 1;
}
</style>
