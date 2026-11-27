import test from 'node:test'
import assert from 'node:assert/strict'
import { QUESTIONS, ALL_QUESTIONS } from '../src/data.ts'
import { getGroupSessionPool, GROUP_SETS } from '../src/groupSession.ts'
import { getPastExamPool, PAST_EXAMS } from '../src/pastExams.ts'
import { createSession, finishSession, getAnswerStatus, getPracticePool, getReviewQuestionIds, shuffleQuestionIds, summarizeSession } from '../src/engine.ts'
import { selectExamPractice, getPracticePriority } from '../src/examGuidance.ts'
import { deckQuestions } from '../src/decks.ts'
import { saveProgress, loadProgress } from '../src/storage.ts'
import type { Deck, Question, SessionMode } from '../src/model.ts'

// Reconstruct the reported pre-review source selection from immutable old IDs.
const historicalPool = () => getGroupSessionPool(QUESTIONS, 'all', true).map(q => q.aiAssessment ? ALL_QUESTIONS.find(old => old.id === q.supersedes)! : q)

const wrong = (q: Question) => {
  const correct = q.correctOptionId.split(',')
  return [...correct.slice(1), q.options.find(option => !correct.includes(option.id))!.id].sort().join(',')
}
function attempt(questions: Question[], correctCount: number, incorrectCount: number, mode: SessionMode = 'practice') {
  const scored = questions.filter(q => !q.unscored)
  const session = createSession({ courseId: questions[0]!.courseId, mode, questionIds: questions.map(q => q.id), durationMinutes: 30 }, 1000)
  session.answers = Object.fromEntries(scored.slice(0, correctCount + incorrectCount).map((q, i) => [q.id, i < correctCount ? q.correctOptionId : wrong(q)]))
  return finishSession(session, 'timeout', 1_801_000)
}

test('the reported 84-question source session scores 10 of 19 valid answers, not 10 of 78', () => {
  const pool = historicalPool()
  assert.equal(pool.length, 84)
  const session = attempt(pool, 10, 9)
  const excluded = pool.find(q => q.unscored)!
  session.answers[excluded.id] = excluded.options[0]!.id
  const before = JSON.stringify(session)
  assert.equal(Object.keys(session.answers).length, 20)
  const score = summarizeSession(session, ALL_QUESTIONS)
  assert.deepEqual({ correct: score.correct, incorrect: score.incorrect, answered: score.answered, total: score.total, unanswered: score.unanswered, unscored: score.unscored, percentage: score.percentage },
    { correct: 10, incorrect: 9, answered: 19, total: 78, unanswered: 59, unscored: 6, percentage: 53 })
  assert.equal(score.topics.reduce((n, topic) => n + topic.total, 0), 19)
  assert(score.topics.every(topic => topic.total === topic.answered && topic.answered > 0))
  for (const topic of score.topics) assert.equal(topic.answered, pool.filter(q => q.topicId === topic.topicId && !q.unscored && Object.hasOwn(session.answers, q.id)).length)
  assert.equal(JSON.stringify(session), before)
})

test('10 of 20 scorable answers gives 50% in both courses and both session modes', () => {
  for (const course of ['IN3050', 'IN3230'] as const) for (const mode of ['practice', 'exam'] as const) {
    const pool = getPracticePool(QUESTIONS, course, []).filter(q => !q.unscored).slice(0, 78)
    const score = summarizeSession(attempt(pool, 10, 10, mode), QUESTIONS)
    assert.equal(score.percentage, 50, `${course}:${mode}`)
    assert.equal(score.incorrect, 10)
    assert.equal(score.answered, 20)
    assert.equal(score.unanswered, pool.length - 20)
  }
})

test('unanswered and unscored items have neutral status and separate practice queues', () => {
  const pool = historicalPool()
  const session = attempt(pool, 1, 1)
  const excluded = pool.find(q => q.unscored)!
  session.answers[excluded.id] = excluded.correctOptionId
  const scored = pool.filter(q => !q.unscored)
  assert.equal(getAnswerStatus(scored[0]!, session.answers[scored[0]!.id]), 'correct')
  assert.equal(getAnswerStatus(scored[1]!, session.answers[scored[1]!.id]), 'incorrect')
  assert.equal(getAnswerStatus(scored[2]!), 'unanswered')
  assert.equal(getAnswerStatus(excluded), 'unscored')
  assert.equal(getAnswerStatus(excluded, excluded.correctOptionId), 'unscored')
  const incorrect = getReviewQuestionIds(session, pool, 'incorrect')
  const unanswered = getReviewQuestionIds(session, pool, 'unanswered')
  assert.deepEqual(incorrect, [scored[1]!.id])
  assert.equal(unanswered.length, scored.length - 2)
  assert(unanswered.every(id => !session.answers[id] && !pool.find(q => q.id === id)!.unscored))
  assert(![...incorrect, ...unanswered].includes(excluded.id))
})

test('empty or exclusively unscored attempts have no topic scores and no errors', () => {
  const pool = historicalPool()
  const session = attempt(pool, 0, 0)
  for (const q of pool.filter(q => q.unscored)) session.answers[q.id] = q.correctOptionId
  const score = summarizeSession(session, pool)
  assert.equal(score.answered, 0)
  assert.equal(score.correct, 0)
  assert.equal(score.incorrect, 0)
  assert.equal(score.unanswered, pool.filter(q => !q.unscored).length)
  assert.deepEqual(score.topics, [])
  assert.equal(getReviewQuestionIds(session, pool, 'incorrect').length, 0)
})

test('saved answers survive reload and use the corrected denominator without a data migration', () => {
  const values = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } })
  const session = attempt(historicalPool(), 10, 10)
  assert(saveProgress({ active: null, history: [session] }))
  const restored = loadProgress(ALL_QUESTIONS).history[0]!
  assert.deepEqual(restored, session)
  assert.equal(summarizeSession(restored, ALL_QUESTIONS).percentage, 50)
})

test('custom-deck scoring ignores the unanswered remainder and retains its answer snapshot', () => {
  const deck: Deck = { id: `deck-${crypto.randomUUID()}`, title: 'A custom set', questions: Array.from({ length: 30 }, (_, i) => ({ id: crypto.randomUUID(), prompt: `Custom question ${i + 1}?`, options: ['Right', 'Wrong'], correctIndex: 0, explanation: '' })) }
  const questions = deckQuestions(deck)
  const session = { ...attempt(questions, 4, 1), deck }
  const score = summarizeSession(session, deckQuestions(session.deck))
  assert.equal(score.percentage, 80)
  assert.equal(score.incorrect, 1)
  assert.equal(score.unanswered, 25)
})

test('every course source set draws a fresh selection and order without losing question IDs', t => {
  let seed = 0x20261126
  t.mock.method(Math, 'random', () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 })
  const sources = [
    ...(['IN3050', 'IN3230'] as const).map(id => getPracticePool(QUESTIONS, id, [])),
    ...GROUP_SETS.map(set => getGroupSessionPool(QUESTIONS, set.id)),
    ...PAST_EXAMS.map(paper => getPastExamPool(QUESTIONS, paper.id)),
  ]
  for (const pool of sources) {
    const ids = pool.map(q => q.id)
    const orders = new Set<string>()
    const subsets = new Set<string>()
    for (let i = 0; i < 12; i++) {
      const session = createSession({ courseId: pool[0]!.courseId, mode: 'practice', questionIds: ids, durationMinutes: null })
      assert.deepEqual(new Set(session.questionIds), new Set(ids))
      assert.deepEqual(ids, pool.map(q => q.id))
      orders.add(session.questionIds.join(','))
      subsets.add(session.questionIds.slice(0, Math.min(5, ids.length - 1)).sort().join(','))
    }
    assert(orders.size > 1, pool[0]!.id)
    assert(subsets.size > 1, pool[0]!.id)
  }
})

test('even an identical shuffle is reordered and question priorities do not freeze display order', t => {
  const ids = ['a', 'b', 'c', 'd']
  t.mock.method(Math, 'random', () => .999999)
  const repeated = shuffleQuestionIds(ids, ids)
  assert.notDeepEqual(repeated, ids)
  assert.deepEqual(new Set(repeated), new Set(ids))
  assert.deepEqual(ids, ['a', 'b', 'c', 'd'])
  assert.deepEqual(shuffleQuestionIds(['only'], ['only']), ['only'])
  assert.deepEqual(shuffleQuestionIds([]), [])
  const pool = getPracticePool(QUESTIONS, 'IN3050', [], 'all', 'prep', 'exam')
  const session = createSession({ courseId: 'IN3050', mode: 'exam', questionIds: pool.map(q => q.id), durationMinutes: null, priority: new Map(pool.map(q => [q.id, getPracticePriority(q)])) })
  const selected = selectExamPractice(pool, session.questionIds, 50)
  const display = shuffleQuestionIds(selected, selected)
  assert.deepEqual(new Set(display), new Set(selected))
  assert.notDeepEqual(display, selected)
})
