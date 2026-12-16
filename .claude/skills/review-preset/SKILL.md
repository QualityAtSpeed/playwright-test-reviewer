---
name: review-preset
description: Review Playwright specs with a preset - a fixed choice of which specs, which mode and which model, per use. Presets - local (quick, only the problems), pr (the specs changed on this branch), coverage (only intent and coverage), impact (the specs that test the app code changed on this branch, only intent and coverage), new-spec (a thorough review of a new spec) and regression (a thorough review of the whole suite). Use when the user names a preset ("/review-preset pr", "review with the impact preset"). Without a preset name, a normal review stays one run of playwright-test-reviewer.
---

# Review with a preset

A preset fixes three choices, so a team reviews the same way each time:
- **Specs:** which specs to review.
- **Mode:** a quick review (one run of the agent `playwright-test-reviewer`), with or without intent and coverage, only
  intent and coverage, or a thorough review (the skill `thorough-review`).
- **Model:** which model the reviewer runs on.

Installed as a plugin, the agent is `playwright-test-reviewer:playwright-test-reviewer` and the thorough review is
`/playwright-test-reviewer:thorough-review`.

## The presets

Read `.claude/playwright-test-reviewer.project.md` first. If it has a section `## Presets` with a table in the form
below, its rows replace the default with the same name and add new ones; a default it leaves out stays. Otherwise use
these defaults:

| Preset | Specs | Mode | Model |
| --- | --- | --- | --- |
| local | named | quick, without intent and coverage | sonnet |
| pr | changed | quick | sonnet |
| coverage | named | only intent and coverage | opus |
| impact | impact | only intent and coverage | opus |
| new-spec | new | thorough | opus |
| regression | all | thorough | opus |

The user gives the preset and, for `named`, the specs: `/review-preset local tests/e2e/login.spec.js`. If the name isn't
a preset, list the presets with one line each and stop. If the user names specs for a preset whose specs aren't
`named`, use the specs the user named, and say so in one sentence.

**Model:** `haiku`, `sonnet`, `opus` or `fable`, or `session` for the model of this session. Pass it as the model of
every agent call (the `model` parameter of the Agent tool). If the Agent tool here can't take a model, or doesn't
accept this one, review on the model you can use and say in one sentence which model actually reviewed.

**When the model isn't available.** Claude Code doesn't always say so:
- A model the user isn't allowed to use (an organisation's list of allowed models) runs the reviewer on another model
  without an error: the newest allowed one of the same family, or the model of this session.
- A model the API can't reach (no access, or it doesn't exist) stops the agent with an error, and there is no report.
- On another provider (Bedrock, Vertex, Foundry) `opus` or `sonnet` can mean an older model, also without an error.

So check every report: its line `Model: …` under the title names the model that actually reviewed (for the thorough
review, the models of its runs). Compare it with the model of the preset by family and, for a full id, by version.
- **The same:** nothing to say.
- **Another model, or no line `Model:`:** say it in the first line of your answer, before the preset line:
  `⚠ The preset asks for <model>, but <model in the report> reviewed it. The review may find less than the preset was
  chosen for.` (without a line: `… but the report doesn't say which model reviewed it.`) Keep the report as it is.
  Don't run it again on another model yourself.
- **An error about the model** (for example `model_not_found`, "may not have access"): stop. Say which model the
  preset asks for, that it isn't available here, and that the user can run the preset with another model, for example
  `session`, or change the preset in the project file. Don't fall back to another model yourself.
- **`session`:** nothing to compare.

## The specs

The spec folder is the row "E2E specs" of the layout in the project file (default `tests/e2e/`); a spec ends in
`.spec.js` or `.spec.ts`. The base branch is `main`, or `master` if there is no `main`; the project file may name
another one under `## Presets` ("Base branch: develop"). Compare with the remote copy (`origin/<base>`) if there is
one: a local base branch can be behind, and then work that's already merged would count as changed. Don't fetch.

- **named:** the specs the user gives. None given: ask which ones.
- **changed:** the specs that differ between the base branch and the working tree: `git diff --name-only
  <base>...HEAD` plus `git status --porcelain` (changed, added, untracked), without deleted files.
- **new:** the specs that don't exist on the base branch (added or untracked). Exactly one: review it. More: ask which
  one. None: ask for a spec.
- **impact:** the specs that test application code changed on this branch.
  1. List the changed files under the row "Application source" (default `src/`), the same way as for `changed`.
     Leave out tests, styles and generated files.
  2. For each changed file, find the specs that reach it: a spec that names the file, the page or route it serves,
     an id, class or function from the changed lines, or that imports it. Use Grep over the spec folder; read a spec
     when the match is unclear.
  3. Pass the list of changed files to the reviewer in the task: "The application changed in: <files>. Look at intent
     and coverage of the behaviour in these files first." A spec that tests changed behaviour, but wasn't changed
     itself, is exactly what this preset is for.
  4. No spec reaches a changed file: say which files changed and that no spec tests them; that is a coverage gap in
     itself. Stop there.
- **all:** every spec in the spec folder.

Nothing to review (no changed specs, no changed application code): say so in one sentence and stop.

**More than 5 specs:** the reviewer takes at most 5 per call (see its description).
- For `all`, say before you start how many specs and how many groups of 5, and what it costs: a thorough review is
  about five times a quick one (about 750k tokens per group of 3 specs, measured). Wait for a yes. Then review the
  groups one after the other, folder by folder.
- For the other presets, ask which 5 first, as with a normal review.

## The mode

- **quick:** one agent call with the specs.
- **quick, without intent and coverage:** the same, adding "without intent and coverage" to the task.
- **only intent and coverage:** the same, adding "only intent and coverage" to the task.
- **thorough:** follow the skill `thorough-review` for the specs, with the model of the preset for every agent call in
  it (the three runs, the intent-and-coverage run, merging and re-reading).

Save and report as the reviewer's description and `thorough-review` say. Start your answer with one line:
`Preset <name>: <specs>, <mode>, <model>.` For `impact`, add one line with the changed application files.
