<script setup>
import { ref, computed } from 'vue'
import { wrongBookStore } from '../store/wrongBookStore'
import { examStore } from '../store/examStore'
import { getExamById } from '../data'
import QuestionCard from '../components/QuestionCard.vue'

const store = wrongBookStore
const examS = examStore

const currentFilter = ref(null) // null = 全部
const expandedId = ref(null)
const reviewItem = ref(null) // 重新作答的item
const reviewAnswer = ref(null)

const filters = [
  { id: null, label: '全部' },
  { id: 1, label: '尊界S800' },
  { id: 2, label: '家充桩' },
  { id: 3, label: '尊界S800进阶' },
]

const filteredItems = computed(() => store.getByExam(currentFilter.value))

const typeLabel = (type) => {
  const map = { single: '单选', multiple: '多选', judge: '判断' }
  return map[type] || type
}

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function startReview(item) {
  reviewItem.value = item
  reviewAnswer.value = null
}

function submitReview() {
  reviewItem.value = null
  reviewAnswer.value = null
}

function cancelReview() {
  reviewItem.value = null
  reviewAnswer.value = null
}

function goHome() {
  examS.goHome()
}

function formatDate(ts) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

function isReviewCorrect(optionKey) {
  const answer = reviewItem.value.correctAnswer
  if (Array.isArray(answer)) return answer.includes(optionKey)
  return answer === optionKey
}

function isReviewSelected(optionKey) {
  const answer = reviewAnswer.value
  if (Array.isArray(answer)) return answer.includes(optionKey)
  return answer === optionKey
}

function getReviewClass(optionKey) {
  if (reviewAnswer.value === null) return ''
  const classes = []
  if (isReviewCorrect(optionKey)) classes.push('option-correct')
  if (isReviewSelected(optionKey) && !isReviewCorrect(optionKey)) classes.push('option-wrong')
  return classes.join(' ')
}

const reviewIsCorrect = computed(() => {
  if (reviewAnswer.value === null) return null
  const item = reviewItem.value
  const answer = item.correctAnswer
  const user = reviewAnswer.value
  if (Array.isArray(answer)) {
    const u = Array.isArray(user) ? [...user].sort() : []
    const a = [...answer].sort()
    return u.length === a.length && u.every((v, i) => v === a[i])
  }
  return user === answer
})
</script>

<template>
  <div class="wrong-book">
    <div class="page-header">
      <div class="header-title">
        <h1>📘 错题本</h1>
        <p>共 {{ store.totalCount }} 道错题</p>
      </div>
      <el-button @click="goHome" class="home-btn">返回首页</el-button>
    </div>

    <div class="filter-bar">
      <el-button
        v-for="f in filters"
        :key="f.id"
        :type="currentFilter === f.id ? 'primary' : 'default'"
        @click="currentFilter = f.id"
        size="small"
      >
        {{ f.label }}
        <span v-if="f.id !== null" class="filter-count">({{ store.getCountByExam(f.id) }})</span>
      </el-button>
    </div>

    <div v-if="reviewItem" class="review-dialog">
      <div class="review-card">
        <div class="review-header">
          <el-tag size="small">{{ reviewItem.section }}</el-tag>
          <el-tag :type="reviewItem.type === 'single' ? '' : reviewItem.type === 'multiple' ? 'warning' : 'info'" size="small">
            {{ typeLabel(reviewItem.type) }}
          </el-tag>
        </div>
        <div class="review-stem">{{ reviewItem.stem }}</div>
        <div class="review-options">
          <template v-if="reviewItem.type === 'multiple'">
            <el-checkbox-group v-model="reviewAnswer">
              <div v-for="opt in reviewItem.options" :key="opt.key" class="option-item" :class="getReviewClass(opt.key)">
                <el-checkbox :value="opt.key" :label="opt.key">
                  <span class="option-text">{{ opt.key }}. {{ opt.text }}</span>
                </el-checkbox>
              </div>
            </el-checkbox-group>
          </template>
          <template v-else>
            <el-radio-group v-model="reviewAnswer">
              <div v-for="opt in reviewItem.options" :key="opt.key" class="option-item" :class="getReviewClass(opt.key)">
                <el-radio :value="opt.key">
                  <span class="option-text">{{ opt.key === '正确' || opt.key === '错误' ? opt.key : `${opt.key}. ${opt.text}` }}</span>
                </el-radio>
              </div>
            </el-radio-group>
          </template>
        </div>
        <div v-if="reviewAnswer !== null" class="review-result" :class="reviewIsCorrect ? 'review-correct' : 'review-wrong'">
          <template v-if="reviewIsCorrect">✓ 回答正确</template>
          <template v-else>
            ✗ 回答错误 | 正确答案: {{ Array.isArray(reviewItem.correctAnswer) ? reviewItem.correctAnswer.join('、') : reviewItem.correctAnswer }}
          </template>
        </div>
        <div v-if="reviewAnswer !== null && reviewItem.explanation" class="review-explanation">
          💡 {{ reviewItem.explanation }}
        </div>
        <div class="review-actions">
          <el-button v-if="reviewAnswer === null" type="primary" disabled>请选择答案</el-button>
          <el-button v-else @click="cancelReview">完成</el-button>
        </div>
      </div>
    </div>

    <div v-else-if="filteredItems.length === 0" class="empty-state">
      <div class="empty-icon">🎉</div>
      <p class="empty-text">暂无错题，继续保持！</p>
      <el-button type="primary" @click="goHome">返回首页</el-button>
    </div>

    <div v-else class="wrong-list">
      <div
        v-for="item in filteredItems"
        :key="item.id"
        class="wrong-card"
      >
        <div class="wrong-card-header">
          <el-tag size="small">{{ item.section }}</el-tag>
          <el-tag :type="item.type === 'single' ? '' : item.type === 'multiple' ? 'warning' : 'info'" size="small">
            {{ typeLabel(item.type) }}
          </el-tag>
          <span class="wrong-score">{{ item.score }}分</span>
          <span class="wrong-time">{{ formatDate(item.wrongTime) }}</span>
        </div>
        <div class="wrong-stem">{{ item.stem }}</div>
        <div class="wrong-answers">
          <span class="user-answer">你的答案: <strong>{{ Array.isArray(item.userAnswer) ? item.userAnswer.join('、') : item.userAnswer }}</strong></span>
          <span class="correct-answer">正确答案: <strong>{{ Array.isArray(item.correctAnswer) ? item.correctAnswer.join('、') : item.correctAnswer }}</strong></span>
        </div>
        <div class="wrong-actions">
          <el-button size="small" @click="toggleExpand(item.id)">
            {{ expandedId === item.id ? '收起' : '查看详情' }}
          </el-button>
          <el-button size="small" type="primary" @click="startReview(item)">重新作答</el-button>
        </div>
        <div v-if="expandedId === item.id" class="wrong-detail">
          <QuestionCard
            :question="{ ...item, id: item.id + '_detail' }"
            :readonly="true"
            :show-result="true"
            :user-answer="item.userAnswer"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wrong-book { padding: 20px 0; }
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.header-title {
  flex: 1;
}
.header-title h1 {
  margin-bottom: 4px;
}
.header-title p {
  color: var(--text-secondary);
  font-size: 14px;
}
.home-btn {
  flex-shrink: 0;
}
.filter-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.filter-count {
  margin-left: 4px;
  color: var(--text-secondary);
  font-size: 12px;
}
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: var(--bg-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}
.empty-icon { font-size: 64px; margin-bottom: 16px; }
.empty-text {
  font-size: 18px;
  color: var(--text-regular);
  margin-bottom: 20px;
}
.wrong-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.wrong-card {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  box-shadow: var(--shadow-sm);
  border-left: 4px solid var(--danger);
}
.wrong-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.wrong-score {
  color: var(--text-secondary);
  font-size: 13px;
}
.wrong-time {
  margin-left: auto;
  color: var(--text-secondary);
  font-size: 12px;
}
.wrong-stem {
  font-size: 15px;
  line-height: 1.5;
  color: var(--text-primary);
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.wrong-answers {
  display: flex;
  gap: 20px;
  font-size: 14px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.user-answer { color: var(--danger); }
.correct-answer { color: var(--success); }
.wrong-actions {
  display: flex;
  gap: 8px;
}
.wrong-detail {
  margin-top: 12px;
}
.review-dialog {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-md);
}
.review-header {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.review-stem {
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 20px;
  font-weight: 500;
}
.review-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}
.review-options .option-item {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  transition: all 0.2s;
}
.review-options .option-correct {
  background: var(--success-light);
  border-color: var(--success);
}
.review-options .option-wrong {
  background: var(--danger-light);
  border-color: var(--danger);
}
.option-text {
  font-size: 15px;
}
.review-result {
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  font-weight: 500;
  margin-bottom: 12px;
}
.review-correct {
  background: var(--success-light);
  color: var(--success);
}
.review-wrong {
  background: var(--danger-light);
  color: var(--danger);
}
.review-explanation {
  padding: 12px 16px;
  background: var(--primary-light);
  border-radius: var(--radius-sm);
  color: var(--text-regular);
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 12px;
}
.review-actions {
  display: flex;
  justify-content: flex-end;
}
@media (max-width: 768px) {
  .wrong-time { margin-left: 0; }
  .wrong-answers { flex-direction: column; gap: 4px; }
}
</style>
