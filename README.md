# Playwright Test Reviewer

A [Claude Code](https://claude.com/claude-code) agent that reviews Playwright specs and finds the tests you can't
trust: tests that stay green while the app is broken, plus fixed waits, guessing locators, tests that depend on each
other and duplicated helpers.

You give it a spec. A few minutes later you get a report with every issue, how serious it is, and a fix.

## Why

A green test suite feels safe. But a test that passes while the feature it covers is broken gives you confidence you
haven't earned. You rarely spot that by reading quickly, and CI won't tell you either.

The reviewer is built to find those tests, and to tell you exactly how to check its claim yourself.

## What it is not

- It doesn't write tests or change your code. It only gives advice.
- It reviews Playwright end-to-end specs, not unit or API tests.
- It doesn't replace your judgement. Severity is an opinion; whether a test really lets a bug through, you see when you
  put that bug in the code (see [Verifying a finding](docs/verifying-findings.md)).

## How it works

The reviewer reads the spec, plus everything it depends on: helpers, page objects, fixtures and the application's
source code. Only with the source next to it can it tell what the app really does, and so whether a test can fail.

For every test it asks three questions:

1. **Promise:** what does the test name promise? "Shows a message and keeps the form open" is two promises.
2. **Proof:** which lines prove each promise?
3. **Can it fail?** Suppose there is a bug in the source that breaks exactly this promise: the button does nothing, the
   server saves nothing. Does the test turn red?

For that last question it walks through a fixed list of pitfalls, such as:

- **Already true before the action.** The test checks something that was always there.
- **A lower bound.** `toBeGreaterThan(0)` also passes with one item instead of five.
- **A loop over an empty list.** If the selector finds nothing, the loop never runs and the test passes.
- **Promise all, test one.** The test name says "the filter works for every status", but the test only tries "Open".
- **Bypassing the UI.** The test calls an app function with `page.evaluate` instead of clicking the button.

On top of that it looks for seven kinds of problems: unmanaged test data, weak assertions, tests that prove nothing,
unstable locators, fixed waits, duplicated code (also across specs) and other issues, such as tests that depend on each
other. It also knows the exceptions: a `.first()` in a test that checks sorting is fine.

After the problems it asks two more questions:

- **Intent:** does each test test what it should? It looks up the source of the promise in your repo: a specification,
  a ticket number in a comment, or else the comments and source code.
- **Coverage:** which behaviour on the page has no test yet? Before it calls something a gap, it checks your other
  e2e, unit and API tests.

Both are suggestions, not errors. Whether a gap is worth a test is up to your team.

### Severity: what happens when the app breaks?

Severity depends on the consequence, not on the kind of problem. A fixed wait that only costs time is **medium**. A
fixed wait that lets the test pass by luck is **high**.

An issue is only **high** if the reviewer can name a concrete bug that keeps the test green, and the line that still
passes. The report says so in one sentence, for example:

> *False green if the server saves nothing: line 46 still passes, because it only checks that the form is closed.*

That sentence is something you can check. Put that bug in the code and run the old test. If it stays green, the
reviewer was right.

**Medium** is less certain: check it before you change anything. **Low** is small stuff that doesn't break the test
now, like duplicated code that is still identical or a locator that could be better.

### Fixes

Every high and medium issue comes with a fix. For a small fix you get the current code, copied literally from the
spec, and the better version, ready to paste. For a larger fix you get numbered steps with file and line, and the
pitfalls to watch for.

## Installation

### As a plugin

This repo is a Claude Code plugin and its own marketplace. In Claude Code:

```
/plugin marketplace add QualityAtSpeed/playwright-test-reviewer
/plugin install playwright-test-reviewer@playwright-test-reviewer
```

To give everyone who works on your project the reviewer, add this to the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "playwright-test-reviewer": {
      "source": { "source": "github", "repo": "QualityAtSpeed/playwright-test-reviewer" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": {
    "playwright-test-reviewer@playwright-test-reviewer": true
  }
}
```

Each person then installs it once per clone, from the project folder in a terminal:

```bash
claude plugin marketplace add QualityAtSpeed/playwright-test-reviewer --scope project
claude plugin install playwright-test-reviewer@playwright-test-reviewer --scope project
git checkout -- .claude/settings.json
claude plugin list
```

- **The marketplace comes first.** The `claude` command doesn't pick it up from `.claude/settings.json` by itself, so
  `plugin install` alone says the plugin is not found.
- **`marketplace add` rewrites the shared `.claude/settings.json`:** it drops `autoUpdate` and reorders the keys. The
  `git checkout` puts it back; don't commit that change. The plugin keeps working.
- **`plugin list`** should show `playwright-test-reviewer@playwright-test-reviewer`, scope project, enabled.
- **Start a new Claude Code session** to use it. A session that was already running doesn't see the plugin.

Without `autoUpdate`, updates come with `claude plugin marketplace update playwright-test-reviewer`. To stay on one
version, add `"ref"` with a tag or commit to the `source`.

As a plugin the names get a prefix: the agent is `playwright-test-reviewer:playwright-test-reviewer` and the thorough
review is `/playwright-test-reviewer:thorough-review`. A plain "review tests/e2e/login.spec.js" still finds the agent.

The plugin uses the default project layout (specs in `tests/e2e/`, source in `src/`). If yours is different, add a
project file (below).

### By copying the files

Copy the agent and the skill into your project:

```
.claude/agents/playwright-test-reviewer.md
.claude/skills/thorough-review/
```

If your layout differs from the default, add a project file (below) rather than editing the agent, so you can take
a new version of the agent as it is.

### The project file

The reviewer first reads `.claude/playwright-test-reviewer.project.md` in your repo, if it's there. Commit it, so
everyone gets the same review. It has these parts:

- **Layout:** a table with the same rows as the defaults in the agent. A row you leave out keeps its default.
- **Rules:** anything the reviewer should know about your project: shared helpers it should expect specs to use, where
  requirements live, which code is server-side, conventions for test data.
- **Presets** (optional): your own presets, see [Presets](#presets).

The project file adds context. It can't change the report, the fixed severities, or the rule that the reviewer only
gives advice. See [`examples/playwright-test-reviewer.project.md`](examples/playwright-test-reviewer.project.md).

## Usage

In Claude Code, from your project folder:

```
review tests/e2e/login.spec.js
```

| You want | Ask for |
| --- | --- |
| A quick review: one run, about 4 minutes. Use it for every pull request that touches tests, and to explore a spec. | `review tests/e2e/<spec>.spec.js` |
| A thorough review: three runs merged by voting, a re-read of what only one run saw, and a separate run for intent and coverage. About five times the cost. Use it for a spec you're going to improve, or a pull request that changes many tests. | `/thorough-review tests/e2e/<spec>.spec.js` |
| Only intent and coverage | `review tests/e2e/<spec>.spec.js, only intent and coverage` |
| Only the problems | `review tests/e2e/<spec>.spec.js, without intent and coverage` |

Review at most five specs at a time. The more specs, the less attention each one gets; with more than five, the
reviewer suggests a selection first.

After a quick review, Claude reminds you that `/thorough-review` exists for more detail, and when it's worth it.

The report is saved as `test-reviews/<date>-<name>.md`. You may want to add `test-reviews/` to your `.gitignore`.

### Presets

A preset fixes which specs, which mode and which model, so a team reviews the same way each time:

```
/review-preset pr
/review-preset local tests/e2e/login.spec.js
```

Installed as a plugin: `/playwright-test-reviewer:review-preset pr`.

| Preset | Use it for | Specs | Mode | Model |
| --- | --- | --- | --- | --- |
| `local` | A quick look while you work | The ones you name | Quick, only the problems | Sonnet |
| `pr` | A pull request | The specs changed on your branch | Quick | Sonnet |
| `coverage` | Planning new tests | The ones you name | Only intent and coverage | Opus |
| `impact` | A pull request that changes the app | The specs that test the app code changed on your branch | Only intent and coverage, starting with the changed behaviour | Opus |
| `new-spec` | A new spec, before it's merged | The spec that's new on your branch | Thorough | Opus |
| `regression` | The whole suite, now and then | All specs, in groups of 5, after you confirm the cost | Thorough | Opus |

`impact` catches what `pr` can't see: a change in the app whose tests weren't touched. "Changed on your branch" means
compared with `main` (or `master`), including uncommitted work.

**Why these models.** Measured on ten specs of an application in use, three runs per model. For the problems, against an
answer key that was checked by hand: Sonnet and Opus found about as much, Opus raised the fewest false alarms, Haiku
raised too many to trust, and Fable varied too much between runs. So the quick presets use Sonnet, which is about as
good and faster, and the thorough presets use Opus, where a false alarm costs the most time. For intent and coverage,
against ten faults planted on purpose (five tests removed, five tests changed so they no longer did what their name
says): Opus found 8.7 of 10 on average and every removed test in every run, Fable 8.0, Sonnet 5.3 and Haiku 5.0. Sonnet
missed about half of the removed tests. So `coverage` and `impact` use Opus.

**Your own presets.** Add a section `## Presets` to the project file, with a table in the same form (Preset, Specs,
Mode, Model). A row with the name of a default replaces it; a new name adds a preset. Specs: `named`, `changed`, `new`,
`impact` or `all`. Mode: `quick`, `quick, without intent and coverage`, `only intent and coverage` or `thorough`. Model:
`haiku`, `sonnet`, `opus`, `fable` or `session` (the model of your session). Under the table you can name another base
branch: `Base branch: develop`. The presets compare with `origin/<base>` when it exists, so a local branch that is
behind does not count merged work as changed.

Every report says under its title which model reviewed it.

**When the model isn't available.** If a preset asks for a model you can't use, Claude Code doesn't always tell you:

| Case | What happens | What the preset does |
| --- | --- | --- |
| Your organisation doesn't allow the model | The reviewer runs on another model, without an error | Warns in the first line of its answer which model reviewed instead, and keeps the report |
| The API can't reach the model (no access) | The reviewer stops with an error, no report | Says so, and suggests another model or `session` |
| Another provider (Bedrock, Vertex, Foundry) | `opus` or `sonnet` can mean an older model there | Warns, as in the first row, when the report names another model |

The preset never switches to another model by itself. To use the model of your session, set the model of a preset to
`session` in the project file.

### Reading the report

| Section | What it means | What you do |
| --- | --- | --- |
| Top priority | The list to start with | Start here |
| High | The test lets a bug through on the core of its promise | Fix it |
| Medium | Less certain | Check first, then change |
| Low | Small points | Take them along when you're in the spec anyway |
| To check | The reviewer is unsure | Look yourself |
| Intent and coverage | Suggestions | Read the specification or ticket first |

See [the example](examples/) for a report on a small todo app, with every high finding checked against a broken app.

## How it was tested

An AI reviewer always sounds convinced. That doesn't make it right. While building it, I ran it more than a hundred
times across about ten versions, in three ways:

1. **Faults I planted myself.** I deliberately weakened existing tests and kept an answer key. A version only counted as
   stable after **two rounds in a row** without any change in between.
2. **Tests with nothing wrong.** On a set of five clean specs, an earlier version reported **zero false issues**.
3. **Findings checked against a broken app.** For each finding: put the bug in the source, run the old test (green
   means the finding is right), apply the fix (now red), restore the source (green again).

As a final check, on three real specs from an application in use:

- **7 of 7 high findings were right.** Two of them only showed up when the page was slowed down, as on a busy CI
  runner (see [races](docs/verifying-findings.md#races)).
- **1 of 3 medium findings was right.** For the other two, the old test already caught the bug.

That's a small sample. The lesson so far: act on a high finding, check a medium one first.

Before a change is merged, a [smoke test](smoke/README.md) reviews the example spec on Sonnet and checks the report
against a fixed bar: `bash smoke/run.sh`, about a minute.

## Cost

Measured on three specs:

| Review | Tokens | Time |
| --- | --- | --- |
| Quick (1 run) | about 155k | about 4 min |
| Thorough (4 runs, merge, re-read) | about 750k | about 6 min |

## Files

| Path | What |
| --- | --- |
| `.claude/agents/playwright-test-reviewer.md` | The reviewer |
| `.claude/skills/thorough-review/` | The thorough review: three runs, merging, re-reading |
| `.claude/skills/review-preset/` | The presets |
| `docs/verifying-findings.md` | How to check a finding and prove a fix |
| `.claude-plugin/` | The plugin and marketplace manifests |
| `smoke/` | The smoke test: one review of the example spec, checked against a fixed bar |
| `examples/` | A small todo app, a spec, the reviewer's report on it and the findings checked, and an example project file |
| `LICENSE` | MIT |

## License

MIT, see [LICENSE](LICENSE).
