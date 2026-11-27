# AI-assessed practice answers — 27 November 2026

All 16 previously unscored active IN3050 source items now have scored successors. They show **AI-assessed answer** before answering and in feedback/review. The key is Study Deck's AI assessment, not an official course correction. Thirteen items also change the prompt, response format or alternatives and are labelled **Adapted course question** or **Adapted exam question**. Any adaptation is explained after answering, without revealing the key beforehand.

## Decisions

- **Lecture sample Q1:** select A from the displayed options, despite the mismatched solution letter. Local-optimum behavior is a limitation, not a universal convergence guarantee.
- **SVM (lecture sample Q11 and Fall 2024 Q46):** accept A as the closest intended answer. Explain that the margin concerns perpendicular separation to the boundary, training points stay fixed, and wider margins do not guarantee lower test error.
- **AI subsets (Fall 2024 Q2):** use Select TWO, B and D. Both subset statements are true.
- **XOR (Fall 2024 Q15; trial Q22):** add E explaining the linear decision boundary of a single thresholded affine score. A step activation is itself nonlinear.
- **Fitness sharing (Fall 2024 Q32):** specify both neighbor distances as 1 and include self-sharing. B then gives 8/(1+.5+.5)=4.
- **Evolutionary algorithms (Fall 2025 1(ab)):** clarify C as derivative-free search in a discrete space; score A and C. The ambiguous original wording remains in the archived version.
- **Ridge (Fall 2025 1(al)):** explicitly replace the printed coefficient 2 with λ, using λΣw² and excluding the bias. C = 7. The original print gives 28, while a different λ/2 convention gives 3.5; those are not silently mixed.
- **Categorical cross-entropy (lecture sample Q13 and Fall 2025 2(a)):** add E with `-np.mean(np.sum(T * np.log(Y), axis=1))`, assuming samples in rows and finite log probabilities.
- **Evaluation p. 55:** add E with precision .80 and recall .67 from the stated TP/FP/FN values. Do not import the unrelated F1 assumption from the source solution.
- **Dendrograms (lecture p. 45, clustering poll p. 5, Fall 2025 1(an)):** explicitly assume the higher cut crosses at least one merge height, then select fewer clusters. Explain the unchanged-count case if no merge is crossed.
- **PCA (Fall 2025 2(c)):** add E, `Y = X - X.mean(axis=0)`, to center features and define the variable used by the unchanged code.

The existing PDF/page references remain attached to each item. [Per-item decisions](ai-assessed-answers.json) record successor IDs, keys, reasoning and adaptations. Additional checks of the geometric and loss definitions used the [scikit-learn SVM documentation](https://scikit-learn.org/stable/modules/svm.html) and [log-loss definition](https://sklearn.org/stable/modules/generated/sklearn.metrics.log_loss.html); local course materials continue to determine scope.

## Counts and history

Active catalogue size stays **328**: 226 source-derived items (213 with unchanged question/option text and 13 explicitly adapted versions), plus 102 supplementary questions. Of those source-derived items, 16 now have AI-assessed keys. There are **zero active unscored items**. Full source-set sizes remain unchanged.

Ordinary **All current questions** rises from 261 to **273** after scope and duplicate filtering. Default **Exam prep** rises from 250 to **261** (252 in mock mode after excluding true/false). Counts use the existing source provenance for prioritization; adaptations are visibly distinguished from verbatim originals.

Each assessed successor has a new ID and `supersedes` its previous record. All 16 old records retain their prompt, alternatives, answer key and unscored status in the archive, so active and completed old attempts remain intact. New sessions use the scored versions. Unanswered questions still do not count as incorrect.

Validation: `npm test` — **65 passing**; `npm run build` — passed. Tests cover each new key, immutable old scoring records, exact-match multiple selections, source-set availability, numeric/code corrections and storage round trips. Browser verification covers correct/incorrect feedback, AI labels and adaptations, review scores, old unscored history and mobile/dark layout. No commit, push or publication.
