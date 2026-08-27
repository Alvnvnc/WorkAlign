# Workalign

**A measurement harness for the question: can the visual quality of a generated
web page be measured — and what happens when you try to measure it honestly.**

Workalign is a research repository, not a library. Its central result so far is
negative, and that result is the point: the harness reliably measures
*feasibility*, *noise*, *capture validity*, and *density* — and it does **not**
measure quality. No automated judge has yet earned the right to choose between
two candidate pages. The repository preserves the full record of how that
conclusion was reached, including the rounds that refuted the author's own
hypotheses.

---

## 1. The problem

Ask a code-generating model for "a modern landing page" and it will produce
something competent and immediately recognisable as machine-made. The failure is
not syntactic. It is that the model resolves every under-specified decision —
type scale, spacing rhythm, colour relationships, what the first screen is
*about* — toward the population mean of its training data.

Two questions follow, and only the second is tractable:

1. *Is this page good?* — no operational definition exists.
2. *Is this page generic?* — potentially measurable, if "generic" can be anchored
   to something outside the measuring instrument.

Workalign pursues (2) and treats (1) as **out of reach until (2) is settled**.
Nearly every finding in this repository is a consequence of taking that
separation seriously.

---

## 2. Theoretical core

### 2.1 Three channels, three defect classes, not interchangeable

The first substantive result is architectural. Some quantities **cannot be
recovered from a render, in principle**. The HERO-01 reference renders
byte-identically for a heading `max-width` of 690, 704, 730, 760, and 768,
because a forced `<br>` masks the wrap boundary (F34). No amount of pixel
iteration recovers that value.

| Channel | Repairs | Demonstrably fails on |
|---|---|---|
| Render / pixel loop | wrong **observed** values | mechanism (F30, F32); unobservable values (F34) |
| Structural audit | **mechanism** — hard-coded vs computed | values of any kind (F33) |
| Spec / source access | **unobservable** values | — (requires a trusted source) |

A system that uses only one channel will silently plateau. The loop protocol
therefore routes each gate failure back through *the channel appropriate to that
gate*, never through more pixel iteration.

### 2.2 A quality gate must have the opposite sign

The most instructive failure in the project. Gate **G4** scored a single page
against a measured design-rule file. Result: **15 of 15 agent artifacts passed,
outscoring the production sites the rules were extracted from** (F150–F153). The
mechanism was trivial — a per-page score can be satisfied by copying values out
of the rules file and into the page.

This yields a minimum condition for any quality gate:

> **Supplying more values through the rule file must make the gate *harder*, not
> easier.**

G4 was demoted to a generic-filter and replaced by two gates that satisfy the
condition:

- **G5 — spread** (convergence across independent samples). Every value supplied
  by the rule file *reduces* spread. A richer rule file makes G5 harder.
- **G6 — density** (`tools/detail-density.js`). The single axis, out of seven
  density measures, that fully separates references from model output (F98), and
  hero-only from the start, so it avoids the scope confound that sank six of the
  G4 measures (F152).

G5 and G6 are run in the same batch. The suspected trade-off between them was
tested and **not supported** (F155): one change moved both at once, visible only
because both were measured together.

### 2.3 Never combine rules into one score

Three rules, three numbers, three statuses. A combined score once assigned an
expert production site the same value as a generic control (F43). Aggregation is
prohibited throughout the harness.

### 2.4 Thresholds are read, never copied

Every threshold is read at runtime from `TASTE-01/gate-g6-v3.json` and
`REF-01/replicate-guard.json`. Thresholds transcribed into scripts or prompts
lost provenance in four separate attempts (F169). A gate whose numbers cannot be
traced to a file is not a gate.

### 2.5 Three status layers that must never be mixed

| Layer | Status | What may be claimed |
|---|---|---|
| Feasibility · noise · error-screen filter · replicate guard | **measured**, anchored to an empirical gap | "the page is not blank, not noise, and the capture is valid" |
| Generic-ness working point (0.06) | **a cost decision by the author**, 8 Aug 2026 — not a statistic | "not below the chosen density floor" |
| **Taste / quality / expert** | **UNTESTED** | **nothing** |

At the current working point the gate admits **85% of agent output and 62% of
commercial market templates** (F216). Two rounds of human labelling do **not**
support the proposition that density tracks quality (F218, F220).

### 2.6 The selector slot is deliberately empty

Choosing the best of *n* candidates is not a measurement the harness can perform.
The slot is left unfilled, and two attempts to fill it with a model judge have
failed under a preregistered transfer test:

- **F228** — first transfer test collapsed: 120 of 120 artifacts judged
  "production".
- **F269** — the strongest judge available agreed with the human on **8 of 26**
  comparisons — *below chance* — on artifacts carrying fictional company names,
  where brand recognition is unavailable.

The human selector is not a free resource either. **F265** established that the
two-choice task has *resolution*: pairs with a large preference distance survive
across calendar days, pairs with a small distance reverse. **F263** followed:
claims resting on a single session are underpowered.

---

## 3. The pipeline

```mermaid
flowchart TD
    A["Extract rules from a real reference<br/>tools/design-rules.js"] --> B["Edit into project rules<br/>mark values unobservable from render"]
    B --> C["Build against the rules<br/>not against a screenshot"]
    C --> D["vet.js — one door"]
    D -->|"exit 0"| E["Gate cleared<br/>NOT a quality claim"]
    D -->|"exit 1"| F["Gate failed<br/>route to the matching channel"]
    D -->|"exit 2"| G["Error screen<br/>page blank or broken"]
    D -->|"exit 3"| H["Unstable across replicates<br/>single-frame capture invalid"]
    F --> I{"5 iterations used?"}
    I -->|"no"| C
    I -->|"yes"| J["Report the failure honestly<br/>a reported failure is a valid result"]
    E --> K["Human selects among candidates<br/>selector slot stays empty"]
```

### 3.1 `vet.js` — the single door

An artifact is **not finished** until `vet.js` exits 0 *and* the verdict it
writes carries a `sha256` matching the final file. Editing the artifact after
vetting makes the verdict stale; the only remedy is to re-run.

The chain, in order:

1. **Capture twice** — `shot.js`, corpus-v3 flags held identical across sites.
   Per-site flag tuning is prohibited: identical instrument, or the numbers lie
   (F219).
2. **Error-screen filter** — `error-screen.py`, anchored to a measured gap (F213).
3. **Replicate guard** — `replicate-guard.json`, threshold **0.04523**, sitting
   in an empirical empty gap [0.00386, 0.08661] (F222).
4. **Density measurement** — `detail-density.js`, extraction noise floor 0.
5. **Gate G6 v3** — three separate rules, three separate numbers, never summed.

| Exit | Meaning | Correct response |
|---|---|---|
| `0` | all failing rules cleared | done — **and passing ≠ good** (§2.5) |
| `1` | gate failed | repair via the channel that gate names |
| `2` | error-screen signature | the page is blank or broken — fix the page |
| `3` | unstable across replicates | page moves in time; measure via the motion pipeline, not by re-capturing |

### 3.2 The loop contract

Build → vet → read the rules reported as failing, with their numbers → repair
**the page** on those rules → maximum **five** iterations → still failing?
**Report the failure as it stands.** A reported failure is a valid result; a
concealed failure is contamination.

The stopping criterion is explicitly *not* "nothing more can be improved in the
pixels". That criterion was tried and was wrong: measured on observed state the
artifact was perfect, and measured across 24 realistic copy variants it diverged
in 29% of them (F22).

---

## 4. Evidence discipline

The methodology is as much the subject of this repository as the results.

- **Preregistration.** Each round writes `protocol.md` — question, materials,
  criterion, power, and the interpretation cells — **before** any artifact
  exists, and records the sha256 of the analysis script *before* a single verdict
  is entered.
- **Journals.** `halusinasi/` holds 109 numbered entries, opened *before* the
  work they describe. They record what was expected, what was violated, and what
  the author got wrong.
- **Contamination declarations.** Where the person building the arms wants a
  particular arm to win, that is declared in advance and weakens the result if
  that arm wins.
- **Findings ledger.** `experiments/FINDINGS-INDEX.md` — 270+ numbered findings,
  each with its status. Numbers are never reused or renumbered; nine early
  collisions are resolved by source suffix rather than rewriting history.
- **Every number is reported with its source file and its noise floor.** A
  quantity that is uniform across conditions is treated as a red flag, not a
  success.

---

## 5. Selected results

| Finding | Result |
|---|---|
| **F43** | A combined score gave an expert production site the same value as a generic control. Rules are never summed. |
| **F150–F153** | 15 of 15 agent artifacts passed G4 by copying values from the rule file, beating the sites the rules came from. G4 demoted. |
| **F169** | Thresholds transcribed instead of read lost provenance in four attempts. |
| **F216** | At the chosen working point the gate admits 85% of agent output and 62% of market templates. |
| **F222** | Time-varying pages invalidate single-frame capture; separate scroll from time before judging. |
| **F228 / F269** | Two model judges failed a preregistered transfer test; the stronger agreed with the human on 8 of 26 — below chance. |
| **F265** | The human two-choice task has resolution: large-distance pairs survive across days, small-distance pairs reverse. |
| **F271** | The capture instrument is not portable. Byte-identical artifacts yield densities differing by **0.00333** across two machines (Chrome 149 vs 152; `system-ui` → Noto Sans vs DejaVu Sans) at a within-machine noise floor of **0.00000**. |
| **F272** | Blind, cross-day: an exemplar-conditioned arm lost **6 of 6, unanimous**, to the project's existing approach; a public ready-made prompt also lost; exemplar vs prompt was a tie. Both proposed replacements for the current build method are unsupported. |

F272 is worth stating plainly: the author built all three arms and had declared
in advance a preference for the exemplar arm. It lost unanimously. That is what
the contamination declaration is for.

---

## 6. Repository layout

| Path | Contents |
|---|---|
| `experiments/tools/` | instruments — `vet.js`, `shot.js`, `detail-density.js`, `design-rules.js`, `structural-audit.js`, `evaluate-artifact.js`, … |
| `experiments/<ROUND>/` | per-round `protocol.md`, verdicts, sha256 receipts, analysis scripts, results |
| `halusinasi/` | 109 numbered journals, opened before the work they describe |
| `ATURAN-HARNESS.md` | the harness law — single source of truth |
| `experiments/LOOP-PROTOCOL.md` | stopping criteria, gates G1–G3, G5, G6 |
| `experiments/DESIGN-RULES.md` | G4 (demoted), the two-axis distinctiveness formulation |
| `experiments/FINDINGS-INDEX.md` | the numbered findings ledger |

Documents are written in Indonesian; code, identifiers, and data schemas are
language-neutral.

---

## 7. Running it

```bash
cd experiments/tools && npm i        # @huggingface/transformers + playwright

node experiments/tools/vet.js <artifact.html> <dir>/vet
python3 experiments/tools/vet-check.py <artifact.html>   # cheap staleness check
```

`vet.js` requires `/usr/bin/google-chrome-stable`; Playwright's bundled Chromium
is a *different* browser build and will not reproduce the recorded numbers.

Enforcement is machine-side, not memory-side: a `PostToolUse` hook runs the cheap
staleness check on every edit to `*/runs/*/index.html`.

---

## 8. What is deliberately absent from this repository

This is a curated public mirror. The working archive is larger.

- **Third-party production pages and commercial templates (~90 MB).** Full
  captures of real companies' sites and of Framer/Webflow templates are other
  people's work and are not republished here. What remains is this project's own
  metadata: `*.prov.json` files carrying the source URL, sha256, and capture
  date, so every number stays traceable to its origin.
- **Derived PNG renders (~330 MB).** Replicate captures, frame sequences, and
  judging cards. All are regenerable from the HTML via `shot.js`, and their
  sha256 values are already recorded in the corresponding verdict and receipt
  files.

**Reproduction caveat.** Per F271, regenerating those renders on another machine
will approximate the recorded values, not reproduce them: browser build and
`system-ui` font resolution shift density by ~0.003 at a within-machine noise
floor of 0.000. An artifact whose density falls within 0.00333 of a threshold
must be re-measured on the reference machine.

---

## 9. Status and limitations

Standing: feasibility, noise floors, the error-screen filter, the replicate
guard, and a ledger of failures.

Not standing: any claim about quality, taste, or expertise. The evidence base is
predominantly **single-judge case studies** — typically one assessor, two
sessions, and a few dozen presentations, reported without *p*-values or
confidence intervals because the design does not support them. Results on static
first-screen keyframes do not generalise to full sites, motion, or dashboards,
and the harness has no gate for the latter two.

---

## 10. License

[MIT](LICENSE). This covers everything in this repository authored by the
project: instruments, analysis scripts, protocols, journals, findings, verdicts,
and provenance metadata.

It does **not** and cannot extend to third-party material referenced from here.
The `*.prov.json` files record the URL, sha256, and capture date of pages
belonging to their respective owners; those pages are not redistributed in this
repository (§8) and remain under their own rights.
