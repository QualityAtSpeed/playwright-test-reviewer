# Review: todos (2026-12-16)

**8 problems in 1 spec: 4 high, 1 medium, 3 low.**

Model: claude-sonnet-5-5.

<!-- Condensed: the headings of Sonnet baseline run 3 (16-12-2026), word for word; the body text is left out. -->

## Top priority

1. todos l67: click the real Delete button instead of calling `removeTodo(1)` through `page.evaluate`.
2. todos l59: assert that "Walk the dog" is gone in the Completed filter.
3. todos l40: assert the exact count text `2 items left`, and replace the fixed wait at l37.

## todos

### Per test

### High

#### H1 · l40 · kind A (weak assertion) · small

#### H2 · l59 · kind B (test proves nothing) · small

#### H3 · l67 · kind O (other) · small

#### H4 · l76 · kind B (test proves nothing) · small

### Medium

#### M1 · l37-39 · kind W (fixed wait) · small

### Low

### To check

### Intent: does each test match what it should test?

### Coverage: which behaviour has no test yet?
