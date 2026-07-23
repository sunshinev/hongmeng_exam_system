<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import { examStore } from '../store/examStore'
import QuestionCard from '../components/QuestionCard.vue'

const store = examStore

const currentQuestion = computed(() => store.questions[store.currentIndex])
const totalQuestions = computed(() => store.questions.length)
const unansweredCount = computed(() => store.getUnansweredCount())
const isFirst = computed(() => store.currentIndex === 0)
const isLast = computed(() => store.currentIndex === totalQuestions.value - 1)
const isStudyMode = computed(() => store.examMode === 'study')
const isHintMode = computed(() => store.examMode === 'hint')

// 倒计时显示 (MM:SS)
const timerDisplay = computed(() => {
  const total = store.remainingTime
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

// 倒计时不足5分钟时红色警示
const isTimeWarning = computed(() => store.remainingTime < 300)

// 切换题目时关闭提示
watch(() => store.currentIndex, () => {
  if (store.hintState.showing) {
    store.dismissHint()
  }
})

// 离开页面确认
const leaveMessage = '考试正在进行中，确认离开吗？未保存的答案将丢失。'

function handleBeforeUnload(e) {
  e.preventDefault()
  e.returnValue = leaveMessage
  return leaveMessage
}

function handlePopState() {
  // 浏览器返回按钮
  if (store.currentView === 'exam' && !store.submitted) {
    ElMessageBox.confirm('考试正在进行中，确认离开吗？未保存的答案将丢失。', '离开确认', {
      confirmButtonText: '确认离开',
      cancelButtonText: '继续答题',
      type: 'warning',
    }).then(() => {
      store.stopTimer()
      store.goHome()
    }).catch(() => {
      // 用户取消，重新推入 history 防止返回
      history.pushState(null, '', window.location.href)
    })
  }
}

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload)
  // 防止浏览器返回按钮直接退出
  history.pushState(null, '', window.location.href)
  window.addEventListener('popstate', handlePopState)
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
  window.removeEventListener('popstate', handlePopState)
})

function onAnswered() {
  // 学习模式不自动跳转
  if (isStudyMode.value) return
  // 提示模式：答对才自动跳转（QuestionCard 内部已校验）
  // 标准模式：直接跳转
  if (!isLast.value) {
    store.nextQuestion()
  }
}

function handleNext() {
  if (isHintMode.value) {
    // 如果提示正在显示，先关闭
    if (store.hintState.showing) {
      store.dismissHint()
    }
    const q = currentQuestion.value
    const userAnswer = store.answers[q.id]
    // 多选题未作答时提示
    if (userAnswer === undefined) {
      store.showHint(q.id, undefined, false)
      return
    }
    // 校验多选题答案
    const isCorrect = checkAnswer(q, userAnswer)
    if (!isCorrect) {
      store.showHint(q.id, userAnswer, false)
      return
    }
  }
  if (!isLast.value) {
    store.nextQuestion()
  }
}

async function handleSubmit() {
  const unanswered = unansweredCount.value
  const msg = unanswered > 0
    ? `还有 ${unanswered} 题未作答，确认交卷吗？`
    : '确认交卷吗？'
  try {
    await ElMessageBox.confirm(msg, '交卷确认', {
      confirmButtonText: '确认交卷',
      cancelButtonText: '继续答题',
      type: 'warning'
    })
    store.submitExam()
  } catch {
    // 用户取消
  }
}

function formatAnswer(answer) {
  if (Array.isArray(answer)) return answer.join('、')
  return answer
}

function checkAnswer(question, userAnswer) {
  if (userAnswer === undefined || userAnswer === null) return false
  if (question.type === 'multiple') {
    const userSorted = Array.isArray(userAnswer) ? [...userAnswer].sort() : []
    const correctSorted = [...question.answer].sort()
    return userSorted.length === correctSorted.length &&
      userSorted.every((v, i) => v === correctSorted[i])
  }
  return userAnswer === question.answer
}

function getCellClass(index) {
  const classes = []
  if (index === store.currentIndex) classes.push('cell-current')
  if (store.answers[store.questions[index].id] !== undefined) classes.push('cell-answered')
  else classes.push('cell-unanswered')
  return classes.join(' ')
}
</script>

<template>
  <div class="exam-paper">
    <div class="paper-header">
      <div class="header-left">
        <span v-if="isStudyMode" class="mode-badge mode-study"> 学习模式</span>
        <span v-else-if="isHintMode" class="mode-badge mode-hint">💡 提示模式</span>
        <span class="question-indicator">{{ store.currentIndex + 1 }} / {{ totalQuestions }}</span>
      </div>
      <span v-if="!isStudyMode" class="timer-display" :class="{ 'timer-warning': isTimeWarning }">
        ⏱ {{ timerDisplay }}
      </span>
      <el-button v-if="!isStudyMode" type="danger" @click="handleSubmit" class="submit-btn">交卷</el-button>
      <el-button v-else @click="store.goHome()" class="home-btn">返回首页</el-button>
    </div>

    <QuestionCard
      :question="currentQuestion"
      :readonly="isStudyMode"
      :show-result="isStudyMode"
      :user-answer="isStudyMode ? currentQuestion.answer : undefined"
      @answered="onAnswered"
    />

    <!-- 提示模式：答错时题目下方直接显示提示 -->
    <div v-if="isHintMode && store.hintState.showing" class="hint-inline">
      <div class="hint-result-row">
        <span class="hint-user-answer">
          ✗ 你的答案：{{ formatAnswer(store.hintState.userAnswer) || '未作答' }}
        </span>
        <span class="hint-correct-answer">
          ✓ 正确答案：{{ formatAnswer(currentQuestion.answer) }}
        </span>
      </div>
      <div v-if="currentQuestion.explanation" class="hint-explanation">
         {{ currentQuestion.explanation }}
      </div>
      <div class="hint-action-row">
        <el-button type="primary" @click="store.dismissHint(); if(!isLast) store.nextQuestion()">
          {{ isLast ? '完成' : '下一题' }}
        </el-button>
      </div>
    </div>

    <div class="paper-actions">
      <el-button @click="store.prevQuestion()" :disabled="isFirst || (isHintMode && store.hintState.showing)">上一题</el-button>
      <el-button @click="handleNext()" :disabled="isLast || (isHintMode && store.hintState.showing)" type="primary">下一题</el-button>
    </div>

    <!-- 底部题目方格列表 -->
    <div class="question-grid">
      <div class="grid-title">答题进度</div>
      <div class="grid-cells">
        <div
          v-for="(q, index) in store.questions"
          :key="q.id"
          class="grid-cell"
          :class="getCellClass(index)"
          @click="store.goToQuestion(index)"
        >
          <span class="cell-number">{{ index + 1 }}</span>
          <span v-if="store.answers[q.id] !== undefined" class="cell-answer">{{ formatAnswer(store.answers[q.id]) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.exam-paper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.paper-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--bg-white);
  padding: 16px 20px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}
.header-left {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  margin-right: 16px;
}
.question-indicator {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
  white-space: nowrap;
}
.submit-btn { min-width: 80px; }
.home-btn { min-width: 80px; }
.timer-display {
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  white-space: nowrap;
  margin-right: 16px;
}
.timer-warning {
  color: var(--danger);
  animation: timer-blink 1s infinite;
}
@keyframes timer-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.mode-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}
.mode-study {
  background: var(--primary-light);
  color: var(--primary);
}
.mode-hint {
  background: var(--warning-light, #fdf6ec);
  color: var(--warning);
}
.hint-inline {
  background: var(--danger-light, #fef0f0);
  border: 1px solid var(--danger);
  border-radius: var(--radius-md);
  padding: 16px 20px;
}
.hint-result-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}
.hint-user-answer {
  color: var(--danger);
  font-size: 14px;
  font-weight: 500;
}
.hint-correct-answer {
  color: var(--success);
  font-size: 14px;
  font-weight: 500;
}
.hint-explanation {
  padding: 10px 14px;
  background: var(--bg-white);
  border-radius: var(--radius-sm);
  color: var(--text-regular);
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 12px;
}
.hint-action-row {
  display: flex;
  justify-content: flex-end;
}
.paper-actions {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
.paper-actions .el-button {
  flex: 1;
}
.question-grid {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  box-shadow: var(--shadow-sm);
}
.grid-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
}
.grid-cells {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
  gap: 8px;
}
.grid-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 4px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-color);
  cursor: pointer;
  transition: all 0.2s;
  min-height: 48px;
}
.grid-cell:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}
.cell-number {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
  line-height: 1;
}
.cell-answer {
  font-size: 11px;
  font-weight: 600;
  color: var(--primary);
  line-height: 1.2;
  margin-top: 2px;
  word-break: break-all;
  text-align: center;
}
.cell-current {
  border-color: var(--primary);
  background: var(--primary-light);
  box-shadow: 0 0 0 1px var(--primary);
}
.cell-current .cell-number {
  color: var(--primary);
}
.cell-answered .cell-number {
  color: var(--success);
}
.cell-answered {
  border-color: var(--success);
  background: var(--success-light);
}
@media (max-width: 768px) {
  .paper-header { padding: 12px; }
  .header-left { gap: 8px; }
  .question-indicator { font-size: 14px; }
  .timer-display { font-size: 14px; margin-right: 8px; }
  .grid-cells {
    grid-template-columns: repeat(auto-fill, minmax(48px, 1fr));
    gap: 6px;
  }
  .grid-cell {
    min-height: 42px;
    padding: 4px 2px;
  }
}
</style>
