import type { Question } from './model.ts'

export const GROUP_SETS = [
  { id: 'sample-2026', label: 'Lecture sample questions (2026)', count: 20 },
  { id: 'evaluation-slides', label: 'Evaluation lecture questions', count: 3 },
  { id: 'regularization-slides', label: 'Regularization lecture questions', count: 5 },
  { id: 'unsupervised-slides', label: 'Unsupervised learning lecture questions', count: 8 },
  { id: 'quiz', label: 'Practice quiz', count: 18 },
  { id: 'walkthrough', label: 'Exam walkthrough', count: 6 },
  { id: 'unsupervised-checks', label: 'Unsupervised group checks', count: 16 },
  { id: 'regularization-checks', label: 'Regularization notebook checks', count: 9 },
] as const
export type GroupSelection = 'all' | typeof GROUP_SETS[number]['id']
export function getGroupSessionPool(questions: readonly Question[], selection: GroupSelection, currentTopicsOnly = false): Question[] {
  return questions.filter(question => question.courseId === 'IN3050' && !question.retired && !question.isDemo && question.instructorOriginal
    && GROUP_SETS.some(set => (question.practiceSet ?? question.handoutSet) === set.id && (selection === 'all' || selection === set.id))
    && (!currentTopicsOnly || !question.historicalOnly))
}
export function groupSelectionLabel(selection: GroupSelection): string {
  return GROUP_SETS.find(set => set.id === selection)?.label ?? 'Course questions'
}
