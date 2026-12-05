# Source and claim ledger — The Cost of Making a Model Juggle

Editorial companion for Journal / 012. This file is not rendered in the journal reader.

## Authorial provenance

- The initiating argument was supplied by Jackson Cummings on 2026-12-04 in a discussion of excessive behavioral instructions, an incidental "okay" rule, inference-time attention to low-priority considerations, and task decomposition as a way of approaching learned task-execution patterns.
- The author specifically distinguished this from an argument about subscription usage limits or the direct cost of reasoning tokens. The essay preserves that distinction.
- The user's "trained on task execution, juggling very few things" explanation is recorded as a mechanistic hypothesis. No claim about the quantitative distribution of any model's instruction-tuning corpus or training samples is made.
- The author did not report a controlled experiment or benchmark establishing the mechanism. No OpenFork run, agent trace analysis, or measured accuracy improvement is presented as completed.
- The actual content of the illustrative "okay" rule was not specified; the essay avoids inventing it or identifying its intended effect.

## Earlier journal context

- `content/drafts/the-thinking-behind-my-short-prompts.md` (J–011, published 2026-11-18): deliberate omission, established context, freedom for independent reasoning, the distinction between necessary specificity and micromanagement.
- `content/drafts/thinking-like-the-model.md` (J–008, published 2026-11-09): autoregressive conditioning, pretraining/post-training, prompt interpretation, operational consequences of wording.
- `content/drafts/what-a-few-words-can-carry.md` (J–006, editorial draft dated 2026-11-01): semantic compression and reconstruction of intent from shared context.
- `content/drafts/the-difference-one-word-makes.md` (E–011, working notes dated 2026-10-12): a low-value phrase can become an agent execution ambiguity.
- `content/drafts/agents-shouldnt-have-to-guess-twice.md` (J–002 source copy): bounded tool outputs, recovery and progressive tool exposure in OpenFork.
- `docs/editorial-semantic-compression-2026-11-01.md`: editorial instruction to minimize interpretation loss rather than token count, retain claim status, and reconcile Markdown with TypeScript registry.
- Prior titles and existing claims remain unchanged. J–012 adds a distinct question: the performance implications of simultaneously maintaining irrelevant behavioral instructions.

## External evidence reviewed

1. **Harada et al., 2025, Findings of EMNLP — direct support for multi-instruction performance degradation.**
   "When Instructions Multiply: Measuring and Estimating LLM Capabilities of Multiple Instructions Following."
   https://aclanthology.org/2025.findings-emnlp.896/
   DOI: 10.18653/v1/2025.findings-emnlp.896
   Abstract reports ten LLMs, up to ten concurrent text instructions, up to six code instructions, and declining performance as instruction counts rise. This is evidence about simultaneous instruction-following, not direct observation of hidden reasoning allocation.

2. **Fan et al., 2026, arXiv preprint — related evidence about allocating a shared inference budget.**
   "Thinking Hard, Not Smart: Reasoning Models Fail to Ration Test-Time Compute Across Questions."
   https://arxiv.org/abs/2608.07968
   Across several reasoning models and exam-style workloads with a shared token budget, the authors report sequential, order-sensitive allocation of effort that poorly tracks task value. This does not test extraneous style rules in an agent harness. Do not call it a peer-reviewed result without separately verifying publication.

3. **Zhou et al., 2026, Findings of ACL — evidence about overthinking and diminishing returns.**
   "When More Thinking Hurts: Overthinking in LLM Test-Time Compute Scaling."
   https://aclanthology.org/2026.findings-acl.1199/
   DOI and results can be consulted at the ACL Anthology abstract page. The paper reports diminishing marginal returns and some abandonment of previously correct answers at larger reasoning budgets. It does not measure this author's proposed OpenFork prompt effect.

4. **Hong, Troynikov and Huber, 2025, Chroma technical report — related context-retrieval evidence.**
   "Context Rot: How Increasing Input Tokens Impacts LLM Performance."
   https://www.trychroma.com/research/context-rot
   Compares focused context to longer, distracting histories. This tests contextual retrieval/load, not behavioral instruction count. Industrial technical report, not identified here as peer-reviewed.

5. **Liu et al., 2025, EMNLP — evidence for selective rather than automatic decomposition.**
   "Select-Then-Decompose: From Empirical Analysis to Adaptive Selection Strategy for Task Decomposition in Large Language Models."
   https://aclanthology.org/2025.emnlp-main.278/
   DOI: 10.18653/v1/2025.emnlp-main.278
   Investigates benefits and costs of differing decomposition choices and proposes task-dependent selection. It does not claim universal value from splitting every task.

## Related work inspected but not used to extend the author's thesis

- Hwang et al., 2025. "LLMs can be easily Confused by Instructional Distractions." https://aclanthology.org/2025.acl-long.957/ — addresses instruction-like content within input text, a distinguishable phenomenon from valid simultaneous rules.
- Liu et al., 2024. "Lost in the Middle: How Language Models Use Long Contexts." https://aclanthology.org/2024.tacl-1.9/ — relevant-position retrieval problem; not the same causal treatment as additional independent instructions.
- Steindl et al., 2026. "Does task decomposition improve automatic NLG evaluation?" https://aclanthology.org/2026.emnlp-main.447/ — finds no benefit of decomposition over fair baselines in the studied LLM-as-judge setting. Counters a universal decomposition claim, which the author did not make.

## Proposed study, not executed

The final section proposes repeated runs on reproducible tasks comparing (1) essential instructions only, (2) compatible irrelevant rules in increasing counts, (3) token-matched non-instructional context, (4) comparably long relevant rules, and (5) staged/decomposed execution. Control model, sampling, tools, task fixtures, and success criterion. Evaluate primary task success, mandatory-rule adherence, off-objective tool calls, inference usage, wall time, and independently checked results. Report statistical uncertainty.

Such a study could demonstrate practical sensitivity to instruction set composition. It would not establish training-distribution proximity as the cause without additional mechanistic evidence. No measured improvement or model ranking is asserted in the draft.

## Publishing ownership and status

- Canonical editorial source for this entry: `content/drafts/the-cost-of-making-a-model-juggle.md`.
- The TypeScript adapter and `src/data.ts` registry are separate integration surfaces.
- Target editorial status: **Editorial draft** (not published). No original publication date or formal scholarly status is asserted.
- Intended branch: `journal/model-juggling-2026-12-04`. Do not equate committing the branch with updating `main` or deploying Cloudflare.
- Repository build and responsive preview must be verified independently before publication.
