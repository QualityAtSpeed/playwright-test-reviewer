// node --test smoke/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkReport, parseFindings, modelOf } from './check-report.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const exp = JSON.parse(read('./expectations.json'));
const run = (n) => read(`./fixtures/baseline-run${n}.md`);
const statuses = (r, s) => r.results.filter((x) => x.status === s).map((x) => x.text);

test('parses findings with single lines, ranges and en dashes', () => {
  const f = parseFindings('#### H1 · l37–39 · kind W (fixed wait) · small\n#### M2 · l40 · kind A (x) · small\n#### H3 · l74-76 · kind B (y)');
  assert.deepEqual(f, [
    { id: 'H1', severity: 'High', from: 37, to: 39, kind: 'W' },
    { id: 'M2', severity: 'Medium', from: 40, to: 40, kind: 'A' },
    { id: 'H3', severity: 'High', from: 74, to: 76, kind: 'B' },
  ]);
});

test('reads the model line without the full stop', () => {
  assert.equal(modelOf('# R\n\nModel: claude-sonnet-5-5.\n'), 'claude-sonnet-5-5');
  assert.equal(modelOf('# R\n'), null);
});

test('baseline runs 2 and 3 pass without warnings', () => {
  for (const n of [2, 3]) {
    const r = checkReport(run(n), exp);
    assert.equal(r.ok, true, `run ${n}: ${statuses(r, 'fail').join('; ')}`);
    assert.deepEqual(statuses(r, 'warn'), []);
  }
});

test('baseline run 1 fails only on the false positive at l27', () => {
  const r = checkReport(run(1), exp);
  assert.equal(r.ok, false);
  const fails = statuses(r, 'fail');
  assert.equal(fails.length, 1);
  assert.match(fails[0], /^false positive H1 at l27/);
  assert.deepEqual(statuses(r, 'warn'), []);
});

test('an extra High on a line that is not forbidden is only a warning', () => {
  const r = checkReport(run(1).replace('#### H1 · l27', '#### H1 · l20'), exp);
  assert.equal(r.ok, true, statuses(r, 'fail').join('; '));
  const warns = statuses(r, 'warn');
  assert.equal(warns.length, 1);
  assert.match(warns[0], /H1 at l20/);
});

test('the Opus reference meets the findings bar (fixed wait as High) but has no model line', () => {
  const r = checkReport(read('../examples/todo-app-review.md'), exp);
  assert.deepEqual(statuses(r, 'fail'), ['no "Model:" line under the title']);
  assert.deepEqual(statuses(r, 'warn'), []);
});

test('fails when a core finding is missing', () => {
  const r = checkReport(run(2).replace('#### H3 · l67 · kind O (other) · small', ''), exp);
  assert.equal(r.ok, false);
  assert.ok(statuses(r, 'fail').some((t) => t.startsWith('core l67 missing')));
});

test('fails when a core finding is only Medium', () => {
  const r = checkReport(run(2).replace('#### H1 · l40', '#### M9 · l40'), exp);
  assert.equal(r.ok, false);
  assert.ok(statuses(r, 'fail').some((t) => t.startsWith('core l40 only as Medium (M9)')));
});

test('fails when the fixed wait is missing or has another kind', () => {
  const gone = checkReport(run(2).replace('#### M1 · l37-39 · kind W (fixed wait) · small', ''), exp);
  assert.ok(statuses(gone, 'fail').some((t) => t.startsWith('wait l37-39 missing')));
  const other = checkReport(run(2).replace('#### M1 · l37-39 · kind W', '#### M1 · l37-39 · kind A'), exp);
  assert.equal(other.ok, false);
});

test('fails on another model, a missing model line or a missing section', () => {
  assert.equal(checkReport(run(2).replace('claude-sonnet-5-5', 'claude-opus-5-5'), exp).ok, false);
  assert.equal(checkReport(run(2).replace(/^Model:.*$/m, ''), exp).ok, false);
  const r = checkReport(run(2).replace('### Coverage', '### Something else'), exp);
  assert.ok(statuses(r, 'fail').some((t) => t.includes('### Coverage')));
});

test('fails above maxHigh High findings', () => {
  const extra = '\n#### H8 · l10 · kind A (x) · small\n#### H9 · l12 · kind A (x) · small\n';
  const r = checkReport(run(1).replace('### Medium', `${extra}\n### Medium`), exp);
  assert.equal(r.ok, false);
  assert.ok(statuses(r, 'fail').some((t) => t.startsWith('7 High findings')));
});

test('one finding cannot count for two expectations', () => {
  // A single High spanning l37-40 could match both l40 (core) and the wait; the wait must be its own finding.
  const report = run(2)
    .replace('#### H1 · l40 · kind A (weak assertion) · small', '#### H1 · l37-40 · kind W (fixed wait) · small')
    .replace('#### M1 · l37-39 · kind W (fixed wait) · small', '');
  const r = checkReport(report, exp);
  assert.ok(statuses(r, 'fail').some((t) => t.startsWith('wait l37-39 missing')));
});
