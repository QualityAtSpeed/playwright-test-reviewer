# Verifying a finding

A severity is a judgement. Whether a test really is false green, you only know once you have seen it. This page shows
how to check a finding and prove that a fix adds something.

## Which findings to check

- **High:** every high finding comes with a sentence *"False green if …"*: the bug in the app the test would let
  through. That sentence is your experiment.
- **Medium:** check before you fix. In testing so far, medium findings were often already caught by another line in
  the test.
- **Low:** maintenance and style. Nothing to prove; fix them when you're in the file anyway.

## The four steps

1. **Put the bug in.** Temporarily add exactly the bug from the "False green if" sentence to the application source.
   Mark the line (for example with `// TEMPORARY`), so you don't forget to restore it.
2. **Run the old test.** If it stays green, the finding is right. If it turns red, the test already catches the bug:
   skip the fix.
3. **Apply the fix** in the spec and run it again. Now the test should be red.
4. **Restore the source** and run it again. Now the test should be green.

Only when all three outcomes match (green, red, green) have you proven that the fix adds something. Then clean up: test
results and temporary files out, and check that the source really is back as it was (`git diff` on the source should
be empty).

## Races

A race is a test that looks before the page is ready: it checks that something is hidden, empty or unchanged before
the app has rendered, loaded or hidden it. On a fast machine the old test often catches the bug by accident, because the
page happens to be ready in time. On a slower CI runner it isn't.

So when you check a race, also delay the request the page waits for, in a temporary copy of the spec:

```js
await page.route('**/api/<path>', async (route) => {
  await new Promise((r) => setTimeout(r, 2000));
  await route.continue();
});
```

Then do the four steps with the delay in place. In testing, two of seven high findings only showed up this way: without
the delay, the old test turned red and the finding seemed wrong.

## Pitfalls

- **A bug that's too big proves nothing.** If the whole page breaks, the test turns red for a different reason. Choose
  a small bug at exactly the spot the finding names: "the button does nothing", "the server saves nothing".
- **A bug that isn't visible proves nothing either.** Check that the test data makes the bug visible. A bug in escaping
  text, for example, only shows if the test data contains characters like `<` or `"`.
- **One run is one run.** A flaky test can be green or red by chance. If an outcome surprises you, run it a few times.

## Delivering the fix

- One branch and one PR per spec, with only changes to the spec. That keeps the review of the PR small.
- In the PR description, say which findings you fixed, that you checked them with a bug in the source, and which you
  deliberately skipped, with the reason. That way the reviewer of the PR doesn't have to redo the work.
- Reports of the reviewer don't belong in git. They describe the spec as it was, and the line numbers are off as soon as
  you change something.
