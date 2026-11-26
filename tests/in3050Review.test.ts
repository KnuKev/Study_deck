import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { ALL_QUESTIONS, COURSES, QUESTIONS, QUESTION_INDEX, SOURCE_INDEX } from '../src/data.ts'
import { createSession, getOrderedOptions, getPracticePool, summarizeSession } from '../src/engine.ts'
import { getPracticePriority, hasLectureMaterial, isPriorityOriginal, selectExamPractice } from '../src/examGuidance.ts'
import { GROUP_SETS, getGroupSessionPool } from '../src/groupSession.ts'
import previous from './fixtures/in3050-previous-scoring.json' with { type: 'json' }
import distributed from './fixtures/distributed-questions.json' with { type: 'json' }
import inventory from '../docs/in3050-resource-inventory.json' with { type: 'json' }
import type { Question } from '../src/model.ts'

const scoringFields = ['prompt', 'options', 'correctOptionId', 'type', 'unscored', 'code', 'promptAfterCode', 'table'] as const
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b, 'en')).map(([key, item]) => [key, sorted(item)]))
  return value
}

test('every prior IN3050 question retains its original scoring record for saved sessions', () => {
  assert.equal(previous.length, 501)
  for (const item of previous) {
    const question = QUESTION_INDEX.get(item.id)!
    assert(question, item.id)
    const record = Object.fromEntries(scoringFields.filter(key => Object.hasOwn(question, key)).map(key => [key, question[key]]))
    assert.equal(createHash('sha256').update(JSON.stringify(sorted(record))).digest('hex'), item.scoringSha256, item.id)
  }
  // A corrected source issue must not silently re-score an old session.
  const old = QUESTION_INDEX.get('in3050-original-final-2025-1-al')!
  const reviewed = QUESTIONS.find(q => q.supersedes === old.id)!
  assert(old.retired && !old.unscored && reviewed.unscored)
  const session = { ...createSession({ courseId: 'IN3050', mode: 'practice', questionIds: [old.id], durationMinutes: null }, 1000), answers: { [old.id]: old.correctOptionId } }
  assert.equal(summarizeSession(session, ALL_QUESTIONS, 2000).percentage, 100)
  assert.equal(summarizeSession({ ...session, questionIds: [reviewed.id] }, ALL_QUESTIONS, 2000).total, 0)
})

test('all 61 newly transcribed course questions preserve their reviewed source options and order', () => {
  assert.equal(distributed.length, 61)
  for (const fixture of distributed) {
    const q = QUESTIONS.find(q => q.id === fixture.id)!
    assert(q?.instructorOriginal && q.handoutSet, fixture.id)
    assert.equal(q.prompt, fixture.prompt)
    assert.deepEqual(q.options, fixture.options)
    assert.equal(q.correctOptionId, fixture.correctOptionId)
    assert.deepEqual(q.sourceRefs, fixture.sourceRefs)
    assert.deepEqual(getOrderedOptions(q, 'any-session'), fixture.options)
  }
  for (const set of GROUP_SETS) assert.equal(getGroupSessionPool(QUESTIONS, set.id).length, set.count, set.id)
})

test('flawed originals are explained and excluded from standard practice scoring', () => {
  const ids = [
    'in3050-course-sample-2026-01', 'in3050-course-sample-2026-11', 'in3050-course-sample-2026-13',
    'in3050-course-evaluation-slides-55', 'in3050-course-unsupervised-slides-45', 'in3050-course-unsupervised-checks-04',
    'in3050-original-final-2025-1-al-reviewed-2026', 'in3050-original-final-2025-1-an-reviewed-2026', 'in3050-original-final-2024-46-reviewed-2026',
  ]
  const ordinary = getPracticePool(QUESTIONS, 'IN3050', [])
  for (const id of ids) {
    const q = QUESTION_INDEX.get(id)!
    assert(q.unscored && q.sourceIssue && q.explanation.length > 80, id)
    assert(!ordinary.some(item => item.id === id), id)
    const session = { ...createSession({ courseId: 'IN3050', mode: 'practice', questionIds: [id], durationMinutes: null }, 1000), answers: { [id]: q.correctOptionId } }
    assert.equal(summarizeSession(session, ALL_QUESTIONS, 2000).total, 0, id)
  }
  const continuous = QUESTION_INDEX.get('in3050-course-sample-2026-02')!
  assert.equal(continuous.correctOptionId, 'c')
  assert(!continuous.unscored && continuous.sourceIssue)
  assert.match(continuous.options[2]!.text, /vary continuously/)
  // λ/2 with λ=.5 and feature weights [2,-1,3] is 3.5, excluding the bias.
  const ridge = QUESTION_INDEX.get('in3050-course-regularization-slides-46')!
  assert.equal(Number(ridge.options.find(o => o.id === ridge.correctOptionId)!.text), .5 / 2 * (4 + 1 + 9))
})

test('standard exam practice favors course originals, then recommended papers, then authored supplements', () => {
  const pool = getPracticePool(QUESTIONS, 'IN3050', [], 'all', 'prep', 'exam')
  const original = pool.find(q => q.handoutSet === 'sample-2026')!
  const paper = pool.find(q => q.originalExam === 'final-2025')!
  const supplement = pool.find(q => q.reviewedForExam)!
  assert(getPracticePriority(original) > getPracticePriority(paper))
  assert(getPracticePriority(paper) > getPracticePriority(supplement))
  const adversarial = [...pool.filter(q => !isPriorityOriginal(q)), ...pool.filter(isPriorityOriginal)].map(q => q.id)
  const chosen = selectExamPractice(pool, adversarial, 50)
  assert.equal(chosen.length, 50)
  assert.equal(new Set(chosen).size, 50)
  assert(chosen.filter(id => isPriorityOriginal(QUESTION_INDEX.get(id)!)).length >= 25)
  const supplementalOnly = pool.filter(q => q.reviewedForExam)
  assert.equal(selectExamPractice(supplementalOnly, supplementalOnly.map(q => q.id), 5).length, 5)
  assert(pool.every(q => q.type !== 'boolean' && !q.unscored && !q.historicalOnly))
  assert.equal(new Set(pool.map(q => q.practiceKey ?? q.id)).size, pool.length)
})

test('source filters distinguish instructor originals from authored slide questions', () => {
  assert(getPracticePool(QUESTIONS, 'IN3050', [], 'all', 'distributed').every(q => q.instructorOriginal))
  assert(getPracticePool(QUESTIONS, 'IN3050', [], 'all', 'past').every(q => q.originalExam && !q.trial2025))
  assert(getPracticePool(QUESTIONS, 'IN3050', [], 'all', 'supplementary').every(q => q.reviewedForExam && !q.instructorOriginal && !q.originalExam))
  assert(QUESTIONS.filter(q => q.courseId === 'IN3050' && !q.instructorOriginal && !q.originalExam).every(q => q.reviewedForExam && q.sourceRefs?.length))
  const noteOnly = { ...QUESTIONS[0]!, sourceRefs: [{ path: 'IN3050/personal_notes/Forelesning/Unsupervised learning.docx', location: 'Notes' }] } as Question
  assert.equal(hasLectureMaterial(noteOnly), false)
  assert.equal(hasLectureMaterial({ ...noteOnly, sourceRefs: [{ path: 'IN3050/Slides/lecture-14-philosophy-ethics-and-the-history-of-ai-and-machine-learning_part2_2026.pdf', location: 'PDF page 1' }] }), false)
})

test('included AI concepts stay available while specific Part 2 material remains outside standard scope', () => {
  const current = getPracticePool(QUESTIONS, 'IN3050', [])
  assert(current.some(q => q.topicId === 'ai-context-history'))
  assert(current.some(q => q.id === 'in3050-original-final-2025-1-ap' || q.practiceKey === QUESTION_INDEX.get('in3050-original-final-2025-1-ap')!.practiceKey))
  for (const id of ['in3050-original-final-2024-49', 'in3050-original-trial-2025-34', 'in3050-original-trial-2025-35']) assert(!QUESTION_INDEX.get(id)!.historicalOnly, id)
  assert(!current.some(q => q.id === 'in3050-original-final-2025-1-av'))
  assert(QUESTION_INDEX.has('in3050-original-final-2025-1-av'))
  assert(COURSES.find(c => c.id === 'IN3050')!.topics.find(t => t.id === 'ai-logistic-regression')!.description.includes('not been supplied'))
})

test('new and reviewed material has concrete source locations within the inventoried documents', () => {
  const index = new Map(inventory.map(item => [item.path, item]))
  const reviewed = QUESTIONS.filter(q => q.handoutSet || q.reviewedForExam || q.practiceSet)
  for (const q of reviewed) for (const reference of q.sourceRefs ?? []) {
    const file = index.get(reference.path)
    assert(file, `${q.id}: ${reference.path}`)
    assert.equal(SOURCE_INDEX.get(reference.path)?.sha256, file.sha256)
    if (reference.path.endsWith('.pdf')) {
      assert.match(reference.location, /(?:PDF )?pages? \d+/i, q.id)
      const page = Number(reference.location.match(/(?:PDF )?pages? (\d+)/i)![1])
      assert(page > 0 && 'pages' in file && page <= file.pages!, q.id)
    }
    if (reference.path.endsWith('.ipynb')) {
      assert.match(reference.location, /cells? \d+.*1-based/, `${q.id}: ${reference.location}`)
      const cell = Number(reference.location.match(/cells? (\d+)/)![1])
      assert('cells' in file && cell > 0 && cell <= file.cells!, q.id)
    }
  }
})
