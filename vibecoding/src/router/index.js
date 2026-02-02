import { createRouter, createWebHistory } from "vue-router";
import { useIngredientsStore } from "@/stores/ingredients.js";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "Home",
      component: () => import("@/views/HomeView.vue"),
      meta: {
        title: "FridgeChef - AI智能食谱",
        showBack: false,
      },
    },
    {
      path: "/select",
      name: "IngredientSelector",
      component: () => import("@/views/IngredientSelector.vue"),
      meta: {
        title: "选择食材",
        showBack: true,
      },
    },
    {
      path: "/recipes",
      name: "RecipeResults",
      component: () => import("@/views/RecipeResults.vue"),
      meta: {
        title: "推荐食谱",
        showBack: true,
      },
      // 路由守卫：无食材时强制跳回/select
      beforeEnter: (to, from, next) => {
        const store = useIngredientsStore();
        if (store.selectedCount === 0) {
          next("/select");
        } else {
          next();
        }
      },
    },
    {
      path: "/favorites",
      name: "Favorites",
      component: () => import("@/views/FavoritesView.vue"),
      meta: {
        title: "我的收藏",
        showBack: true,
      },
    },
    {
      path: "/history",
      name: "History",
      component: () => import("@/views/HistoryView.vue"),
      meta: {
        title: "历史记录",
        showBack: true,
      },
    },
    {
      path: "/shopping-list",
      name: "ShoppingList",
      component: () => import("@/views/ShoppingListView.vue"),
      meta: {
        title: "购物清单",
        showBack: true,
      },
    },
  ],
});

// 全局导航守卫：设置页面标题
router.beforeEach((to, from, next) => {
  const title = to.meta?.title;
  if (title) {
    document.title = title;
  }
  next();
});

export default router;
