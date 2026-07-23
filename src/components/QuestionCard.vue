<script setup>
import { computed } from 'vue'
import { examStore } from '../store/examStore'

const props = defineProps({
  question: { type: Object, required: true },
  readonly: { type: Boolean, default: false },
  showResult: { type: Boolean, default: false },
  userAnswer: { type: [String, Array], default: undefined }
})

const emit = defineEmits(['answered'])

const store = examStore

const typeLabel = computed(() => {
  const map = { single: '单选题', multiple: '多选题', judge: '判断题' }
  return map[props.question.type] || props.question.type
})

const typeTagType = computed(() => {
  const map = { single: '', multiple: 'warning', judge: 'info' }
  return map[props.question.type] || ''
})

const currentAnswer = computed(() => {
  if (props.readonly) return props.userAnswer
  return store.answers[props.question.id]
})

function onAnswerChange(val) {
  if (props.readonly) return
  store.setAnswer(props.question.id, val)

  // 提示模式：单选/判断题选完立即校验
  if (store.examMode === 'hint' && props.question.type !== 'multiple') {
    const isCorrect = checkLocalAnswer(props.question, val)
    if (!isCorrect) {
      store.showHint(props.question.id, val, false)
      return // 不 emit，不自动跳转
    } else {
      // 答案改对了，关闭提示
      store.dismissHint()
    }
  }

  // 单选/判断题选中后自动 emit，多选题不自动跳转（需用户手动确认）
  if (props.question.type !== 'multiple') {
    emit('answered')
  }
}

function checkLocalAnswer(question, userAnswer) {
  if (userAnswer === undefined || userAnswer === null) return false
  if (question.type === 'multiple') {
    const userSorted = Array.isArray(userAnswer) ? [...userAnswer].sort() : []
    const correctSorted = [...question.answer].sort()
    return userSorted.length === correctSorted.length &&
      userSorted.every((v, i) => v === correctSorted[i])
  }
  return userAnswer === question.answer
}

function isOptionCorrect(optionKey) {
  const answer = props.question.answer
  if (Array.isArray(answer)) return answer.includes(optionKey)
  return answer === optionKey
}

function isOptionSelectedByUser(optionKey) {
  const answer = props.showResult ? props.userAnswer : currentAnswer.value
  if (Array.isArray(answer)) return answer.includes(optionKey)
  return answer === optionKey
}

function getOptionClass(optionKey) {
  if (!props.showResult) return ''
  const classes = []
  if (isOptionCorrect(optionKey)) classes.push('option-correct')
  if (isOptionSelectedByUser(optionKey) && !isOptionCorrect(optionKey)) classes.push('option-wrong')
  return classes.join(' ')
}
</script>

<template>
  <div class="question-card">
    <div class="question-header">
      <el-tag :type="typeTagType" size="small">{{ typeLabel }}</el-tag>
      <span class="question-score">{{ question.score }}分</span>
    </div>
    <div class="question-stem">{{ question.stem }}</div>
    <div class="question-options">
      <template v-if="question.type === 'multiple'">
        <el-checkbox-group
          :model-value="currentAnswer || []"
          @update:model-value="onAnswerChange"
          :disabled="readonly"
          class="options-group"
        >
          <div
            v-for="opt in question.options"
            :key="opt.key"
            class="option-item"
            :class="getOptionClass(opt.key)"
          >
            <el-checkbox :value="opt.key" :label="opt.key" class="option-checkbox">
              <span class="option-text">{{ opt.key }}. {{ opt.text }}</span>
            </el-checkbox>
          </div>
        </el-checkbox-group>
      </template>
      <template v-else>
        <el-radio-group
          :model-value="currentAnswer"
          @update:model-value="onAnswerChange"
          :disabled="readonly"
          class="options-group"
        >
          <div
            v-for="opt in question.options"
            :key="opt.key"
            class="option-item"
            :class="getOptionClass(opt.key)"
          >
            <el-radio :value="opt.key" class="option-radio">
              <span class="option-text">{{ opt.key === '正确' || opt.key === '错误' ? opt.key : `${opt.key}. ${opt.text}` }}</span>
            </el-radio>
          </div>
        </el-radio-group>
      </template>
    </div>
    <div v-if="showResult && question.explanation" class="question-explanation">
      <div class="explanation-title">💡 解析</div>
      <div class="explanation-content">{{ question.explanation }}</div>
    </div>
  </div>
</template>

<style scoped>
.question-card {
  background: var(--bg-white);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}
.question-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.question-score {
  color: var(--text-secondary);
  font-size: 14px;
}
.question-stem {
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-primary);
  margin-bottom: 20px;
  font-weight: 500;
}
.options-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
  text-align: left;
}
.options-group :deep(.el-radio),
.options-group :deep(.el-checkbox) {
  justify-content: flex-start;
  text-align: left;
  width: 100%;
  margin-right: 0;
}
.options-group :deep(.el-radio__label),
.options-group :deep(.el-checkbox__label) {
  text-align: left;
  flex: 1;
}
.option-item {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  transition: all 0.2s;
}
.option-item:hover:not(.option-correct):not(.option-wrong) {
  background: var(--bg-color);
}
.option-correct {
  background: var(--success-light);
  border-color: var(--success);
}
.option-wrong {
  background: var(--danger-light);
  border-color: var(--danger);
}
.option-text {
  font-size: 15px;
  line-height: 1.5;
}
.question-explanation {
  margin-top: 20px;
  padding: 16px;
  background: var(--primary-light);
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--primary);
}
.explanation-title {
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 8px;
  font-size: 14px;
}
.explanation-content {
  color: var(--text-regular);
  font-size: 14px;
  line-height: 1.6;
}
@media (max-width: 768px) {
  .question-card { padding: 16px; }
  .question-stem { font-size: 15px; }
  .option-text { font-size: 14px; }
}
</style>
