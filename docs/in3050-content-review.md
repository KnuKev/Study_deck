# IN3050 content review — 26 November 2026

**27 November follow-up:** the 16 unscored source items described below now have separately versioned, scored AI assessments. See [AI-assessed answers](ai-assessed-answers.md) for current behavior and counts. The original review and its counts below describe the 26 November state.

This review uses the professor’s announcement supplied in the chat and the local course resources. Lecture slides determine topic coverage; personal notes supply context and do not override the announcement. Original course files and personal-note documents remain outside this repository.

## What changed

- Imported 61 previously missing original multiple-choice items: 20 lecture samples, three evaluation questions, five regularization questions, eight unsupervised-learning questions, 16 image-only group polls, and nine notebook checks.
- Retained all 18 practice-quiz questions, all six walkthrough questions and all 141 original paper items (Fall 2024: 50; Fall 2025: 56; 2025 trial: 35). The guided review supplies explanations for the same 18 quiz items, rather than another duplicate set.
- Reviewed the 336 existing authored/adapted items. Replaced 92 with reviewed, more clearly worded successors and archived the remaining 244. Added ten questions only for uncovered objectives: a precise SVM margin, transfer/fine-tuning, attention, agent behavior, tree/order variation, ranking versus threshold behavior, metric units and a correct categorical loss.
- Restored current practice for Moravec/model interpretability/connectionism items previously hidden by a broad philosophy exclusion. Added a syllabus topic for AI approaches and model capabilities, with a summary and short key terms. Rebased existing topic summaries and objectives on lecture PDFs; notebook-only logistic details are identified as supplementary.
- Added the original matrix/tree figures for the lecture and Fall 2025 linkage tasks. Text matrices are available under **Matrix as text**. Source PDFs and notebooks are not included in the app.

## Counts and definitions

**Original** means a transcribed instructor question or original past-paper item, retaining the source alternatives and their order. Line reflow and removing a stray printed answer letter are transcription notes; they do not create new authored variants. **Supplementary** means a Study Deck-authored or adapted question with new alternatives/examples. A reference to an exam alone does not make an authored item original.

Ordinary **All current questions** practice, after its scope and scoring rules:

| Category | Before | After |
| --- | ---: | ---: |
| Original | 146 | 159 |
| Supplementary | 335 | 102 |
| Total | 481 | 261 |

The old ordinary bank included problematic source items and repetitions. The new ordinary bank removes unscored source issues and uses one representative for repeated original question/options/context. Complete source sets keep those originals accessible. The default **Exam prep** filter has **250** questions: **148 original + 102 supplementary**, or **241 multiple-choice items** in mock-exam mode after excluding true/false items.

For an independent catalogue comparison, before filtering scope, source repetitions or scoring issues:

| Category | Before | After |
| --- | ---: | ---: |
| Original | 165 | 226 |
| Supplementary | 336 | 102 |
| Total non-retired records | 501 | 328 |

Of the 328 records, 15 belong only to full historical/supplementary source sets. Of the remaining 313, 16 source issues are unscored and 36 repeated original records are suppressed in ordinary practice. Historical records and retired versions are not counted as active supplements.

## Source corrections and scoring

- **Lecture samples Q1, PDF pp. 2–3:** the solution letter E and its explanation use an inconsistent option order. Explain the intended local-optimum limitation; do not score the original.
- **Lecture samples Q2, pp. 4–5:** the solution labels D but describes the continuous aircraft-design option C. Correct the key to C and identify the correction.
- **Lecture samples Q11, pp. 22–23 / Fall 2024 Q46:** distinguish distance from the hyperplane to support vectors from arbitrary distance between support vectors. Preserve the original wording and mark it unscored. A separate authored question tests the precise geometry.
- **Lecture samples Q13, pp. 26–27:** the intended minimized categorical cross-entropy has no minus sign. Preserve the options, explain the required sign and reduction axes, and do not score it. Fall 2025 2(a) was already unscored for this error.
- **Evaluation PDF p. 55:** the question asks for precision and recall, while the single-number options and solution use a different F1 problem. The displayed counts imply precision .80, recall 2/3 and F1 ≈ .727; do not score this original.
- **Unsupervised PDF p. 45, clustering poll p. 5 / Fall 2025 1(an):** a higher cut only reduces the cluster count when it crosses a merge height. With no such condition, both a smaller and unchanged count are possible; do not score these originals.
- **Fall 2025 1(al), PDF p. 21:** the actual PDF says “2 times” the squared feature weights. This gives 28, absent from the options. The listed 7 and 3.5 instead correspond to λ and λ/2 conventions. Do not invent a convention; the reviewed original is unscored.
- Existing source issues in the AI subset, XOR, fitness-sharing, EA and PCA-code items remain explained and unscored. Explanations avoid false guarantees about convergence, smoothness, PCA clustering or generalization.
- Removed misleading authored statements, including a true-key statement that feed-forward computation goes backward in time and an RNN-order question incorrectly naming a CNN. Reduced repetitive numeric permutations and isolated arithmetic; small arithmetic alone no longer makes an authored item “Challenging.”

Three existing paper items needed new scoring behavior. Their reviewed versions have new IDs ending `-reviewed-2026`; their old records remain retired with the original keys and scoring status. Historical reviews explain the source correction while retaining their earlier score. Every previous IN3050 ID remains available, including retired authored items. A regression fixture verifies all **501** previous prompt/option/answer/scoring records.

## Scope and source inventory

The inventory covers **99 substantive local files**, including **38 PDFs**, **30 notebooks**, **16 personal-note documents**, code, assignment artifacts and repository documentation. Dependency environments, metadata files, caches and repository internals are excluded. [The inventory](in3050-resource-inventory.json) records relative paths, hashes and PDF page/notebook cell counts. [Per-question decisions](in3050-question-decisions.json) record retirements and successor IDs. All notebook cell references in reviewed material are explicitly **1-based**.

| Resource group | Review outcome |
| --- | --- |
| `Slides/` (17 PDFs) | Main coverage and references. Twenty questions in `in3050_4050_question_2026.pdf` and embedded evaluation/regularization/unsupervised MC questions imported. Remaining slide questions/reflections inform summaries and complementary practice. |
| `Github/IN3050-main/Exam_Preparation/` | All 18 quiz items retained; guided-review cells connected to the same questions. |
| `Github/IN3050-main/Exam_Walkthrough_30min.ipynb` | All six originals retained. Only walkthrough Q4 remains supplementary under the supplied specific wrap-up note; silhouette’s appearance on unsupervised slide 11 is documented. |
| Lecture 12 image-only poll PDFs | All 16 original poll questions transcribed and checked visually. Answer reasoning checked against lecture slides. |
| Lecture 10 practice/solutions notebooks | Nine original MC checks imported once; solutions supply verification rather than duplicate questions. |
| Other theory/practice/solutions notebooks | Indexed by cells and checked for coverage. Open implementation exercises are supplementary sources, not silently converted into “original” multiple-choice items. |
| Group-week PDFs and student assignments | Supplementary coverage checks. Coding demonstrations or implementation tasks do not set exam scope; no personal submissions are published. |
| Fall 2024 and Fall 2025 papers | Complete originals retained as recommended format practice; scored and excluded-source issues distinguished. |
| Older papers/2025 trial | Indexed as historical or extra practice; not promoted as the current format reference. The trial’s converted written questions and additional authored variants are archived, with old IDs preserved. |
| Personal notes | Supplement only. The broader note “no philosophy lectures” does not replace the professor’s specific exclusion. |

**Excluded:** Lecture 14 Part 2 (AI Philosophy). The file named Lecture 15 Part 2 contains the same substantive material, with lecture/page-label differences; the filename change does not reinstate it. Concepts independently taught in the introduction, Lecture 13 Part 1 or distributed questions remain included. Detailed Q-learning is not developed in the supplied current lecture slides; the introductory notion of reward-based learning remains covered.

**Missing:** no standalone slide PDF for **Lecture 7 / Logistic Regression and Multi-class Classification** was found in `Slides/` or the supplied GitHub materials. Available theory, practice and solutions notebooks, the lecture sample PDF, and sigmoid/cross-entropy material in other slides support continued practice. Coverage of that lecture cannot be checked against its missing slide deck. No exam-duration assumption was added; the guidance remains approximately 50 multiple-choice questions.

## Practice behavior and validation

The existing source selector now offers **Course questions** and a set selector. The bank focus filters distinguish course originals, recommended Fall originals and supplements. Original questions retain their option order. For shortened ordinary IN3050 sessions, course originals have the strongest weights, Fall originals come next, and supplements have the lowest weight. When the filtered pool contains enough originals, supplements cannot exceed half the chosen questions. Explicit sets and topics with insufficient originals remain usable.

Validation: `npm test` — **52 passing**; `npm run build` — **passed**. Regression checks cover source transcription, answer/scoring issues, stable history, source priority and balancing, scope boundaries, original option order, source hashes/locators, TeX and local image assets. Browser checks cover source sets, a 50-question mock, source-issue feedback, reload, archived history/results, syllabus summaries, enlarged figures, mobile/dark views and a `/Study_deck/` deployment subpath. IN3230 content and original local course files are unchanged. No publish or push is performed.
