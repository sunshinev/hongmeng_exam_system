<script setup>
import { computed } from 'vue'
import { examStore } from './store/examStore'
import ExamHome from './views/ExamHome.vue'
import ExamPaper from './views/ExamPaper.vue'
import ExamResult from './views/ExamResult.vue'
import WrongBook from './views/WrongBook.vue'

const store = examStore

const currentView = computed(() => store.currentView)
</script>

<template>
  <div class="app-container">
    <div class="theme-toggle" @click="store.toggleDarkMode()" :title="store.darkMode ? '切换明亮模式' : '切换暗黑模式'">
      {{ store.darkMode ? '☀️' : '🌙' }}
    </div>
    <ExamHome v-if="currentView === 'home'" />
    <ExamPaper v-else-if="currentView === 'exam'" />
    <ExamResult v-else-if="currentView === 'result'" />
    <WrongBook v-else-if="currentView === 'wrongBook'" />
  </div>
</template>

<style scoped>
.app-container {
  width: 960px;
  max-width: 100%;
  margin: 0 auto;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24px;
  position: relative;
}
.theme-toggle {
  position: fixed;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-white);
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 20px;
  transition: all 0.25s;
  z-index: 100;
  user-select: none;
}
.theme-toggle:hover {
  transform: scale(1.1);
  box-shadow: var(--shadow-lg);
}
@media (max-width: 768px) {
  .app-container {
    padding: 12px;
  }
  .theme-toggle {
    top: 8px;
    right: 8px;
    width: 36px;
    height: 36px;
    font-size: 18px;
  }
}
</style>
