import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/backlog.mjs', import.meta.url));
const HEAD = '| Score | Ref | Item | Type | Effort | Value | Depends | Now |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n';

function project(t, backlog, changelog) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'runway-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'BACKLOG.md');
  if (backlog) fs.writeFileSync(file, backlog);
  if (changelog) fs.writeFileSync(path.join(dir, 'CHANGELOG.md'), changelog);
  return {
    file,
    run: (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; },
    read: () => fs.readFileSync(file, 'utf8'),
  };
}
const detail = (ref, title, depends = '—') => `#### ${title}\n\n**Ref:** ${ref}\n**Type:** feature\n**Depends:** ${depends}\n**Why** — Because.\n`;
const backlog = (rows, details) => `# Backlog\n\n## Next up\n\nNo open items.\n\n## By domain\n\n### App\n\n${HEAD}${rows.join('\n')}\n\n---\n\n## Open\n\n### App\n\n${details.join('\n')}\n---\n\n## Backlog rules\n\nRules.\n`;
const refs = (text, from, to) => [...text.split(from)[1].split(to)[0].matchAll(/^\| \S+ \| R(\d+) \|/gm)].map((m) => Number(m[1]));
const nextUp = (text) => refs(text, '## 🎯 Next up', '## 🧭 By domain');
const domain = (text) => refs(text, '## 🧭 By domain', '## 📝 Open');

test('init creates an up-to-date backlog and never overwrites one', (t) => {
  const p = project(t);
  assert.equal(p.run('init', 'Web app', 'API').code, 0);
  assert.match(p.read(), /### Web app\n\nNo open items\.\n\n### API/);
  const first = p.read();
  assert.match(p.run('refresh').out, /already up to date/);
  assert.equal(p.run('init').code, 1);
  assert.equal(p.read(), first);
});

test('scores, sorts, blocks, and builds Next up', (t) => {
  const p = project(t, backlog([
    '| 13 | 3 | [Emails](#emails) | feature | M | H | 6 | — |',
    '| ? | 6 | [Export](#export) | feature | M | H | — | due 2027-01-15 |',
    '| 7 | 4 | [Rename](#rename) | feature | S | L | — | — |',
    '| 11 | 1 | [Offline](#offline) | feature | L | H | — | — |',
    '| 11 | 2 | [Dark](#dark) | feature | S | M | — | — |',
  ], [detail(3, 'Emails'), detail(6, 'Export'), detail(4, 'Rename'), detail(1, 'Offline'), detail(2, 'Dark')]));
  assert.equal(p.run('refresh').code, 0);
  const text = p.read();
  assert.match(text, /\| 34 \| R6 \|/);
  assert.match(text, /\| 13 \| R3 \|/);
  assert.deepEqual(domain(text), [6, 3, 2, 1, 4]);
  assert.deepEqual(nextUp(text), [6, 2, 1, 4]);
  assert.match(text, /\*\*Ref:\*\* R3\n\*\*Type:\*\* feature\n\*\*Depends:\*\* R6/);
  assert.match(p.run('refresh').out, /already up to date/);
});

test('every table reads high to low by score, with urgent items first', (t) => {
  const p = project(t, backlog([
    '| ? | 1 | [Big](#big) | feature | S | H | — | — |',
    '| ? | 2 | [Urgent](#urgent) | bug | L | L | — | broken |',
    '| ? | 3 | [Small](#small) | cleanup | S | L | — | — |',
  ], [detail(1, 'Big'), detail(2, 'Urgent'), detail(3, 'Small')]));
  p.run('refresh');
  for (const part of [p.read().split('## 🧭 By domain')[0], p.read().split('## 🧭 By domain')[1]]) {
    assert.deepEqual([...part.matchAll(/^\| (\d+) \| R\d+ \|/gm)].map((m) => Number(m[1])), [23, 15, 7]);
  }
  assert.deepEqual(nextUp(p.read()), [2, 1, 3]);
});

test('XL scores no effort points and loses ties to smaller items', (t) => {
  const p = project(t, backlog([
    '| ? | 1 | [Huge](#huge) | feature | XL | H | — | — |',
    '| ? | 2 | [Needs huge](#needs-huge) | feature | L | L | 1 | — |',
    '| ? | 3 | [Tie](#tie) | feature | S | M | — | — |',
  ], [detail(1, 'Huge'), detail(2, 'Needs huge', 1), detail(3, 'Tie')]));
  assert.equal(p.run('refresh').code, 0);
  assert.match(p.read(), /\| 11 \| R3 \| .*\n\| 11 \| R1 \| .*\| XL \|/);
});

test('refresh adds icons and dividers once, and matches a new backlog', (t) => {
  const p = project(t);
  p.run('init');
  const current = p.read();
  assert.equal(current.match(/^---$/gm).length, 3);
  fs.writeFileSync(p.file, current.replace(/^## (🎯|🧭|📝) /gmu, '## ').replace('---\n\n', ''));
  assert.equal(p.run('refresh').code, 0);
  assert.equal(p.read(), current);
  assert.match(p.run('refresh').out, /already up to date/);
});

test('refresh adds the R prefix to an older backlog once', (t) => {
  const p = project(t, backlog(['| ? | 1 | [A](#a) | bug | S | H | — | broken |', '| ? | 2 | [B](#b) | bug | S | H | 1 (part 2) | — |'], [detail(1, 'A'), detail(2, 'B', '1 (part 2)')]));
  assert.match(p.run('refresh').out, /added the R prefix to Refs/);
  assert.match(p.read(), /\| R2 \| \[B\].*\| R1 \(part 2\) \|/);
  assert.match(p.read(), /\*\*Ref:\*\* R2\n\*\*Type:\*\* feature\n\*\*Depends:\*\* R1 \(part 2\)/);
  assert.match(p.run('refresh').out, /already up to date/);
  assert.equal(p.run('next-ref').out.trim(), 'R3');
});

test('refresh updates outdated rules text and keeps the project\'s own lines', (t) => {
  const p = project(t);
  p.run('init');
  const current = p.read();
  const own = (s) => s.replace('| limitation\n', '| limitation | chore\n- **Owner**: who does it\n');
  fs.writeFileSync(p.file, own(current).replace(/- \*\*Score\*\*:.*/, '- **Score**: an older rule.'));
  assert.match(p.run('refresh').out, /updated the scoring rules text/);
  assert.equal(p.read(), own(current));
});

test('urgency passes to blockers and clears when it no longer applies', (t) => {
  const rows = (now) => [
    `| ? | 1 | [A](#a) | bug | S | L | 2 | ${now} |`,
    '| ? | 2 | [B](#b) | bug | S | L | 3 | — |',
    '| ? | 3 | [C](#c) | bug | S | L | — | blocks 9 |',
  ];
  const details = [detail(1, 'A', 2), detail(2, 'B', 3), detail(3, 'C')];
  const urgent = project(t, backlog(rows('security'), details));
  urgent.run('refresh');
  assert.match(urgent.read(), /\| R3 \| \[C\].*\| blocks R2 \|/);
  assert.match(urgent.read(), /\| R2 \| \[B\].*\| blocks R1 \|/);
  const calm = project(t, backlog(rows('—'), details));
  calm.run('refresh');
  assert.doesNotMatch(calm.read().split('## 📝 Open')[0], /blocks/);
});

test('remove deletes the item and unblocks dependents', (t) => {
  const p = project(t, backlog(['| ? | 1 | [A](#a) | bug | S | H | — | — |', '| ? | 2 | [B](#b) | bug | S | H | 1 | — |'], [detail(1, 'A'), detail(2, 'B', 1)]));
  assert.equal(p.run('remove', '1').code, 0);
  assert.doesNotMatch(p.read(), /\[A\]|#### A/);
  assert.deepEqual(nextUp(p.read()), [2]);
  assert.match(p.read(), /\*\*Ref:\*\* R2\n\*\*Type:\*\* feature\n\*\*Depends:\*\* —/);
  p.run('remove', 'R2');
  assert.match(p.read(), /### App\n\nNo open items\./);
  assert.match(p.read(), /## Backlog rules\n\nRules\.\n$/);
  assert.equal(p.run('remove', '99').code, 1);
});

test('next-ref counts shipped items, and shipped dependencies are dropped', (t) => {
  const p = project(t, backlog(['| ? | 2 | [B](#b) | bug | S | H | 7, 8 | — |'], [detail(2, 'B', '7, 8')]), '# Changelog\n\n- **Old.** Done. (Ref 7; `a.ts`)\n- **Two.** (Refs 3, R11)\n- **Store.** Moved to R2 and R99.\n');
  assert.equal(p.run('next-ref').out.trim(), 'R12');
  assert.match(p.run('refresh').out, /no longer depends on R7 \(shipped\)[\s\S]*depends on R8, which isn't/);
  assert.match(p.read(), /\| R8 \| — \|/);
  assert.equal(project(t).run('next-ref').out.trim(), 'R1');
});

test('issue links survive refresh, are never mistaken for Refs, and go when the item ships', (t) => {
  const issue = '**Issue:** [#90](https://github.com/o/r/issues/90), [#91](https://github.com/o/r/issues/91) (part)';
  const p = project(t, backlog(['| ? | R1 | [Alpha](#alpha) | feature | S | H | — | — |'], [detail('R1', 'Alpha').replace('**Why**', `${issue}\n**Why**`)]),
    '# Changelog\n\n- **Beta.** Done. (Ref R2, issue #80; `b.js`)\n- **Gamma.** Done. (Refs R3, R4, issues #81, #82; `c.js`)\n');
  assert.equal(p.run('next-ref').out.trim(), 'R5');
  assert.equal(p.run('refresh').code, 0);
  assert.ok(p.read().includes(`**Depends:** —\n${issue}\n**Why**`));
  assert.equal(p.run('remove', 'R1').code, 0);
  assert.doesNotMatch(p.read(), /#90/);
});

test('invalid input is reported and nothing is written', (t) => {
  for (const rows of [
    ['| ? | 1 | A | bug | XXL | H | — | — |'],
    ['| ? | 1 | A | bug | S | H | — | — |', '| ? | 1 | B | bug | S | H | — | — |'],
    ['| ? | 1 | A | bug | S | H |'],
  ]) {
    const text = backlog(rows, []);
    const p = project(t, text);
    assert.equal(p.run('refresh').code, 1);
    assert.equal(p.read(), text);
  }
});

test('reports circular dependencies', (t) => {
  const p = project(t, backlog(['| ? | 1 | A | bug | S | H | 2 | — |', '| ? | 2 | B | bug | S | H | 1 | — |'], [detail(1, 'A', 2), detail(2, 'B', 1)]));
  assert.match(p.run('refresh').out, /depends on itself through other items/);
  assert.match(p.read(), /Every open item is blocked\./);
});

test('keeps CRLF endings, dependency notes, extra columns, and fenced headings', (t) => {
  const text = backlog(['| ? | 1 | A \\| B | bug | S | H | 2 (phase 1 only) | — |', '| ? | 2 | C | bug | S | H | — | — |'],
    [detail(1, 'A | B', '2 (phase 1 only)').replace('Because.', 'Because.\n\n```\n## Open\n#### C\n```\n'), detail(2, 'C')])
    .replace(/\| Now \|\n(.*)\|\n/, '| Now | Owner |\n$1| --- |\n').replace(/\| — \|\n/g, '| — | Sam |\n').replace(/\n/g, '\r\n');
  const p = project(t, text);
  assert.equal(p.run('refresh').code, 0);
  const out = p.read();
  assert.doesNotMatch(out, /[^\r]\n/);
  assert.match(out, /A \\\| B \| bug \| S \| H \| R2 \(phase 1 only\) \| — \| Sam \|/);
  assert.match(out, /\*\*Depends:\*\* R2 \(phase 1 only\)/);
  assert.match(out, /```\r\n## Open\r\n#### C\r\n```/);
});

const OLD = `# Backlog

Rendered on the site.

## Shipping a backlog item

1. Our own steps.

## Suggested execution order

- **Effort**: S = single turn
- **Value**: H = high

**Sequencing note:** gameplay first.

### Status

| Piece | Status |
|---|---|
| Phones | Waiting |

### Features

| Title | Effort | Value |
|---|---|---|
| [Big](#big) | L | M |
| [Small](#small) | S | H |

### Known issues

No open known issues.

---

## Open

### Big
**Type:** feature
**Why** — Big reason.

### Small

**Type:** feature

**Why:** Small reason.

---

## Content queue

Keep me.
`;

test('refresh leaves an older layout alone, and convert upgrades it', (t) => {
  const p = project(t, OLD);
  assert.equal(p.run('refresh').code, 3);
  assert.equal(p.run('remove', '1').code, 3);
  assert.equal(p.read(), OLD);
  assert.equal(p.run('convert', '--dry-run').code, 0);
  assert.equal(p.read(), OLD);
  assert.equal(p.run('convert').code, 0);
  const text = p.read();
  assert.deepEqual(nextUp(text), [2, 1]);
  assert.ok(text.indexOf('## 🎯 Next up') < text.indexOf('## 📝 Open') && text.indexOf('## 📝 Open') < text.indexOf('## Backlog rules'));
  for (const kept of ['Rendered on the site.', '1. Our own steps.', '**Sequencing note:** gameplay first.', '| Phones | Waiting |', 'Big reason.', 'Small reason.', '## Content queue\n\nKeep me.', '| 15 | R2 | [Small](#small) | feature | S | H | — | — |']) assert.ok(text.includes(kept), kept);
  assert.doesNotMatch(text, /Known issues|\n---\n\n---/);
  assert.match(p.run('convert').out, /already up to date/);
});

test('convert refuses a layout it does not know', (t) => {
  const p = project(t, '# Backlog\n\n## Phase 1\n\n- [ ] Thing\n');
  assert.equal(p.run('convert').code, 1);
  assert.equal(p.read(), '# Backlog\n\n## Phase 1\n\n- [ ] Thing\n');
});
