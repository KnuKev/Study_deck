import { IN3050_EXAM_GUIDANCE as guidance } from './examGuidance'

export default function ExamPreparationGuidance() {
  return <details className="panel exam-guidance">
    <summary>Exam scope and format</summary>
    <ul>
      <li>About {guidance.format.approximateQuestions} multiple-choice questions, primarily based on lecture slides.</li>
      <li>{guidance.excludedMaterial} is excluded. Concepts taught in the introduction, Part 1 and the sample questions remain included.</li>
      <li>Use Fall 2024 and Fall 2025 for the question format. {guidance.notFormatReference} used a different format.</li>
      <li>Understand common NumPy operations, array shapes and axes; NumPy internals are not the focus.</li>
    </ul>
    <p className="small-copy">Choose Course questions for lecture samples, embedded questions, group checks, the quiz and walkthrough.</p>
  <p className="small-copy">Lecture 7: no dedicated slide PDF supplied. Its notebooks and the available sample questions remain useful.</p>
  </details>
}
