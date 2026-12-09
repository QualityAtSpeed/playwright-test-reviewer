# Review: todos (2026-12-09)

**7 problems in 1 spec: 5 high, 1 medium, 1 low.**

## Top priority

1. todos.spec.js l67: click the "Delete Buy milk" button instead of calling `removeTodo(1)` with `page.evaluate`.
2. todos.spec.js l59: check the whole visible list (`toHaveText(['Buy milk'])`), so "Walk the dog" must be gone after the Completed filter.
3. todos.spec.js l40: check the exact counter text `'2 items left'` instead of `toContainText('items left')`.

| Spec | High | Medium | Low | Intent: deviates | Coverage: gaps |
| --- | --- | --- | --- | --- | --- |
| todos.spec.js | 5 | 1 | 1 | 0 of 7 tests | 3 (+4) |

---

## todos.spec.js

A small, readable spec with its own test data (reset and seed through the API), but four of the seven tests can stay green on exactly the bug their name is about.

### Per test

| Line | Test (short) | Promises | Proven by | Can fail? |
| --- | --- | --- | --- | --- |
| 14 | adds a todo with Enter | todo is added; input is cleared | l19; l20 | yes |
| 23 | error for an empty todo | error message shown | l27 | yes |
| 31 | adds two todos and counts them | two todos added; counter counts them | l39 (after fixed wait); l40 | no: counter not updated after adding slips through (H2); l39 reads once after a fixed wait (H1) |
| 43 | completed stays completed after reload | todo completed; still completed after reload | l47; l50 | yes |
| 53 | Completed filter shows only completed | completed todo shown; uncompleted todo hidden | l59 (already true before the filter click); nothing | no: Completed button does nothing (H3) |
| 62 | deletes with the delete button | delete button removes the todo | l69, but the button is never clicked | no: Delete button does nothing (H4) |
| 72 | hides the empty state when there are todos | #empty hidden with todos | l76 (already true before load() renders) | no: render shows the empty state with todos (H5) |

### High

#### H1 · l37–39 · kind W (fixed wait) · small

**Problem:** `waitForTimeout(500)` instead of waiting for the state, and then a one-time `count()` that doesn't wait (not web-first).
**False green if** adding renders an extra todo only after the server answers (e.g. `list.innerHTML = ''` in `render()` is lost, so items are appended twice): on a slow run l39 still passes, because `count()` reads the list once at 500 ms, before the extra item appears. On a slow run with a correct app the same line turns red. The state to wait for is "the list has 2 todos".

**Now** (line 37):
```js
  await page.waitForTimeout(500);

  expect(await page.locator('.todo').count()).toBe(2);
```
**Better:**
```js
  await expect(page.locator('.todo')).toHaveCount(2);
```

#### H2 · l40 · kind A (weak assertion) · small

**Problem:** "counts them" is checked with `toContainText('items left')`, which is already true after the page loads ("0 items left", index.html:103–104).
**False green if** the counter isn't updated after adding a todo: l40 still passes, because "0 items left" from the first `render()` in `load()` also contains "items left".

**Now** (line 40):
```js
  await expect(page.locator('#count')).toContainText('items left');
```
**Better:**
```js
  await expect(page.locator('#count')).toHaveText('2 items left');
```

#### H3 · l59 · kind B (test proves nothing) · small

**Problem:** the only assertion is that "Buy milk" is visible, which was already true before the Completed button was clicked; "only completed" (Walk the dog hidden) is never checked.
**False green if** the Completed button does nothing (no click handler, index.html:114–121): l59 still passes, because with the "All" filter "Buy milk" is visible too.

**Now** (line 59):
```js
  await expect(page.getByText('Buy milk')).toBeVisible();
```
**Better:**
```js
  await expect(page.locator('.todo label')).toHaveText(['Buy milk']);
```

#### H4 · l67 · kind O (other) · small

**Problem:** the test name promises "with the delete button", but the test calls the app function `removeTodo(1)` with `page.evaluate` and never clicks the button. It also hard-codes the id 1.
**False green if** the Delete button does nothing (the `click` listener at index.html:98 is missing): l69 still passes, because `removeTodo` is called directly.

**Now** (line 67):
```js
  await page.evaluate(() => removeTodo(1));
```
**Better:**
```js
  await page.getByRole('button', { name: 'Delete Buy milk' }).click();
```

#### H5 · l74–76 · kind B (test proves nothing) · small

**Problem:** `#empty` has the `hidden` attribute in the HTML (index.html:16), so `toBeHidden()` passes at once after `goto`, before `load()` has fetched and rendered the todos.
**False green if** `render()` shows the empty state when there are todos (e.g. index.html:105 becomes `todos.length === 0`): l76 still passes, because (1) `empty.hidden` is only set in `render()` (index.html:105), called from `load()` after `fetch('/api/todos')` (index.html:31–34); (2) before that, `#empty` is hidden by its `hidden` attribute (index.html:16); (3) the test only does `page.goto('/')`, which waits for the page's load event, not for that fetch.

**Now** (line 74):
```js
  await page.goto('/');

  await expect(page.locator('#empty')).toBeHidden();
```
**Better:**
```js
  await page.goto('/');
  await expect(page.locator('.todo label')).toHaveText(['Buy milk']);
  await expect(page.locator('#empty')).toBeHidden();
```

### Medium

#### M1 · l34–35 · kind O (other) · small

**Problem:** the second todo is typed before the first Enter is handled. The keydown handler clears the input only after the POST returns (index.html:110–111), so it can wipe "Walk the dog" that was just filled in.
**What goes wrong:** on a slow server reply the second Enter submits an empty input, the app shows "Please type a todo first." and only one todo is added: the test turns red by chance with a correct app.

**Now** (line 34):
```js
  await page.getByLabel('New todo').press('Enter');
  await page.getByLabel('New todo').fill('Walk the dog');
```
**Better:**
```js
  await page.getByLabel('New todo').press('Enter');
  await expect(page.getByLabel('New todo')).toHaveValue('');
  await page.getByLabel('New todo').fill('Walk the dog');
```

### Low

<details><summary>Small points (1)</summary>

- l16 · C (duplicated code) · the steps "fill New todo + press Enter" are repeated at l16–17, l33–34 and l35–36; a small `addTodo(page, title)` helper in the spec would do.

</details>

### To check

- l15–17 (also l32–34): `load()`'s GET (index.html:31–34) can in theory return after the POST of `addTodo` and overwrite `todos` with `[]`; whether that happens depends on when `page.goto` returns relative to that fetch. If it does, the test turns red by chance; waiting for `#count` to have text after `goto` would rule it out.

<details><summary>Reviewed and fine (4)</summary>

- l4–6: `/api/reset` before every test plus `workers: 1` (playwright.config.js:5–6, with a comment) gives every test its own clean data.
- l44, l54, l63, l73: data is seeded by the test itself through the API, not data that happens to be on the server.
- l28: `toHaveCount(0)` runs after l27 has waited for the error, so the POST has returned; it can fail if the app adds an empty todo.
- l47: `toHaveClass(/done/)` waits for the render after the PATCH reply, so the reload at l49 only happens after the server has saved.

</details>

### Intent: does each test match what it should test?

All 7 tests match their source; there are no specification documents or tickets in this repo, so every test relies only on the source.

<details><summary>Source per test (7)</summary>

| Line | Test | Source | Matches? |
| --- | --- | --- | --- |
| 14 | adds a todo with Enter | source only: index.html:108–112, 37–52 | yes |
| 23 | shows an error for an empty todo | source only: index.html:44–47, server.js:34 | yes |
| 31 | adds two todos and counts them | source only: index.html:103–104 | yes |
| 43 | a completed todo stays completed after a reload | source only: index.html:54–63, server.js:39–45 | yes |
| 53 | the Completed filter shows only completed todos | source only: index.html:71–75, 114–121 | yes |
| 62 | deletes a todo with the delete button | source only: index.html:94–98, 65–69 | yes |
| 72 | hides the empty state when there are todos | source only: index.html:16, 105 | yes |

</details>

### Coverage: which behaviour has no test yet?

1. **The empty state "Nothing to do." is shown when the list is empty.**
   Source: index.html:16, index.html:105.
   Tested elsewhere: no (searched tests/ for `#empty` and "Nothing to do"; tests/ only has tests/e2e/todos.spec.js).
   Broken without anything turning red: `render()` never un-hides `#empty`, so an empty list shows a blank page.
   Fits in: a test of its own (or next to test l72).
2. **The Active filter shows only uncompleted todos.**
   Source: index.html:22, index.html:72.
   Tested elsewhere: no (searched tests/ for "Active" and `data-filter`).
   Broken without anything turning red: the Active filter shows completed todos too, or nothing.
   Fits in: a test of its own, next to test l53.
3. **The counter counts only uncompleted todos.**
   Source: index.html:103–104.
   Tested elsewhere: no (searched tests/ for `#count` and "left"; only l40, which adds todos and doesn't complete one).
   Broken without anything turning red: completing a todo doesn't lower "items left".
   Fits in: test l43.

Plus 4 smaller gaps: unchecking a completed todo (index.html:59), the error hiding again after a successful add (index.html:49), a whitespace-only title giving the error (server.js:34), and the singular "1 item left" (index.html:104).
