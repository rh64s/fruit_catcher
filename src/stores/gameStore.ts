import { ref } from "vue";
import { defineStore } from "pinia";

export const useGameStore = defineStore("settings", () => {
  const speed = ref<number>(7.0); // типа скорость как быстро фрукты будут падать с небес
  const opened = ref<boolean>(false);
  const score = ref<number>(0);
  const respawnTime = ref<number>(3000);
  const padPosition = ref<number>(0);
  const columnsCount = ref<number>(6);
  const lives = ref<number>(3);
  function setSpeed(value: number) {
    speed.value = value;
  }

  function KILL() {
    lives.value -= 1;
  }

  function resetLive() {
    lives.value = 3;
  }

  function setRespawnTime(value: number) {
    respawnTime.value = value;
  }

  function flipOpenedState() {
    opened.value = !opened.value;
  }

  function setPadPosition(value: number) {
    if (value < columnsCount.value && value >= 0 && Number.isInteger(value)) {
      padPosition.value = value;
    } else {
      throw Error("You can't set this pad position, йооооооооооооооу");
    }
  }

  function setColumnsCount(value: number) {
    if (value > 1 && Number.isInteger(value)) {
      columnsCount.value = value;
    } else {
      throw Error("You can't set this colCount, йооооооооооооооу");
    }
  }

  function appendScore(value: number) {
    score.value += value;
  }

  function clearScore() {
    score.value = 0;
  }

  return {
    speed,
    opened,
    respawnTime,
    padPosition,
    columnsCount,
    score,
    setSpeed,
    flipOpenedState,
    setRespawnTime: setRespawnTime,
    setPadPosition,
    setColumnsCount,
    appendScore,
    clearScore,
  };
});
