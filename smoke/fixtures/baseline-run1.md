# Review: todos (2026-12-16)

**8 problems in 1 spec: 5 high, 1 medium, 2 low.**

Model: claude-sonnet-5-5.

<!-- Condensed: the headings of Sonnet baseline run 1 (16-12-2026), word for word; the body text is left out. -->

## Top priority

1. todos l59: the Completed filter test never checks that the active todo is hidden.
2. todos l67: the "delete button" test calls `removeTodo(1)` directly and never clicks the button.
3. todos l76: `#empty` is already hidden in the HTML before the list loads.

## todos

### Per test

### High

#### H1 · l27 · kind A (weak assertion) · small

#### H2 · l40 · kind A (weak assertion) · small

#### H3 · l59 · kind A (weak assertion) · small

#### H4 · l67 · kind O (other) · small

#### H5 · l76 · kind B (test proves nothing) · small

### Medium

#### M1 · l37 · kind W (fixed wait) · small

### Low

### To check

### Intent: does each test match what it should test?

### Coverage: which behaviour has no test yet?
