import guidance from './content/in3050-exam-guidance.json' with { type: 'json' }
import sources from './content/sources.json' with { type: 'json' }
import type { Question } from './model.ts'

export const IN3050_EXAM_GUIDANCE = guidance
const recommendedPaths = new Set(guidance.recommendedPapers.map(paper => paper.path))
const slidePaths = new Set(sources.filter(source => source.courseId === 'IN3050' && source.kind === 'Lecture slides'
  && !/lecture-(14|15)-.*part2/.test(source.path)).map(source => source.path))

export function hasRecommendedPaper(question: Question): boolean {
  return question.courseId === 'IN3050' && Boolean(question.sourceRefs?.some(reference => recommendedPaths.has(reference.path)))
}

/** A personal note or a notebook alone must not be presented as a lecture slide. */
export function hasLectureMaterial(question: Question): boolean {
  return question.courseId === 'IN3050' && Boolean(question.sourceRefs?.some(({ path }) => slidePaths.has(path)))
}

export function isIN3050ExamPreparation(question: Question): boolean {
  if (question.originalExam === 'trial-2025') return false
  return Boolean(question.practiceSet || question.handoutSet || question.reviewedForExam) || hasRecommendedPaper(question) || hasLectureMaterial(question)
}

export function isPriorityOriginal(question: Question): boolean {
  return Boolean(question.instructorOriginal || question.originalExam && hasRecommendedPaper(question))
}

export function getPracticePriority(question: Question): number {
  if (question.courseId !== 'IN3050') return question.examPrep ? 4 : 1
  if (question.practiceSet === 'quiz' || question.handoutSet?.endsWith('-slides') || question.handoutSet === 'sample-2026') return 12
  if (question.practiceSet === 'walkthrough') return 10
  if (question.instructorOriginal) return 8
  if (question.originalExam && hasRecommendedPaper(question)) return 6
  return 1
}

/** Respect the weighted order, but ensure supplements cannot outnumber available
 * priority originals in a shortened ordinary IN3050 session. Topic-only pools and
 * explicit source sets remain usable when too few originals exist. */
export function selectExamPractice(pool: readonly Question[], rankedIds: readonly string[], count: number): string[] {
  const originals = new Set(pool.filter(isPriorityOriginal).map(question => question.id))
  const required = Math.min(originals.size, Math.ceil(count / 2))
  const selected = new Set(rankedIds.slice(0, count))
  let present = [...selected].filter(id => originals.has(id)).length
  for (const id of rankedIds) {
    if (present >= required) break
    if (!originals.has(id) || selected.has(id)) continue
    const replace = [...selected].reverse().find(candidate => !originals.has(candidate))
    if (!replace) break
    selected.delete(replace)
    selected.add(id)
    present++
  }
  return rankedIds.filter(id => selected.has(id))
}
