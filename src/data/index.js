import exam1 from './exam1.json'
import exam2 from './exam2.json'
import exam3 from './exam3.json'

export const exams = [exam1, exam2, exam3]

export function getExamById(id) {
  return exams.find(e => e.meta.id === id)
}
