# Review: todos (2026-12-16)

**6 problems in 1 spec: 4 high, 1 medium, 1 low.**

Model: claude-sonnet-5-5.

<!-- Condensed: the headings of Sonnet baseline run 2 (16-12-2026), word for word; the body text is left out. -->

## Top priority

1. todos l67: the "delete button" test never clicks the button.
2. todos l76 and l59: both assertions can pass on a broken app.
3. todos l40: the count test only checks the text "items left", not the number.

## todos

### Per test

### High

#### H1 · l40 · kind A (weak assertion) · small

#### H2 · l59 · kind A (weak assertion) · small

#### H3 · l67 · kind O (other) · small

#### H4 · l74-76 · kind B (test proves nothing) · small

### Medium

#### M1 · l37-39 · kind W (fixed wait) · small

### Low

### To check

### Intent: does each test match what it should test?

### Coverage: which behaviour has no test yet?
