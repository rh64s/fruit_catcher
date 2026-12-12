<script setup lang="ts">

defineProps({
  pathToIcon: {
    type: String,
    default: '',
  },
})
defineEmits(['click'])

</script>

<template>
  <button class="button" @click="$emit('click')">
    <div class="button_content"><img :src="pathToIcon"></div>
  </button>
</template>

<style scoped>
.button {
  border: 6px solid white;
  border-radius: 100%;
  padding: 24px;
  aspect-ratio: 1/ 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: 0.3s;
}

.button_content {
  min-height: 40px;
  min-width: 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
img {
  width: 50px;
}

.button_content > p {
  color: black;
  text-align: center;
  font-size: 1.2rem;
}

.button:disabled {
  opacity: 0.5;
}

.button:not(:disabled):hover {
  transform: scale(1.3);
  cursor: pointer;
}
</style>
