import { reactive, computed } from 'vue'
import { wrongBookStore } from './wrongBookStore'

// 初始化暗黑模式
const savedDarkMode = localStorage.getItem('exam-dark-mode')
const initialDarkMode = savedDarkMode === 'true'
if (initialDarkMode) {
  document.documentElement.classList.add('dark')
}

const EXAM_DURATION = 40 * 60 // 40分钟，单位秒

export const examStore = reactive({
  currentView: 'home', // home | exam | result | wrongBook
  examId: null,
  questions: [],
  currentIndex: 0,
  answers: {},         // { [questionId]: userAnswer }
  submitted: false,
  results: null,       // { questions: [{q, userAnswer, isCorrect, earnedScore}], totalScore, maxScore, correctCount, wrongCount }

  // 主题模式
  darkMode: initialDarkMode,

  // 考试模式: 'standard' | 'study' | 'hint'
  examMode: 'standard',

  // 考试倒计时（单位：秒）
  remainingTime: EXAM_DURATION,
  timerId: null,

  // 提示模式状态
  hintState: {
    showing: false,
    questionId: null,
    userAnswer: null,
    isCorrect: null,
  },

  toggleDarkMode() {
    this.darkMode = !this.darkMode
    if (this.darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('exam-dark-mode', String(this.darkMode))
  },

  setExamMode(mode) {
    this.examMode = mode
  },

  showHint(questionId, userAnswer, isCorrect) {
    this.hintState = {
      showing: true,
      questionId,
      userAnswer,
      isCorrect,
    }
  },

  dismissHint() {
    this.hintState = {
      showing: false,
      questionId: null,
      userAnswer: null,
      isCorrect: null,
    }
  },

  startExam(exam, mode = 'standard') {
    this.examId = exam.meta.id
    this.questions = exam.questions
    this.currentIndex = 0
    this.answers = {}
    this.submitted = false
    this.results = null
    this.examMode = mode
    this.hintState = { showing: false, questionId: null, userAnswer: null, isCorrect: null }
    this.currentView = 'exam'
    this.startTimer()
  },

  startTimer() {
    this.stopTimer()
    this.remainingTime = EXAM_DURATION
    this.timerId = setInterval(() => {
      if (this.remainingTime <= 0) {
        this.stopTimer()
        this.submitExam()
        return
      }
      this.remainingTime--
    }, 1000)
  },

  stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  },

  setAnswer(questionId, answer) {
    this.answers[questionId] = answer
  },

  prevQuestion() {
    if (this.currentIndex > 0) this.currentIndex--
  },

  nextQuestion() {
    if (this.currentIndex < this.questions.length - 1) this.currentIndex++
  },

  goToQuestion(index) {
    if (index >= 0 && index < this.questions.length) this.currentIndex = index
  },

  getUnansweredCount() {
    return this.questions.filter(q => this.answers[q.id] === undefined).length
  },

  submitExam() {
    const questions = this.questions.map(q => {
      const userAnswer = this.answers[q.id]
      const isCorrect = checkAnswer(q, userAnswer)
      const earnedScore = isCorrect ? q.score : 0
      return { q, userAnswer, isCorrect, earnedScore }
    })

    const totalScore = questions.reduce((sum, item) => sum + item.earnedScore, 0)
    const maxScore = this.questions.reduce((sum, q) => sum + q.score, 0)
    const correctCount = questions.filter(item => item.isCorrect).length
    const wrongCount = questions.filter(item => !item.isCorrect && item.userAnswer !== undefined).length

    this.results = { questions, totalScore, maxScore, correctCount, wrongCount }
    this.submitted = true

    this.stopTimer()

    // 将错题写入错题本（仅已作答但答错的题）
    const wrongItems = questions.filter(item => !item.isCorrect && item.userAnswer !== undefined)
    wrongItems.forEach(item => {
      wrongBookStore.addWrong({
        examId: this.examId,
        question: item.q,
        userAnswer: item.userAnswer,
      })
    })

    this.currentView = 'result'
  },

  resetExam() {
    this.currentIndex = 0
    this.answers = {}
    this.submitted = false
    this.results = null
    this.currentView = 'exam'
  },

  goHome() {
    this.stopTimer()
    this.currentView = 'home'
    this.results = null
  },

  goToWrongBook() {
    this.currentView = 'wrongBook'
  }
})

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
