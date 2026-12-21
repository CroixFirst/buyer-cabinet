<script setup>
import { onMounted, computed } from "vue";
import { state, init } from "./lib/store.js";
import Sidebar from "./components/Sidebar.vue";
import Topbar from "./components/Topbar.vue";
import ToastStack from "./components/ToastStack.vue";
import Overview from "./views/Overview.vue";
import Items from "./views/Items.vue";
import Requisites from "./views/Requisites.vue";
import Invoice from "./views/Invoice.vue";

const views = {
  overview: Overview,
  items: Items,
  requisites: Requisites,
  invoice: Invoice,
};
const current = computed(() => views[state.view] || Overview);
onMounted(init);
</script>

<template>
  <div class="min-h-screen flex">
    <Sidebar />
    <div class="flex-1 min-w-0 flex flex-col">
      <Topbar />
      <main
        class="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6"
      >
        <div v-if="state.error" class="card p-8 text-center rise">
          <div class="text-4xl mb-3">📦</div>
          <h2 class="font-bold text-lg mb-2">
            Не удалось загрузить данные заявки
          </h2>
          <p class="text-mute text-sm mb-4">{{ state.error }}</p>
          <button class="btn btn-primary" @click="init">
            Повторить загрузку
          </button>
        </div>
        <div v-else-if="!state.ready" class="space-y-4">
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div v-for="i in 4" :key="i" class="skeleton h-24"></div>
          </div>
          <div class="skeleton h-40"></div>
          <div class="skeleton h-64"></div>
        </div>
        <component v-else :is="current" />
      </main>
    </div>
    <ToastStack />
  </div>
</template>
