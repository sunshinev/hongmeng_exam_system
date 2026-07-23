<script setup>
import { ref, computed } from 'vue'
import { exams } from '../data'
import { examStore } from '../store/examStore'
import { wrongBookStore } from '../store/wrongBookStore'

const store = examStore
const selectedMode = ref('standard')

const modeDescriptions = {
  standard: '正常答题，交卷后查看成绩和解析，错题自动收录到错题本。',
  study: '每题直接显示正确答案和解析，自由浏览学习，不计分。',
  hint: '答完每题即时校验对错，答错时显示正确答案和解析，确认后才能继续。',
}

const currentModeDesc = computed(() => modeDescriptions[selectedMode.value])

const modeLabels = {
  standard: '标准考试',
  study: '学习模式',
  hint: '提示模式',
}

function startExam(exam) {
  store.startExam(exam, selectedMode.value)
}

function goWrongBook() {
  store.goToWrongBook()
}
</script>

<template>
  <div class="exam-home">
    <div class="page-header">
      <h1>尊界S800 · 鸿蒙智行</h1>
      <p>考试系统</p>
    </div>
    <div class="mode-selector">
      <el-radio-group v-model="selectedMode" size="large">
        <el-radio-button value="standard">📝 标准考试</el-radio-button>
        <el-radio-button value="study">📖 学习模式</el-radio-button>
        <el-radio-button value="hint">💡 提示模式</el-radio-button>
      </el-radio-group>
    </div>
    <div class="mode-description">
      <span class="mode-label">{{ modeLabels[selectedMode] }}</span>
      <span class="mode-desc-text">{{ currentModeDesc }}</span>
    </div>
    <div class="exam-cards">
      <div
        v-for="exam in exams"
        :key="exam.meta.id"
        class="exam-card"
        @click="startExam(exam)"
      >
        <div class="exam-icon">📝</div>
        <h3 class="exam-name">{{ exam.meta.name }}</h3>
        <p class="exam-desc">{{ exam.meta.description }}</p>
        <div class="exam-meta">
          <span>{{ exam.meta.totalQuestions }}题</span>
          <span>总分{{ exam.meta.totalScore }}分</span>
        </div>
        <el-button type="primary" class="start-btn">
          {{ selectedMode === 'study' ? '开始学习' : '开始考试' }}
        </el-button>
      </div>
      <div class="exam-card wrong-book-card" @click="goWrongBook">
        <div class="exam-icon">📘</div>
        <h3 class="exam-name">错题本</h3>
        <p class="exam-desc">回顾答错的题目，巩固知识点</p>
        <div class="exam-meta">
          <span>共 {{ wrongBookStore.totalCount }} 道错题</span>
        </div>
        <el-button type="info" class="start-btn">进入错题本</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.exam-home { padding: 20px 0; }
.mode-selector {
  display: flex;
  justify-content: center;
  margin-bottom: 28px;
}
.mode-selector :deep(.el-radio-group) {
  display: inline-flex;
}
.mode-selector :deep(.el-radio-button__inner) {
  padding: 10px 24px;
  font-size: 15px;
  border-radius: 0;
  white-space: nowrap;
}
.mode-selector :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  font-weight: 600;
}
.mode-description {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 28px;
  padding: 10px 16px;
  background: var(--primary-light);
  border-radius: var(--radius-sm);
  font-size: 14px;
}
.mode-label {
  font-weight: 600;
  color: var(--primary);
  white-space: nowrap;
}
.mode-desc-text {
  color: var(--text-regular);
}
.exam-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}
.exam-card {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 28px 24px;
  cursor: pointer;
  transition: all 0.25s;
  box-shadow: var(--shadow-sm);
  text-align: center;
}
.exam-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
.exam-icon { font-size: 40px; margin-bottom: 12px; }
.exam-name { font-size: 18px; margin-bottom: 8px; }
.exam-desc {
  color: var(--text-secondary);
  font-size: 13px;
  margin-bottom: 16px;
  min-height: 36px;
}
.exam-meta {
  display: flex;
  justify-content: center;
  gap: 16px;
  color: var(--text-secondary);
  font-size: 13px;
  margin-bottom: 16px;
}
.start-btn { width: 100%; }
.wrong-book-card {
  background: var(--card-gradient-bg, linear-gradient(135deg, #f5f7fa 0%, #ecf5ff 100%));
}
@media (max-width: 768px) {
  .exam-cards { grid-template-columns: 1fr; }
  .mode-selector :deep(.el-radio-button__inner) {
    padding: 8px 14px;
    font-size: 13px;
  }
}
</style>
