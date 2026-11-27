import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Results from '../src/Results.tsx'
import { QUESTIONS, ALL_QUESTIONS } from '../src/data.ts'
import { createSession, summarizeSession } from '../src/engine.ts'
import { getGroupSessionPool } from '../src/groupSession.ts'

const noop = () => {}
test('results graphs and averages exclude sessions with no scored answers and count only graded answers', () => {
  const pool = getGroupSessionPool(QUESTIONS, 'all', true).map(q => q.aiAssessment ? ALL_QUESTIONS.find(old => old.id === q.supersedes)! : q)
  const scored = pool.filter(q => !q.unscored)
  const base = createSession({ courseId: 'IN3050', mode: 'practice', questionIds: pool.map(q => q.id), durationMinutes: null }, 1000)
  const session = { ...base, finishedAt: 2000, endReason: 'manual' as const, answers: Object.fromEntries(scored.slice(0, 20).map(q => [q.id, q.correctOptionId])) }
  for (const q of pool.filter(q => q.unscored)) session.answers[q.id] = q.correctOptionId
  const empty = { ...session, id: 'no-scored-answers', answers: {} }
  const rows = [session, empty].map(session => ({ session, score: summarizeSession(session, pool), legacy: false }))
  const html = renderToStaticMarkup(createElement(Results, {
    rows, sources: [{ id: 'IN3050', title: 'IN3050' }], sourceId: 'IN3050', period: 'all', from: '', through: '',
    onSource: noop, onPeriod: noop, onFrom: noop, onThrough: noop, onReview: noop, sessionActive: false, today: new Date(2000),
  }))
  assert.equal((html.match(/class="chart-dot"/g) ?? []).length, 1)
  assert.match(html, /<strong>100%<\/strong><span>average score<\/span>/)
  assert.match(html, /<strong>20<\/strong><span>scored answers<\/span>/)
  assert.match(html, /20 of 20 correct/)
  assert.match(html, /No scored answers/)
  assert.doesNotMatch(html, /20 of 78 correct/)
})
