# Project file for the Playwright Test Reviewer

Copy this file to `.claude/playwright-test-reviewer.project.md` in your repo and fill it in. Leave out what matches the
defaults.

## Layout

| What | Where |
| --- | --- |
| E2E specs | `e2e/` |
| Helpers and page objects | `e2e/pages/`, `e2e/support/` |
| Test data and fixtures | `e2e/fixtures/` |
| Application source | `apps/web/src/` (client), `apps/api/src/` (server) |
| Other tests (for coverage) | `apps/*/test/` |
| Specifications and tickets (for intent) | `docs/requirements/`, `docs/decisions/` |

## Rules

- Log in through the `loginAs(page, user)` helper in `e2e/support/auth.ts`. A spec that fills the login form itself
  for another purpose than testing the login is a copy (kind C).
- Test data comes from the seed in `apps/api/seed/`. Users are named after the roles in `seed/users.ts` (for example
  Jane Admin and John Viewer); never real names.
- Each requirement in `docs/requirements/` has an id like `REQ-12`. A test that names that id in a comment has that
  requirement as its source for intent.
