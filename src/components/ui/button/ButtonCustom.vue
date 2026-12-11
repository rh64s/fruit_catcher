<script setup lang="ts">

defineProps({
  pathToIcon: {
    type: String,
    default: '',
  }
});
defineEmits(['click'])

</script>

<template>
  <button class="button" @click="$emit('click')">
    <div class="button_content"><img :src="pathToIcon"></div>
  </button>
</template>

<style scoped>
.button {
  border: 1px solid white;
  border-radius: 100%;
  aspect-ratio: 1/1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: 0.3s;
  overflow: hidden;
}

.button_content {
  min-height: 4px;
  min-width: 4px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

img {
  width: 100%;
  height: auto;
}
.button:hover {
  transform: scale(1.1);
  cursor: pointer;
}
</style>
