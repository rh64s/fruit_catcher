import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import GameView from "@/views/GameView.vue";
import { useGameStore } from "@/stores/gameStore";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/game",
      name: "game",
      component: GameView,
      beforeEnter: () => {
        if (!useGameStore().nickname.trim()) return { name: "home" };
      },
    },
  ],
});

export default router;
