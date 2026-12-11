<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>
  <header>
    <h2>Забавная игрушка где надо бегать и ловить че то</h2>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<style scoped>
header {
  line-height: 1.5;
  position: absolute;
  top: 0;
  width: 100%;
  height: fit-content;
  background-color: #323131;
}
header > * {
  color: white;
}

#app {
  position: relative;
}

main {
  display: flex;
  height: 100vh;
  width: 100vw;
  border-bottom: 2px solid black;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
