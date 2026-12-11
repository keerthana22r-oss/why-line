# 02 — Learning-Science Evidence Base

**Why this document exists:** every product decision in doc 04 is justified here. If a feature cannot be traced to a finding below (or to a verified user need), it should not be in the MVP.

**Key caveat, stated once:** most of this literature studies short interventions with university undergraduates in laboratory or single-course settings. Effect sizes therefore tell you *direction and rough magnitude*, not the gain your product will produce. Your own pre/post measurement is the only real proof.

---

## 1. Techniques that reliably improve learning

| Technique | Best evidence | Effect size | Product implication |
|---|---|---|---|
| **Retrieval practice (testing effect)** | Meta-analysis of 10 learning techniques: practice testing with feedback is among the highest-impact techniques; testing **with feedback** beats testing alone and beats restudy | Study-level mean **d ≈ 0.77** across 242 studies | Every lesson must end in recall/application, not re-reading. Questions are the curriculum, not an add-on |
| **Feedback** | Same review: "practice testing with feedback… consistently outperforms practice testing alone"; without feedback, wrong answers become **high-confidence errors** | Moderates the testing effect (larger with feedback) | Feedback is not optional UI polish; it is the mechanism. Design it first |
| **Spacing / distributed practice** | Math-specific meta-analysis (27 studies, 53 effects): spaced > massed, **g = 0.28**; spaced *retrieval* practice **g = 0.74**; medical-education spaced repetition **SMD 0.78** (21,415 learners) | 0.28 – 0.78 depending on design | Build a review queue from day one; schedule by item difficulty, not calendar |
| **Interleaving** | Meta-analysis (59 studies, 238 effects): overall **g = 0.42**; strongest when categories look similar (0.65–0.66 in a classroom-focused review) | 0.42 – 0.66 | Mix question types *within* a topic once basics land. Do not block 20 identical questions in a row |
| **Worked examples + subgoals** | Semester-long CS1 study: subgoal-labelled worked examples reduced failing grades and dropout, especially for at-risk students | Meaningful but modest on exam scores; large on **attrition** | Show a worked example *before* asking for production, and label the sub-steps. Cheap to author, high leverage |
| **Productive failure (problem-solving before instruction)** | Meta-analysis of 53 studies / 166 comparisons: PS-I vs I-PS **g = 0.36**; high-fidelity Productive Failure **0.37–0.58**; conceptual/transfer outcomes benefit most | 0.36 – 0.58 | Open hard topics with an attemptable challenge before the explanation. This is the strongest argument for "predict first" |
| **Elaboration on errors** | Study of prompts that make students explain *why* an erroneous solution is wrong: large effect (**d ≈ 0.9**) for instruction that builds on erroneous student solutions | ~0.9 (single study) | "Here is a plausible wrong solution — find the flaw" is a high-value question type, and cheap to author |

Sources: [Frontiers meta-analysis of ten techniques (2021)](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2021.581216/full) · [Murray et al., spacing/retrieval in mathematics (2025)](http://aidanhorner.org/papers/Murrayetal_EdPsychReview_2025.pdf) · [Latimier et al., spaced retrieval (2021)](https://eric.ed.gov/?id=EJ1310148) · [Maye et al., spaced repetition in medical education (2026)](https://asmepublications.onlinelibrary.wiley.com/doi/10.1111/tct.70353?af=R) · [Brunmair & Richter, interleaving meta-analysis (2019)](https://pubmed.ncbi.nlm.nih.gov/31556629) · [Firth et al., interleaving review (2021)](https://bera-journals.onlinelibrary.wiley.com/doi/abs/10.1002/rev3.3266) · [Margulieux et al., subgoal worked examples (2020)](https://link.springer.com/article/10.1186/s40594-020-00222-7) · [Sinha & Kapur, productive failure meta-analysis (2021)](https://journals.sagepub.com/doi/full/10.3102/00346543211019105) · [Loibl et al., learning from errors (2019)](http://www.sciencedirect.com/science/article/pii/S0959475218304997)

**Two nuances that matter for design**

1. A 2026 meta-analysis in *authentic classrooms* (233 effect sizes, 71 experiments, 53 studies) found the testing effect **depends on feedback provision** and that interleaving effects were *not* significant with immediate feedback — i.e. these techniques interact; you cannot tick them off independently. ([Educational Psychology Review, 2026](https://link.springer.com/article/10.1007/s10648-026-10225-5))
2. Interleaving helps most when categories are **confusable** (e.g. `for` vs `while`, list vs tuple, `=` vs `==`). Interleaving unrelated topics is just shuffling. ([Brunmair & Richter, 2019](https://pubmed.ncbi.nlm.nih.gov/31556629))

---

## 2. Why beginners actually fail

Introductory programming courses report **withdrawal/failure rates of 30–50%** — a figure repeated across the literature and cited in a 2020 CS1 intervention study. ([Margulieux et al., 2020](https://link.springer.com/article/10.1186/s40594-020-00222-7))

Documented misconception clusters, not vague "difficulty":

| Concept | What learners believe (documented) | Consequence |
|---|---|---|
| Assignment vs equality | `=` in a condition "checks" equality; `x = y` means the two are equal, not that y is copied into x | Infinite loops; silent logic errors |
| Variables & references | Assignment between objects "replaces attributes"; `a = b` copies *identity* | Aliasing bugs, mutation surprises |
| Loops | The condition behaves like an assignment; loop variable updates itself | Off-by-one, non-termination |
| Tracing | Read code line-by-line locally, without a model of program state | Cannot predict output; cannot localise a bug |
| Debugging | Rarely taught at all | "Over half of developers stated they never received formal education in debugging"; students attribute failure to lack of ability and leave CS |

Sources: [Qian & Lehman, misconceptions in introductory programming (2017)](https://dl.acm.org/doi/pdf/10.1145/3077618) · [ICER 2025, misconceptions and tracing across experience levels (N=651)](https://dl.acm.org/doi/full/10.1145/3702652.3744209) · [Alqadi & Maletic, novice debugging patterns (SIGCSE 2017)](https://www.cs.kent.edu/~jmaletic/papers/SIGCSE17.pdf) · [ACM TOCE systematic review of debugging instruction (2025)](https://dl.acm.org/doi/10.1145/3690652) · [Meyer, novice errors (ETH)](https://se.inf.ethz.ch/~meyer/publications/teaching/novices.pdf)

**Design consequences**

- A misconception taxonomy is not academic decoration — it is the **data model** for feedback. Each wrong option on a question should map to a named misconception, authored deliberately.
- "Find the error" and "predict the output" questions target the exact skills novices lack (tracing, localisation) and are cheaper to author than full coding challenges.
- Debugging must be *taught*, not assumed. A dedicated "reading and debugging code you didn't write" strand is justified by the evidence and is rare in competitors.

---

## 3. Feedback design rules (derived)

1. **Never say only "wrong".** State what the learner's answer implies about their model, then the correct model. *(Testing effect depends on feedback.)*
2. **Hint ladder before solution.** Attempt → targeted hint → narrower hint → worked example → solution. Learners who never struggle do not encode; learners who never succeed disengage. Productive-failure evidence supports difficulty *first*, support *second*.
3. **Explain the error, don't just correct it.** Prompts that make learners elaborate on why a wrong solution fails produced the largest single effect in the error-literature reviewed (d ≈ 0.9).
4. **Re-ask the same concept in a new surface** within the session, then again on a spaced schedule. This is what turns a correction into learning.
5. **Never shame.** No red "FAILED", no public leaderboard for beginners, no streak-loss threats. Anxiety and self-attribution of inability are documented drivers of attrition.

---

## 4. Visual learning: what the evidence actually supports

This is the most over-claimed area in edtech, so the evidence is worth reading closely.

**Supportive**
- Meta-analysis of 139 interventions / 375 effect sizes on teaching programming: learning to program has a large effect (**g ≈ 0.81**), and **visualisation/physicality** approaches show a moderate-to-large effect (**g ≈ 0.44**), with Scratch-based visual work especially effective. ([Computers & Education, 2020](https://www.sciencedirect.com/science/article/pii/S0747563220301023))
- Program visualisation helped students with **no prior experience** substantially — after a single session the gap between novices and experienced learners disappeared (ViLLE study). ([Rajala et al., 2008](https://eric.ed.gov/?id=EJ807694))
- **Engagement level is the active ingredient:** a classroom study found "Responding" (predict, then view) produced significantly higher behavioural engagement, perceived learning and problem-solving rate than "Viewing" (watching the visualisation with commentary). ([Banerjee, Murthy & Iyer, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302837))

**Cautionary**
- A 2024 meta-analysis of 141 programming-tool interventions (30,345 participants) found an overall small-to-medium effect (**g ≈ 0.47**) for programming tools, but **"unplugged PTs and visualizations showed no reliable overall advantage."** ([Leibniz IPN meta-analysis, 2024](https://www.leibniz-ipn.de/en/research/publications/a-meta-analysis-on-educational-programming-tool-effectiveness-1))
- Near-term gains from visualisation were **not sustained** in at least one qualitative study of list iteration visualisations. ([ASEE, 2021](https://peer.asee.org/37624.pdf))
- Tools are only used productively once learners are **familiar with the tool** — a real onboarding cost. ([Banerjee et al., 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302837))

**Synthesis — the rule for this product**

> Visualisation earns its place only when the learner must **commit to a prediction before seeing the truth**, and when the visual makes the *divergence* between their prediction and reality obvious.

Therefore:

- Build **predict-then-reveal** exercises, not animated illustrations.
- Show **state**, not just flow: variable table, call stack, heap objects, Git index tree.
- Every visual must answer a question the learner just got wrong ("which frame did your trace diverge at?").
- Budget for **onboarding**: the first interaction with each lab type must be trivially easy.
- Keep animation minimal and steppable. Motion is not learning; sequence is.

---

## 5. AI tutoring: real effects, real limits

| Study | Design | Result | What it means |
|---|---|---|---|
| **Harvard physics RCT** (Kestin et al., *Scientific Reports*, 2025) | N = 194 undergraduates; custom AI tutor vs. active-learning class | Significantly more learning **in less time**; effect 0.63 (linear, ceiling-limited) to 0.73–1.3 SD (quantile); higher engagement and motivation | Well-designed, pedagogy-first AI tutoring can beat a good lecture. Design matters more than model |
| **Khanmigo two-year RCT** (NBER w35620, 2026) | 18 Tennessee middle schools, 53 randomised grade clusters, 2 years | **+1.3 national percentile per term**, ≈0.06–0.08 SD/year; ~0.14 SD if actively used all year; resembles Khan Academy *without* AI | Access is not the constraint. 96% tried it; few held substantive mathematical dialogue. **Engagement is the bottleneck** |
| **UK classroom RCT** (arXiv 2512.23633, 2025) | N = 165, five schools; LearnLM tutoring on Eedi | At least as good as human tutors on every outcome; +5.5 pp on novel problems; 76.4% of AI messages approved with zero/minimal tutor edits | Pedagogically tuned models + human oversight is a workable production pattern |
| **StudentBench** (arXiv 2609.28470, 2026) | N = 2,383; AI vs human vs no tutoring on GRE items | Statistically equivalent to expert human tutoring; one model matched humans at **~918× lower cost** | Cost is no longer the argument against AI tutoring; *quality control* is |
| **Hallucinated feedback study** (EDM 2025) | N = 252, preregistered; 0/50/100% of LLM feedback contained errors | Learning gains still occurred even at 100% hallucination (learners detected errors and spent longer), but **perceived usefulness fell** | Wrong AI feedback is not harmless: it burns trust even when learning survives |

Sources: [Nature Sci Rep](https://www.nature.com/articles/s41598-025-97652-6) · [NBER](https://www.nber.org/papers/w35620) · [arXiv UK RCT](https://arxiv.org/abs/2512.23633) · [StudentBench](https://arxiv.org/abs/2609.28470) · [EDM 2025](https://educationaldatamining.org/EDM2025/proceedings/2025.EDM.doctoral-consortium-papers.254/2025.EDM.doctoral-consortium-papers.254.pdf)

**Design rules for our AI assistant**

1. **Coach, don't answer.** Hint-first, Socratic, refuse to reveal the solution until the hint ladder is exhausted (Brilliant's Koji posture is the right one).
2. **Ground it.** Retrieve the current lesson, the question, the learner's answer and the misconception record; constrain the model to that context. Un-grounded "explain anything" chat is the highest-hallucination, lowest-value mode.
3. **Deterministic where possible.** For MCQ feedback, the explanation is authored; AI only *adapts the wording* to the learner's level. Never let the model be the source of truth about correctness.
4. **Measure engagement, not availability.** Khanmigo's failure mode was nobody using it. Instrument hint usage; if <20% of stuck learners open it, the feature is dead weight.
5. **Budget per user per day**, with graceful degradation to authored hints. Cost is controllable; trust is not.

---

## 6. Generating practice questions with AI: safe pipeline

Evidence on LLM item generation is genuinely mixed, which is exactly why validation is non-negotiable:

- One careful pipeline (chain-of-verification) produced **94.5%** of MCQs with a single correct answer and **79%** with robust explanations for correct answer *and* distractors. ([IEEE, 2025](https://ieeexplore.ieee.org/document/11215720))
- A large study of questions generated from lecture transcripts found **fewer than 20% passed all quality tests**, averaging **1.6 item-writing flaws per MCQ**. ([University of Michigan, 2024](https://public.websites.umich.edu/~kevynct/pubs/L_S_2024_WorkInProgress_Question_Generation_CRFinal2.pdf))
- Reported error rates across studies range **up to 60%**, and subject-matter validation remains necessary even when average quality is comparable to human-authored items. ([ScienceDirect, 2025](https://www.sciencedirect.com/science/article/pii/S2666920X24001474), [Springer, 2024](https://link.springer.com/article/10.1007/s42979-024-02963-6))
- LLMs generate **valid** distractors more easily than **plausible** ones — they do not know your students' actual misconceptions. ([NAACL Findings, 2024](https://aclanthology.org/2024.findings-naacl.193.pdf))

**Pipeline (adopt as policy)**

```
Author outline + misconception tag
   → AI drafts question, options, distractor→misconception mapping, explanation
   → Automated lint (schema, single correct answer, no "all of the above",
     option length parity, misconception tag exists, explanation references the tag)
   → Human SME review (approve / edit / reject) with reviewer recorded
   → Publish (status = reviewed)
   → Post-launch item stats (p-value, discrimination, distractor take-up)
   → Revise or retire
```

AI drafts; humans certify. Never publish unreviewed generated items into the permanent library. This is also a content-liability control, not just quality.

---

## 7. Ten product principles (each traceable)

1. **Questions are the curriculum.** Every lesson ends in retrieval, not re-reading. *(§1)*
2. **Feedback names the misconception.** Authored, not improvised. *(§1, §2)*
3. **Predict before you reveal.** Interactivity beats animation. *(§4)*
4. **Show state, not just flow.** Variables, stack, heap, index. *(§4)*
5. **Hint ladder, solution last.** *(§1, §3)*
6. **Space and interleave by default.** Review queue from day one. *(§1)*
7. **Worked examples carry subgoal labels.** Cheap, effective, attrition-reducing. *(§1)*
8. **Teach debugging explicitly.** It is a skill, and it is skipped everywhere. *(§2)*
9. **AI coaches, never answers; always grounded; always capped.** *(§5)*
10. **Measure learning, not clicks.** Pre/post, error recurrence, hint dependency. *(§1–§6)*
