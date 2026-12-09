# Example: a todo app

A small todo app with a Playwright spec, and the report the reviewer wrote about it. Everything is here, so you can run
the tests, read the report and check the findings yourself.

| Path | What |
| --- | --- |
| `todo-app/src/` | The app: a Node server and one HTML page, no dependencies |
| `todo-app/tests/e2e/todos.spec.js` | The spec: 7 tests, all green |
| `todo-app-review.md` | The report of one normal review of that spec |

## The spec

The spec was written for this example. Three tests are fine. The others have mistakes that are common in real test
suites: a fixed wait, an assertion that is already true before the action, a test that calls an app function instead of
clicking the button it names, and a check that passes before the page has loaded its data. The reviewer was not told
any of this.

## The findings, checked

Each high finding was checked against a broken app, as described in
[Verifying a finding](../docs/verifying-findings.md): put the bug from "False green if" in the source, run the old test,
apply the fix, restore the source.

| Finding | Bug put in the app | Old test | With fix | Source restored |
| --- | --- | --- | --- | --- |
| H2 · l40 counter | The counter is not updated after adding | green | red | green |
| H3 · l59 Completed filter | The filter buttons do nothing | green | red | green |
| H4 · l67 delete button | The Delete button has no click handler | green | red | green |
| H5 · l74-76 empty state | The empty state shows when there are todos | **red** | red | green |
| H5, with a 2-second delay on `GET /api/todos` | The same | green | red | green |
| H1 · l37-39 fixed wait | The list is not cleared before rendering | **red** | – | – |

What this shows:

- **H2, H3 and H4 are right:** the old test lets the bug through, the fix catches it.
- **H5 is a race.** On a fast machine the old test turns red by accident, because the page has loaded before the check.
  With the request delayed, as on a slow CI runner, the old test stays green. See [races](../docs/verifying-findings.md#races).
- **H1 is half right.** The fixed `waitForTimeout(500)` is a real problem: on a slow run the test fails or passes by
  chance. But the concrete bug in its "False green if" sentence doesn't hold: with that bug the old test turns red.
  This is why you check a finding before you act on it.
- The medium finding (M1) and the low point were not checked.

## Run it yourself

```bash
cd examples/todo-app
npm install
npx playwright install chromium
npx playwright test
```

The app runs on port 3100. To review the spec yourself, copy the agent from `.claude/agents/` into the `todo-app`
folder's `.claude/agents/`, open Claude Code there and ask: *review tests/e2e/todos.spec.js*. Your report will differ in
details from this one: every run is a little different. That's what the thorough review is for.
