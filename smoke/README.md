# Smoke test

A quick check before you merge a change to the reviewer: one quick review of the example spec
(`examples/todo-app/tests/e2e/todos.spec.js`) on Sonnet, checked against a fixed bar. It takes about a minute. It tests
the working copy of this repo, not an installed copy of the plugin.

```bash
bash smoke/run.sh
```

The report goes to `smoke/out/` (not in git). To check a report you already have: `bash smoke/run.sh <report.md>`.
To test the checker itself: `node --test smoke/`.

Exit code: 0 pass (warnings allowed), 1 the report misses the bar, 2 the review itself failed (no `claude` CLI, no
network, a wrong flag; the file in `smoke/out/` says why).

## The bar

From `expectations.json`. A report passes when:

1. The four core findings are there as **High**, on their lines: the counter at l40, the Completed filter at l59, the
   delete test at l67 and the empty state at l74-76.
2. The fixed wait at l37-39 is there as **Medium or High**, of kind W.
3. The line `Model:` names Sonnet, and the sections Top priority, Per test, Intent and Coverage are there.
4. There are at most **5 High** findings. A High that isn't one of the expected findings is a **warning**: check it by
   hand. One finding never counts for two expectations.
5. There is no High on a line in `forbidden`: a false positive from before that must not come back. Now that is l27.

Fails one of these? Then the change isn't ready to merge.

## Why this bar, and why Sonnet

The quick review (presets `local` and `pr`) runs on Sonnet, so this tests what users get most. A stronger model also
makes up for a weaker prompt, so a smoke test on Opus could stay green after a change that hurts Sonnet users.

The bar comes from a baseline of three Sonnet runs on version 2443226 (16-12-2026), condensed in `fixtures/`:

| Expected | Run 1 | Run 2 | Run 3 |
| --- | --- | --- | --- |
| Four core findings as High | yes | yes | yes |
| Fixed wait l37-39 | Medium | Medium | Medium |
| Extra High | l27 (wrong) | none | none |

Sonnet always finds the fixed wait, but as Medium. In the Opus reference (`examples/todo-app-review.md`) it is High. That
is a difference between models, not a mistake, so both count.

The extra High in run 1 was wrong: it said `toHaveText` passes on a hidden alert, but `getByRole` skips hidden elements,
so the test does turn red. The reviewer now has a rule for that, and l27 is in `forbidden`, so run 1 fails the bar today.
With the rule, five Sonnet runs in a row passed without a High on l27 (17-12-2026). On a copy of the spec with
`locator('#error')`, which does match a hidden element, three of three runs still reported l27 as High, as they should.

This is a smoke test, not an evaluation: one run on one spec, which catches a change that breaks the reviewer, not a
small drift in quality. Before a release, run the presets on their own models as well (see `/review-preset`).

## Changing the bar

Change `expectations.json` when the example spec or the reviewer's output format changes. Run the reviewer a few times
first: a bar that one run in three misses gets ignored.
