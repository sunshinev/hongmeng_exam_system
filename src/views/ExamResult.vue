<script setup>
import { computed } from 'vue'
import { examStore } from '../store/examStore'
import QuestionCard from '../components/QuestionCard.vue'

const store = examStore
const results = computed(() => store.results)

const accuracy = computed(() => {
  if (!results.value) return 0
  return Math.round((results.value.correctCount / results.value.questions.length) * 100)
})

function handleRetry() {
  store.resetExam()
}

function handleHome() {
  store.goHome()
}
</script>

<template>
  <div class="exam-result" v-if="results">
    <div class="result-summary">
      <div class="summary-title">🎉 考试完成</div>
      <div class="summary-score">
        <span class="score-number">{{ results.totalScore }}</span>
        <span class="score-divider">/</span>
        <span class="score-total">{{ results.maxScore }}</span>
      </div>
      <div class="summary-stats">
        <div class="stat-item">
          <div class="stat-label">正确率</div>
          <div class="stat-value">{{ accuracy }}%</div>
        </div>
        <div class="stat-item stat-correct">
          <div class="stat-label">正确</div>
          <div class="stat-value">{{ results.correctCount }}题</div>
        </div>
        <div class="stat-item stat-wrong">
          <div class="stat-label">错误</div>
          <div class="stat-value">{{ results.wrongCount }}题</div>
        </div>
      </div>
      <div class="summary-actions">
        <el-button type="primary" @click="handleRetry">重新作答</el-button>
        <el-button @click="handleHome">返回首页</el-button>
      </div>
    </div>

    <div class="result-list">
      <div class="result-list-header">
        <h3>答题详情</h3>
      </div>
      <div
        v-for="(item, idx) in results.questions"
        :key="item.q.id"
        class="result-item"
        :class="{ 'result-wrong': !item.isCorrect }"
      >
        <div class="result-item-header">
          <span class="result-indicator" :class="item.isCorrect ? 'indicator-correct' : 'indicator-wrong'">
            {{ item.isCorrect ? '✓' : '✗' }}
          </span>
          <span class="result-index">第{{ idx + 1 }}题</span>
          <span class="result-score">
            <template v-if="item.isCorrect">+{{ item.earnedScore }}分</template>
            <template v-else>0分</template>
          </span>
          <span class="result-answer-info">
            <span class="user-answer">你的答案: {{ Array.isArray(item.userAnswer) ? item.userAnswer.join('、') : (item.userAnswer || '未作答') }}</span>
            <span v-if="!item.isCorrect" class="correct-answer">正确答案: {{ Array.isArray(item.q.answer) ? item.q.answer.join('、') : item.q.answer }}</span>
          </span>
        </div>
        <div class="result-question-body">
          <QuestionCard
            :question="item.q"
            :readonly="true"
            :show-result="true"
            :user-answer="item.userAnswer"
          />
        </div>
      </div>
    </div>

    <div class="result-footer">
      💡 解析仅供参考，以官方教材为准
    </div>
  </div>
</template>

<style scoped>
.exam-result {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.result-summary {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 32px 24px;
  text-align: center;
  box-shadow: var(--shadow-md);
}
.summary-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 16px;
}
.summary-score {
  margin-bottom: 20px;
}
.score-number {
  font-size: 48px;
  font-weight: 700;
  color: var(--primary);
}
.score-divider {
  font-size: 24px;
  color: var(--text-secondary);
  margin: 0 4px;
}
.score-total {
  font-size: 24px;
  color: var(--text-secondary);
}
.summary-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 24px;
}
.stat-item { text-align: center; }
.stat-label {
  color: var(--text-secondary);
  font-size: 13px;
  margin-bottom: 4px;
}
.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}
.stat-correct .stat-value { color: var(--success); }
.stat-wrong .stat-value { color: var(--danger); }
.summary-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
.result-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.result-list-header h3 {
  font-size: 18px;
  padding: 0 4px;
}
.result-item {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  box-shadow: var(--shadow-sm);
  border-left: 4px solid var(--success);
}
.result-wrong {
  border-left-color: var(--danger);
}
.result-item-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.result-indicator {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}
.indicator-correct { background: var(--success); }
.indicator-wrong { background: var(--danger); }
.result-index {
  font-weight: 600;
  color: var(--text-primary);
}
.result-score {
  color: var(--text-secondary);
  font-size: 14px;
}
.result-answer-info {
  margin-left: auto;
  display: flex;
  gap: 16px;
  font-size: 14px;
}
.user-answer { color: var(--text-regular); }
.correct-answer { color: var(--success); font-weight: 500; }
.result-question-body { margin-top: 8px; }
.result-footer {
  text-align: center;
  color: var(--text-secondary);
  font-size: 13px;
  padding: 16px 0;
}
@media (max-width: 768px) {
  .summary-stats { gap: 20px; }
  .score-number { font-size: 36px; }
  .result-answer-info { margin-left: 0; }
}
</style>
