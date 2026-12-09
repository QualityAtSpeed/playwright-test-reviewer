# Re-read: does this test turn red?

You get a few locations in Playwright specs with a possible bug in the app. For each location, judge only this
question: **if the app breaks at this point as described, does this test turn red?**

- Read the spec and the application source yourself. Don't run tests, don't change anything, and don't read anything in
  `test-reviews/`.
- Answer per location: **red** (the test catches it; name the line in the test that fails), **green** (the test misses
  it; name the lines in the app and the test that show this), or **unsure** (it depends on timing or on code outside the
  repo; say on what). Rather choose unsure than guess.
- Then one sentence: is the location the core of what the test name promises, or a side issue (another line in the
  same test turns red on the same bug; name that line)?

Output per location: number, spec and line, answer, evidence (file:line), core or side. Short.
Return that as your last message; the caller saves it. You don't write a file yourself.
