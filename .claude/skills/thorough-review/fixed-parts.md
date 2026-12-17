# Fixed parts of the report

The thorough review reads the reports of the reviewer (`playwright-test-reviewer`) and builds its own report from
them. That's why the report is fixed. This file says what is fixed.

**The skeleton is fixed.** Every report has the same headings in the same order, also when a part is empty (then it
says "None."). One exception: the collapsed block Reviewed and fine in the report of one run is not a heading and is
dropped when empty. That way you always know where to look, and merging reads in fixed places. There are four
skeletons:
- **one run** of the reviewer: in the prompt of the reviewer, under "What you return";
- **only intent and coverage** (`<base>-coverage.md`): in the prompt of the reviewer, step 7 of the Method;
- **the merged report** (`…-merged.md`): in `merging.md`;
- **the final report** (`<base>.md`): the skeleton of `…-merged.md`, updated according to step 4 of `SKILL.md`.

**The rule:** in the skeleton and the parts below you may only change readability and layout. Think of the wording of
an explanation, a collapsed block, or the width of a table. The headings, their order, the labels and the words for
severity, kind and judgement stay the same. Don't remove, merge or rename a part.

**If you do want to change something essential,** update the skeleton in all places at once (the reviewer,
`merging.md`, `reread.md` and step 4 in `SKILL.md`), and then do a check: one run on specs with a known outcome, and one
thorough review from start to finish.

## 1. The report of one run (the reviewer)

The skeleton, in this order: title, count sentence, `## Top priority` (at most 3), the table at the top, and per spec
`## <spec>` with `### Per test`, `### High`, `### Medium`, `### Low`, `### To check`, the block Reviewed and fine, and
(not with "without intent and coverage") `### Intent: …` and `### Coverage: …`.

`merging.md` takes these parts from each run's report:

| Part | What is fixed | What the thorough review uses it for |
| --- | --- | --- |
| A part of its own per spec, with heading `## <spec>` | Every finding belongs to exactly one spec | Linking the findings of the three runs |
| The heading of a finding | `#### H<n> · l<n> · kind <X> (<name>) · <small \| large>` under `### High`, or `#### M<n> · …` under `### Medium`. Numbered per spec. The name of the kind is for the reader; merging reads the letter. | Reading location, kind and severity on one fixed line |
| Per finding the line number | `l<n>`, also a range `l41-44` | "Same finding": same spec, lines overlap or are at most 3 apart |
| Per finding the kind | The letter `A`, `B`, `C`, `D`, `L`, `O` or `W` with the same meaning (Kinds table) | Only A, B, O and W go to Mixed, Split and the re-read questions |
| Per finding the severity | The heading `### High`, `### Medium` or `### Low` the finding is under | Votes, majority, Split and Top priority |
| **Problem:** | On every finding | Naming the finding briefly in the lists |
| For high **False green if** | A concrete bug in the app and the line that still passes | Seen once, Split and the re-read questions (the possible bug) |
| For medium **What goes wrong:** | The scenario | Naming the finding briefly |
| The fix | For `small`: **Now** (literal, with line number) and **Better**. For `large`: **Steps** and **Watch out**. The closing sentence "With that bug, … turns red" belongs to the fix. | Copied literally; the thorough review invents no code |
| `### Low` | Collapsed, one line per point: `l<n> · <X> (<name>) · <half a sentence>`, at most 5 | The list of low with 2 or 3 votes; low with 1 vote is only counted |
| `### To check` | One line per case | Counts as "ok" (no vote for a problem); with 2 or more runs to To check |
| Reviewed and fine | Collapsed block with that name; dropped when empty | Counts as "ok" for Mixed |
| `### Per test` | A table, separate from the findings. A line that is only here is not a judgement. | Merging doesn't count such a line as "ok"; that's why the table stays separate |

**The task for the reviewer.** The words "without intent and coverage" in the task work as a switch: they leave out
the two headings and the two columns for intent and coverage. The other switch is under 2.

## 2. The report "only intent and coverage"

With the words "only intent and coverage" in the task the reviewer gives only this part, without findings, in the
short skeleton from step 7 of its Method. Step 4 of `SKILL.md` takes from it:

| Part | What is fixed |
| --- | --- |
| The table `\| Spec \| Intent: deviates \| Coverage: gaps \|` | The two columns with these names. They go to the table at the top of the final report. |
| Per spec `## <spec>` with the headings `### Intent: …` and `### Coverage: …` | Two separate parts per spec. They are put unchanged under the spec in the final report. |
| Intent: per test `yes`, `partly` or `no` | Determines the count "deviates" (`<n> of <m> tests`): `partly` and `no` count, and the number of `partly` goes after it, e.g. `2 of 7 tests (1 partly)` |
| Coverage: at most 3 gaps, plus "Plus <n> smaller gaps" | Determines the count `3 (+1)` |

## 3. The merged report and the final report

The skeleton is in `merging.md`. Step 4 of `SKILL.md` updates `…-merged.md` into the final report. Fixed are:
- the count sentence (high, medium and low), with "(merged from 3 runs)" and in the final report "(merged from 3 runs,
  re-read)";
- **Top priority**: only high, at most 5, never pad, with the votes;
- per spec the same headings as for one run, with a shorter Per test table (columns Line, Test (short) and Findings)
  and without the block Reviewed and fine (that only counts as the vote `fine`); per finding the line **Votes:** in the
  form `<n> of 3 runs (high, not seen, high)`, after which after the re-read `· re-read: the problem holds` or
  `· re-read: the test catches it` comes;
- `## Accounting` with `### Votes` (the votes table: run 1, run 2, run 3, the outcome and "Fix from"), `### Re-read`
  and `### Not in the report`;
- in `…-merged.md`: `## Worklists` with `### Seen once`, `### Mixed` and `### Split`. Step 4 processes and removes them;
- in the final report: per spec `### Intent: …` and `### Coverage: …` under To check;
- the questions file: one numbered line per question, `<n>. <spec path> line <l>: if <what breaks in the app>.`

## 4. The re-read (`…-reread.md`)

Per question one of the words `red`, `green` or `unsure`, and `core` or `side`. Step 4 decides on these four words.

## 5. What is free

Everything not fixed above. For example:
- the sentence about the spec;
- the length and tone of the explanation;
- extra explanation inside a finding, as long as it introduces no new severity or kind.

**Note:** every change to the prompt of the reviewer can also shift what it finds, even a change that only touches the
form. So after every change, do the short check from the fourth paragraph above.
