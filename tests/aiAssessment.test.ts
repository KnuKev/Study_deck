import test from 'node:test'
import assert from 'node:assert/strict'
import { QUESTIONS, ALL_QUESTIONS, QUESTION_INDEX } from '../src/data.ts'
import { answerQuestion, createSession, getAnswerStatus, getOrderedOptions, getPracticePool, isValidAnswer, summarizeSession } from '../src/engine.ts'
import { loadProgress, saveProgress } from '../src/storage.ts'
import { getGroupSessionPool } from '../src/groupSession.ts'
import { getPastExamPool } from '../src/pastExams.ts'
import previous from './fixtures/pre-ai-assessment-scoring.json' with { type: 'json' }

const reviewed = QUESTIONS.filter(q => q.aiAssessment)
const fields = ['prompt', 'options', 'correctOptionId', 'type', 'unscored', 'code', 'promptAfterCode', 'table'] as const

test('all 16 formerly unscored originals have distinct, scored AI-assessed successors', () => {
  assert.equal(reviewed.length, 16)
  assert.equal(QUESTIONS.filter(q => q.unscored).length, 0)
  assert.equal(previous.length, reviewed.length)
  for (const fixture of previous) {
    const old = QUESTION_INDEX.get(fixture.id)!
    assert(old.retired && old.unscored, fixture.id)
    assert.deepEqual(Object.fromEntries(fields.filter(k => Object.hasOwn(old, k)).map(k => [k, old[k]])), fixture.scoringRecord, fixture.id)
    const q = reviewed.find(q => q.supersedes === old.id)!
    assert(q && q.id !== old.id && !q.retired && !q.unscored, fixture.id)
    assert(q.aiAssessment!.note.startsWith('AI selects'), q.id)
    assert.deepEqual(q.sourceRefs, old.sourceRefs, q.id)
    assert(q.sourceIssue && q.explanation.length > 80, q.id)
    if (q.prompt !== old.prompt || JSON.stringify(q.options) !== JSON.stringify(old.options)) assert(q.aiAssessment!.changes, q.id)
    assert(isValidAnswer(q, q.correctOptionId), q.id)
    assert.deepEqual(getOrderedOptions(q, 'one'), q.options)
    const session = createSession({ courseId: q.courseId, mode: 'practice', questionIds: [q.id], durationMinutes: null }, 1000)
    const answered = answerQuestion(session, q.id, q.correctOptionId, ALL_QUESTIONS, 2000)
    const score = summarizeSession(answered, ALL_QUESTIONS, 3000)
    assert.equal(score.correct, 1, q.id)
    assert.equal(score.answered, 1, q.id)
    assert.equal(score.unscored, 0, q.id)
    assert.equal(score.percentage, 100, q.id)
    const correct = q.correctOptionId.split(',')
    const wrong = [...correct.slice(1), q.options.find(o => !correct.includes(o.id))!.id].sort().join(',')
    assert.equal(getAnswerStatus(q, wrong), 'incorrect', q.id)
  }
})

test('reviewed items remain in their source sets and are available in ordinary practice', () => {
  const course = getGroupSessionPool(QUESTIONS, 'all')
  const papers = getPastExamPool(QUESTIONS, 'all')
  const bank = getPracticePool(QUESTIONS, 'IN3050', [])
  for (const q of reviewed) {
    assert((q.instructorOriginal ? course : papers).some(item => item.id === q.id), q.id)
    if (!q.trial2025) assert(bank.some(item => item.id === q.id || item.practiceKey === q.practiceKey), q.id)
  }
  assert.equal(course.filter(q => q.aiAssessment).length, 6)
  assert.equal(papers.filter(q => q.aiAssessment).length, 10)
})

test('numeric and code corrections reflect the actual displayed task', () => {
  const successor = (id: string) => reviewed.find(q => q.supersedes === id)!
  const evaluation = successor('in3050-course-evaluation-slides-55')
  assert.equal(evaluation.correctOptionId, 'e')
  assert.equal(40 / (40 + 10), .8)
  assert.equal((40 / (40 + 20)).toFixed(2), '0.67')
  const ridge = successor('in3050-original-final-2025-1-al-reviewed-2026')
  assert.match(ridge.prompt, /λ times/)
  assert.equal(Number(ridge.options.find(o => o.id === ridge.correctOptionId)!.text), .5 * (2 ** 2 + (-1) ** 2 + 3 ** 2))
  const sharing = successor('in3050-original-final-2024-32')
  assert.match(sharing.prompt, /distance 1/)
  assert.equal(Number(sharing.options.find(o => o.id === sharing.correctOptionId)!.text), 8 / (1 + (1 - 1 / 2) * 2))
  const pca = successor('in3050-original-final-2025-2-c')
  assert.equal(pca.options.find(o => o.id === pca.correctOptionId)!.text, 'Y = X - X.mean(axis=0)')
  for (const q of reviewed.filter(q => q.supersedes?.endsWith('sample-2026-13') || q.supersedes?.endsWith('final-2025-2-a'))) {
    assert.equal(q.options.find(o => o.id === q.correctOptionId)!.text, '-np.mean(np.sum(T * np.log(Y), axis=1))')
  }
  const subset = successor('in3050-original-final-2024-2')
  assert.equal(subset.type, 'multi')
  assert.equal(subset.correctOptionId, 'b,d')
  assert(!isValidAnswer(subset, 'd'))
})

test('old unscored attempts keep their answers and status when loaded after the review', () => {
  const values = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } })
  const ids = previous.map(q => q.id)
  const base = createSession({ courseId: 'IN3050', mode: 'practice', questionIds: ids, durationMinutes: null }, 1000)
  const history = { ...base, finishedAt: 2000, endReason: 'manual' as const, answers: Object.fromEntries(ids.map(id => [id, QUESTION_INDEX.get(id)!.correctOptionId])) }
  const active = { ...base, id: 'old-active', answers: { [ids[0]!]: QUESTION_INDEX.get(ids[0]!)!.correctOptionId } }
  assert(saveProgress({ active, history: [history] }))
  const restored = loadProgress(ALL_QUESTIONS)
  assert.deepEqual(restored, { active, history: [history] })
  const score = summarizeSession(restored.history[0]!, ALL_QUESTIONS)
  assert.equal(score.unscored, 16)
  assert.equal(score.answered, 0)
})
