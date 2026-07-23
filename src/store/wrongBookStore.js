import { reactive } from 'vue'

const STORAGE_KEY = 'exam-wrong-book'

function loadFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (e) {
    return []
  }
}

function saveToStorage(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (e) {
    console.error('Failed to save wrong book:', e)
  }
}

const examNames = {
  1: '尊界S800产品知识',
  2: '家充桩交付服务',
  3: '尊界S800进阶知识',
}

export const wrongBookStore = reactive({
  items: loadFromStorage(),

  get totalCount() {
    return this.items.length
  },

  getCountByExam(examId) {
    return this.items.filter(item => item.examId === examId).length
  },

  getByExam(examId) {
    if (!examId) return this.items
    return this.items.filter(item => item.examId === examId)
  },

  addWrong({ examId, question, userAnswer }) {
    const record = {
      id: `exam${examId}_q${question.id}_${Date.now()}`,
      examId,
      section: examNames[examId] || `试卷${examId}`,
      questionId: question.id,
      type: question.type,
      stem: question.stem,
      options: question.options,
      correctAnswer: question.answer,
      userAnswer,
      score: question.score,
      explanation: question.explanation,
      wrongTime: Date.now(),
    }
    this.items.push(record)
    saveToStorage(this.items)
  },

  removeItem(id) {
    this.items = this.items.filter(item => item.id !== id)
    saveToStorage(this.items)
  },

  clear() {
    this.items = []
    saveToStorage(this.items)
  }
})
