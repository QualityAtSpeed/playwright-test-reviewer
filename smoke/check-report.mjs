#!/usr/bin/env node
// Smoke test check: does one review report of the example spec meet the bar in expectations.json?
//
//   node smoke/check-report.mjs <report.md> [expectations.json]
//
// Exit code: 0 the report meets the bar (warnings allowed), 1 it does not, 2 wrong call or unreadable file.
// The bar comes from a Sonnet baseline of 3 runs on 16-12-2026 (see smoke/README.md). No dependencies.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// A finding heading: "#### H2 · l40 · kind A (weak assertion) · small" or "#### M1 · l37–39 · kind W ...".
const FINDING = /^####\s+([HM])(\d+)\s+·\s+l(\d+)(?:\s*[–-]\s*l?(\d+))?\s+·\s+kind\s+([A-Z])\b/;

export function parseFindings(report) {
  const findings = [];
  for (const line of report.split('\n')) {
    const m = FINDING.exec(line.trim());
    if (!m) continue;
    const from = Number(m[3]);
    const to = m[4] ? Number(m[4]) : from;
    findings.push({
      id: `${m[1]}${m[2]}`,
      severity: m[1] === 'H' ? 'High' : 'Medium',
      from,
      to,
      kind: m[5],
    });
  }
  return findings;
}

export function modelOf(report) {
  const m = /^Model:\s*(.+?)\.?\s*$/m.exec(report);
  return m ? m[1] : null;
}

const overlaps = (f, [from, to]) => f.from <= to && f.to >= from;
const range = ([from, to]) => (from === to ? `l${from}` : `l${from}-${to}`);
const at = (f) => (f.from === f.to ? `l${f.from}` : `l${f.from}-${f.to}`);

// Returns { ok, results: [{ status: 'pass'|'fail'|'warn', text }] }.
export function checkReport(report, exp) {
  const results = [];
  const pass = (text) => results.push({ status: 'pass', text });
  const fail = (text) => results.push({ status: 'fail', text });
  const warn = (text) => results.push({ status: 'warn', text });

  const findings = parseFindings(report);
  const highs = findings.filter((f) => f.severity === 'High');
  const used = new Set();

  // 1. The core findings, each as a High on its line.
  for (const core of exp.core) {
    const hit = highs.find((f) => !used.has(f) && overlaps(f, core.lines));
    if (hit) {
      used.add(hit);
      pass(`core ${range(core.lines)} found as High (${hit.id}): ${core.what}`);
    } else {
      const lower = findings.find((f) => overlaps(f, core.lines));
      fail(
        lower
          ? `core ${range(core.lines)} only as ${lower.severity} (${lower.id}), expected High: ${core.what}`
          : `core ${range(core.lines)} missing: ${core.what}`,
      );
    }
  }

  // 2. The fixed wait, as one of the allowed severities and of its kind.
  const w = exp.wait;
  const waitHit = findings.find(
    (f) => !used.has(f) && overlaps(f, w.lines) && f.kind === w.kind && w.severities.includes(f.severity),
  );
  if (waitHit) {
    used.add(waitHit);
    pass(`wait ${range(w.lines)} found as ${waitHit.severity} (${waitHit.id}, kind ${waitHit.kind}): ${w.what}`);
  } else {
    fail(`wait ${range(w.lines)} missing as ${w.severities.join(' or ')} of kind ${w.kind}: ${w.what}`);
  }

  // 3. The model line and the sections.
  const model = modelOf(report);
  if (!model) fail('no "Model:" line under the title');
  else if (!model.toLowerCase().includes(exp.model)) fail(`reviewed by ${model}, expected ${exp.model}`);
  else pass(`model: ${model}`);

  const missing = exp.sections.filter((s) => !report.split('\n').some((l) => l.startsWith(s)));
  if (missing.length) fail(`sections missing: ${missing.join(', ')}`);
  else pass(`all sections present (${exp.sections.length})`);

  // 4. At most maxHigh High findings; an extra High beyond the expected ones is a warning.
  if (highs.length > exp.maxHigh) fail(`${highs.length} High findings, at most ${exp.maxHigh}`);
  else pass(`${highs.length} High findings (at most ${exp.maxHigh})`);

  // 5. No High on a line that is known to be fine (a false positive from before).
  for (const bad of exp.forbidden ?? []) {
    const hit = highs.find((f) => !used.has(f) && overlaps(f, bad.lines));
    if (hit) {
      used.add(hit);
      fail(`false positive ${hit.id} at ${at(hit)}: ${bad.what}`);
    } else {
      pass(`no High on ${range(bad.lines)}: ${bad.what}`);
    }
  }

  for (const f of highs.filter((h) => !used.has(h))) {
    warn(`extra High ${f.id} at ${at(f)} (kind ${f.kind}): not one of the expected findings, check it by hand`);
  }

  return { ok: !results.some((r) => r.status === 'fail'), results };
}

const ICON = { pass: '✅', fail: '❌', warn: '⚠️ ' };

function main(argv) {
  const [reportPath, expPath = join(dirname(fileURLToPath(import.meta.url)), 'expectations.json')] = argv;
  if (!reportPath) {
    console.error('usage: node smoke/check-report.mjs <report.md> [expectations.json]');
    return 2;
  }
  let report, exp;
  try {
    report = readFileSync(reportPath, 'utf8');
    exp = JSON.parse(readFileSync(expPath, 'utf8'));
  } catch (err) {
    console.error(`cannot read input: ${err.message}`);
    return 2;
  }
  const { ok, results } = checkReport(report, exp);
  for (const r of results) console.log(`${ICON[r.status]} ${r.text}`);
  const warnings = results.filter((r) => r.status === 'warn').length;
  console.log(ok ? `\nSMOKE PASS${warnings ? ` (${warnings} warning${warnings > 1 ? 's' : ''})` : ''}` : '\nSMOKE FAIL');
  return ok ? 0 : 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main(process.argv.slice(2));
}
