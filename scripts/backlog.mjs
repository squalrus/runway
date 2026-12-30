#!/usr/bin/env node
// Bookkeeping for BACKLOG.md: Refs, scores, sort order, blockers, and Next up.
// Claude decides effort, value, dependencies, and urgency; this script does the arithmetic.
//
//   node backlog.mjs init [domain ...]   create BACKLOG.md
//   node backlog.mjs next-ref            print the next unused Ref
//   node backlog.mjs refresh             recalculate everything in the current layout
//   node backlog.mjs convert             move an older layout to the current one, then refresh
//   node backlog.mjs remove <ref>        delete an item's row and detail section, then refresh
//
// Options: --file <path> (default BACKLOG.md), --dry-run (report without writing)
// Exit codes: 0 done, 1 error (nothing written), 3 older layout (nothing written)
import fs from 'node:fs';
import path from 'node:path';

const POINTS = { value: { H: 5, M: 3, L: 1 }, effort: { S: 5, M: 3, L: 1, XL: 0 } };
const EFFORTS = Object.keys(POINTS.effort);
const URGENT = 20; // more than any other score can reach in practice, so Now items sort first
const COLUMNS = ['Score', 'Ref', 'Item', 'Type', 'Effort', 'Value', 'Depends', 'Now'];
const NONE = '—';
const EMPTY = 'No open items.';
const INTRO = 'Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)';
// "Backlog rules" has no icon: the intro links to it, and Markdown viewers disagree on links to headings with emoji.
const TITLES = { next: '🎯 Next up', domains: '🧭 By domain', open: '📝 Open' };
const TYPE_HEADINGS = {
  features: 'feature', improvements: 'improvement', bugs: 'bug', cleanup: 'cleanup',
  'known issues': 'known issue', limitations: 'limitation',
};
const SCORING = `### Scoring and order

Items are grouped by primary domain, with one table per domain covering every item type.

- **Score**: (value points × 2) + effort points + 1 for each open item that lists this one under Depends + 20 if Now is set. Higher goes first.
- **Ref**: a permanent ID such as \`R12\`, assigned in the order items were added. Never renumber or reuse one.
- **Type**: feature | improvement | bug | cleanup | known issue | limitation
- **Effort**: S = single turn (5), M = full session (3), L = a few sessions (1), XL = too big to start; split it first (0)
- **Value**: H = high user impact (5), M = moderate (3), L = polish / upkeep (1)
- **Depends**: Ref(s) of other open backlog items that must ship first, or \`—\`. An item with anything here is blocked.
- **Now**: a short reason the item can't wait, such as \`security\`, \`broken\`, or \`due 2027-01-15\`; otherwise \`—\`. If a Now item is blocked, the items blocking it become Now too (\`blocks R12\`).
- **Sort rule**: score (high→low), then effort (S→XL), then value (H→L), then number of dependencies (fewest first). Applied within each domain table.
- **Next up**: the first five unblocked items across all domains, by the same sort rule.
- **Large items**: L items can be started as they are. Split an XL item into S, M, and L items before starting it, so each piece gets its own score.

After editing by hand, run \`/refresh-backlog\` to update scores, order, and Next up.`;
const SHIPPING = `1. Branch off \`main\` named for the target version (\`vX.Y.Z\`). Never commit directly to \`main\`.
2. Move the entry to CHANGELOG.md with a version block (date, classification, user-facing summary). Remove it from here.
3. Update docs where reality changed (README, CONTRIBUTING, etc.).
4. Pick the version by semver: feature → minor; bug / improvement / cleanup → patch; breaking → major.
5. Bump the version in whichever location CLAUDE.md documents under \`## Version tracking\`.
6. Run the build as the correctness gate.
7. Commit and push the branch, then open a PR with \`gh pr create\`. If an item has an **Issue** line, put \`Closes #N\` in the PR description so merging closes it.`;

class BacklogError extends Error {
  constructor(message, code = 1) { super(message); this.code = code; }
}

/** Bring the calculated rules in a project's file up to date, leaving its own lines and Type list alone. */
function syncRules(body, report) {
  const ruleName = (l) => l.match(/^- \*\*([^*]+)\*\*:/)?.[1];
  const current = new Map(SCORING.split('\n').filter((l) => ruleName(l) && ruleName(l) !== 'Type').map((l) => [ruleName(l), l]));
  const sections = split(body, 3);
  const scoring = sections.parts.find((p) => /^scoring and order$/i.test(p.title));
  if (!scoring) return body;
  const updated = scoring.body.split('\n').map((l) => current.get(ruleName(l)) ?? l).join('\n');
  if (updated === scoring.body) return body;
  scoring.body = updated;
  report.changes.push('updated the scoring rules text');
  return join(`${sections.before}\n`, sections.parts, 3);
}

// ---- Markdown helpers ----

/** Headings outside code fences: [{ line, level, text }] */
function headings(lines) {
  const found = [];
  let fence = null;
  lines.forEach((l, line) => {
    const f = l.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1];
      else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
      return;
    }
    const h = !fence && l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) found.push({ line, level: h[1].length, text: h[2] });
  });
  return found;
}

/** Split text at headings of one level: { before, parts: [{ title, body }] } */
function split(text, level) {
  const lines = text.split('\n');
  const marks = headings(lines).filter((h) => h.level === level);
  const at = (i) => (marks[i] ? marks[i].line : lines.length);
  return {
    before: lines.slice(0, at(0)).join('\n'),
    parts: marks.map((m, i) => ({ title: m.text, body: lines.slice(m.line + 1, at(i + 1)).join('\n') })),
  };
}

/** Trim blank lines and the horizontal rule that separates sections. */
const tidy = (s) => s.replace(/^\s*\n/, '').replace(/(\n\s*(-{3,})?\s*)+$/, '').replace(/^\s*-{3,}\s*$/, '').trim();
const refsIn = (s) => [...new Set((s.match(/\d+/g) || []).map(Number))];
/** Refs in a Depends value, ignoring notes in parentheses such as "151 (phase 1 only)". */
const dependsIn = (s) => refsIn(s.replace(/\([^)]*\)/g, ''));
/** Refs are written "R12"; plain numbers from older files are still read. */
const label = (n) => `R${n}`;
const labels = (ns) => ns.map(label).join(', ');
/** Add the prefix to the Refs in a Depends value, leaving notes in parentheses alone. */
const prefixed = (s) => s.replace(/\([^)]*\)|\bR?(\d+)/gi, (m, n) => (n ? label(n) : m));
const REF_LINE = /^\*\*Ref:?\*\*:?\s*R?(\d+)\s*$/i;
const sameRefs = (a, b) => [...a].sort().join() === [...b].sort().join();
const itemTitle = (cell) => (cell.match(/^\[(.*)\]\([^)]*\)$/)?.[1] ?? cell).trim();
const norm = (s) => s.replace(/\\(.)/g, '$1').replace(/[`*_]/g, '').trim().toLowerCase();
const cells = (row) => row.trim().replace(/^\|/, '').replace(/(?<!\\)\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
const row = (values) => `| ${values.join(' | ')} |`;
const table = (cols, rows) => [row(cols), row(cols.map(() => '---')), ...rows.map(row)].join('\n');

/** Every Ref mentioned as "Ref R12", "Refs R3, R4", or without the prefix. "R2" alone doesn't count: it could be anything. */
function mentionedRefs(text) {
  const out = new Set();
  for (const m of text.matchAll(/\bRefs?\b[:*\s#]*(R?\d+(?:(?:\s*,\s*|\s+and\s+|\s*&\s*)R?\d+\b)*)/gi)) refsIn(m[1]).forEach((n) => out.add(n));
  return out;
}

// ---- Item tables ----

/** Find a section's item table: any table with Item/Title, Effort, and Value columns. */
function parseSection(section, fallbackType) {
  const lines = section.body.split('\n');
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?[\s:|-]+$/.test(lines[i + 1])) continue;
    const cols = cells(lines[i]).map((c) => (/^title$/i.test(c) ? 'Item' : COLUMNS.find((k) => k.toLowerCase() === c.toLowerCase()) ?? c));
    if (!['Item', 'Effort', 'Value'].every((c) => cols.includes(c))) continue;
    let end = i + 2;
    const items = [];
    for (; end < lines.length && /^\s*\|/.test(lines[end]); end++) {
      const values = cells(lines[end]);
      if (values.length !== cols.length) throw new BacklogError(`"${section.title}" has a row with ${values.length} cells instead of ${cols.length}: ${lines[end]}`);
      const raw = Object.fromEntries(cols.map((c, n) => [c, values[n]]));
      const it = {
        domain: section.title, raw, cell: raw.Item, title: itemTitle(raw.Item),
        ref: /^R?\d+$/i.test(raw.Ref ?? '') ? refsIn(raw.Ref)[0] : null,
        type: raw.Type || fallbackType || '',
        effort: raw.Effort.toUpperCase(), value: raw.Value.toUpperCase(),
        depends: 'Depends' in raw ? dependsIn(raw.Depends) : null,
        now: !raw.Now || /^[-–—]$/.test(raw.Now) ? '' : raw.Now,
      };
      if (!(it.effort in POINTS.effort)) throw new BacklogError(`"${it.title}": effort must be S, M, L, or XL, not "${raw.Effort}"`);
      if (!(it.value in POINTS.value)) throw new BacklogError(`"${it.title}": value must be H, M, or L, not "${raw.Value}"`);
      items.push(it);
    }
    return { start: i, end, extra: cols.filter((c) => !COLUMNS.includes(c)), items };
  }
  return null;
}

// ---- Detail sections ----

/** Find an item's detail section in the Open text: { start, end } line numbers, or null. */
function findDetail(lines, item, refs = true) {
  const hs = headings(lines);
  const range = (i) => {
    const next = hs.slice(i + 1).find((h) => h.level <= hs[i].level);
    let end = next ? next.line : lines.length;
    while (end > hs[i].line + 1 && /^\s*(-{3,}\s*)?$/.test(lines[end - 1])) end--;
    return { start: hs[i].line, end };
  };
  if (refs && item.ref) {
    for (let i = 0; i < hs.length; i++) {
      const stop = hs[i + 1] ? hs[i + 1].line : lines.length;
      if (lines.slice(hs[i].line + 1, stop).some((l) => Number(l.match(REF_LINE)?.[1]) === item.ref)) return range(i);
    }
  }
  const byTitle = hs.map((h, i) => ({ h, i })).filter(({ h }) => norm(h.text) === norm(item.title)).sort((a, b) => b.h.level - a.h.level);
  return byTitle.length ? range(byTitle[0].i) : null;
}

const field = (name) => new RegExp(`^\\*\\*${name}:?\\*\\*:?\\s*(.*)$`);
function fieldLine(lines, d, name) {
  const hs = headings(lines).find((h) => h.line > d.start);
  const stop = Math.min(d.end, hs ? hs.line : d.end);
  for (let i = d.start + 1; i < stop; i++) if (field(name).test(lines[i])) return i;
  return -1;
}

// ---- Commands ----

function layoutOf(text) {
  const { before, parts } = split(text, 2);
  // Icons are optional, so files written before they were added still match.
  const get = (re) => parts.find((p) => re.test(p.title.replace(/^\p{Extended_Pictographic}\S*\s+/u, '')));
  return { before, parts, next: get(/^next up$/i), domains: get(/^by domain$/i), open: get(/^open$/i), rules: get(/^backlog rules$/i) };
}

function refresh(text, changelog, report, { removed = [] } = {}) {
  const doc = layoutOf(text);
  if (!doc.next || !doc.domains) throw new BacklogError('BACKLOG.md uses an older layout, so nothing was changed. Run "convert" to update it.', 3);
  const sections = split(doc.domains.body, 3);
  const parsed = sections.parts.map((s) => parseSection(s, TYPE_HEADINGS[s.title.toLowerCase()]));
  const items = parsed.flatMap((p) => (p ? p.items : []));
  const open = doc.open ? doc.open.body.split('\n') : [];

  // Refs: keep existing ones, assign missing ones.
  const seen = new Set();
  for (const it of items) {
    if (it.ref === null) continue;
    if (seen.has(it.ref)) throw new BacklogError(`${label(it.ref)} is used by more than one item. Give one of them a new Ref (next-ref prints it).`);
    seen.add(it.ref);
  }
  let next = nextRef(text, changelog);
  for (const it of items) if (it.ref === null) {
    // A detail section may already carry the Ref that the row lost.
    const d = findDetail(open, it, false);
    const l = d ? fieldLine(open, d, 'Ref') : -1;
    const known = l < 0 ? null : refsIn(open[l])[0];
    it.ref = known && !seen.has(known) ? known : next++;
    seen.add(it.ref);
    report.changes.push(`"${it.title}" is ${label(it.ref)}`);
  }
  const byRef = new Map(items.map((it) => [it.ref, it]));

  // Dependencies: the table wins; the detail section fills in when the table has no Depends column.
  const shipped = mentionedRefs(changelog);
  for (const it of items) {
    if (it.depends === null) {
      const d = findDetail(open, it);
      const l = d ? fieldLine(open, d, 'Depends') : -1;
      it.depends = l < 0 ? [] : dependsIn(open[l].match(field('Depends'))[1]);
    }
    it.depends = it.depends.filter((n) => {
      if (n === it.ref) { report.changes.push(`${label(it.ref)} no longer depends on itself`); return false; }
      if (byRef.has(n)) return true;
      if (removed.includes(n) || shipped.has(n)) { report.changes.push(`${label(it.ref)} no longer depends on ${label(n)} (${removed.includes(n) ? 'removed' : 'shipped'})`); return false; }
      report.warnings.push(`${label(it.ref)} depends on ${label(n)}, which isn't in the backlog or the changelog. It stays blocked until that's fixed.`);
      return true;
    });
  }
  for (const it of items) {
    const queue = [...it.depends], visited = new Set();
    while (queue.length) {
      const n = queue.pop();
      if (n === it.ref) { report.warnings.push(`${label(it.ref)} depends on itself through other items, so none of them can start.`); break; }
      if (!visited.has(n)) { visited.add(n); queue.push(...(byRef.get(n)?.depends ?? [])); }
    }
  }

  // Now: rebuild every "blocks N" reason from the items that are urgent in their own right.
  const before = new Map(items.map((it) => [it, it.now]));
  for (const it of items) if (/^blocks\s+R?\d+(\s*,\s*R?\d+)*$/i.test(it.now)) it.now = '';
  const own = new Set(items.filter((it) => it.now));
  for (let changed = true; changed;) {
    changed = false;
    for (const it of items) for (const n of it.depends) {
      const b = byRef.get(n);
      if (it.now && b && !b.now) { b.now = 'blocks'; changed = true; }
    }
  }
  const dependents = (it) => items.filter((o) => o.depends.includes(it.ref));
  for (const it of items) if (it.now && !own.has(it)) it.now = `blocks ${labels(dependents(it).filter((o) => o.now).map((o) => o.ref).sort((a, b) => a - b))}`;
  for (const it of items) if (prefixed(before.get(it)) !== prefixed(it.now)) report.changes.push(`${label(it.ref)} Now: ${before.get(it) || NONE} → ${it.now || NONE}`);

  if (items.some((it) => /^\d+$/.test(it.raw.Ref ?? ''))) report.changes.push('added the R prefix to Refs');

  // Scores and order.
  for (const it of items) {
    it.score = POINTS.value[it.value] * 2 + POINTS.effort[it.effort] + dependents(it).length + (it.now ? URGENT : 0);
    if (it.raw.Score !== String(it.score)) report.changes.push(`${label(it.ref)} score: ${it.raw.Score || 'none'} → ${it.score}`);
  }
  const order = (a, b) => b.score - a.score || EFFORTS.indexOf(a.effort) - EFFORTS.indexOf(b.effort)
    || 'HML'.indexOf(a.value) - 'HML'.indexOf(b.value) || a.depends.length - b.depends.length || a.ref - b.ref;
  const show = (it) => ({ Score: it.score, Ref: label(it.ref), Item: it.cell, Type: it.type || NONE, Effort: it.effort, Value: it.value,
    Depends: !it.depends.length ? NONE : it.raw.Depends && sameRefs(dependsIn(it.raw.Depends), it.depends) ? prefixed(it.raw.Depends) : labels(it.depends), Now: it.now || NONE, Domain: it.domain });

  sections.parts.forEach((s, i) => {
    const p = parsed[i];
    if (!p) return;
    const lines = s.body.split('\n');
    const cols = [...COLUMNS, ...p.extra];
    const sorted = [...p.items].sort(order);
    if (sorted.some((it, n) => it !== p.items[n])) report.changes.push(`re-sorted ${s.title}`);
    const out = sorted.length ? table(cols, sorted.map((it) => cols.map((c) => show(it)[c] ?? it.raw[c]))) : EMPTY;
    lines.splice(p.start, p.end - p.start, ...out.split('\n'));
    s.body = lines.join('\n');
  });

  const top = items.filter((it) => !it.depends.length).sort(order).slice(0, 5);
  const upCols = ['Score', 'Ref', 'Item', 'Domain', 'Effort', 'Value', 'Now'];
  const up = top.length ? table(upCols, top.map((it) => upCols.map((c) => show(it)[c]))) : items.length ? 'Every open item is blocked.' : EMPTY;
  report.next = top.map((it) => `${label(it.ref)} (${it.score})`);

  // Keep each detail section's Ref and Depends in step with its row.
  for (const it of items) {
    let d = findDetail(open, it);
    if (!d) { report.warnings.push(`${label(it.ref)} "${it.title}" has no detail section under Open.`); continue; }
    const typeAt = fieldLine(open, d, 'Type');
    const refAt = fieldLine(open, d, 'Ref'), refLine = `**Ref:** ${label(it.ref)}`;
    if (refAt < 0) {
      if (typeAt >= 0) open.splice(typeAt, 0, refLine);
      else open.splice(d.start + 1, 0, ...(open[d.start + 1]?.trim() ? [refLine] : ['', refLine]));
      d = findDetail(open, it);
    } else if (REF_LINE.test(open[refAt])) open[refAt] = refLine;
    const want = it.depends.length ? labels(it.depends) : NONE;
    const at = fieldLine(open, d, 'Depends');
    if (at < 0) {
      const after = Math.max(fieldLine(open, d, 'Type'), fieldLine(open, d, 'Ref'));
      open.splice(after + 1, 0, `**Depends:** ${want}`);
    } else {
      const had = open[at].match(field('Depends'))[1];
      if (!sameRefs(dependsIn(had), it.depends)) {
        open[at] = `**Depends:** ${want}`;
        report.changes.push(`${label(it.ref)} detail Depends: ${had || NONE} → ${want}`);
      } else if (it.depends.length) open[at] = `**Depends:** ${prefixed(had)}`;
    }
  }
  // Detail sections whose item is gone from the tables.
  open.forEach((l, i) => {
    const n = l.match(REF_LINE)?.[1];
    if (n && !byRef.has(Number(n))) report.warnings.push(`${label(n)} has a detail section (line "${headings(open).filter((h) => h.line < i).pop()?.text}") but no table row.`);
  });

  doc.next.body = `\n${up}\n\n---\n`;
  for (const k in TITLES) if (doc[k] && doc[k].title !== TITLES[k]) {
    report.changes.push(`styled the "${doc[k].title}" heading`);
    doc[k].title = TITLES[k];
  }
  doc.domains.body = `\n${join(sections.before.trim(), sections.parts, 3)}`;
  if (doc.open) doc.open.body = open.join('\n');
  if (doc.rules) doc.rules.body = syncRules(doc.rules.body, report);
  return join(doc.before, doc.parts, 2);
}

function join(before, parts, level) {
  let out = before;
  for (const p of parts) {
    if (out && !out.endsWith('\n')) out += '\n';
    if (out.trim() && !out.endsWith('\n\n')) out += '\n';
    out += `${'#'.repeat(level)} ${p.title}\n${p.body}`;
  }
  return level === 2 ? `${out.replace(/\n+$/, '')}\n` : out;
}

function build({ intro, sections, open, others = [], notes, shipping }) {
  return `${[
    '# Backlog', INTRO, ...(intro ? [intro] : []),
    `## ${TITLES.next}`, EMPTY,
    '---', `## ${TITLES.domains}`, ...sections.flatMap((s) => [`### ${s.title}`, s.body || EMPTY]),
    '---', `## ${TITLES.open}`, ...(open ? [open] : []),
    ...others.flatMap((s) => ['---', `## ${s.title}`, s.body]),
    '---', '## Backlog rules', SCORING, ...(notes ? ['### Project notes', notes] : []), '### Shipping a backlog item', shipping,
  ].join('\n\n')}\n`;
}

function init(domains) {
  const names = domains.length ? domains : ['General'];
  return build({ sections: names.map((title) => ({ title })), open: names.map((n) => `### ${n}`).join('\n\n'), shipping: SHIPPING });
}

function convert(text, report) {
  const doc = layoutOf(text);
  if (doc.next && doc.domains) { report.notes.push('Already in the current layout.'); return text; }
  const orderSec = doc.parts.find((p) => /^suggested execution order$/i.test(p.title));
  if (!orderSec) throw new BacklogError('No "## Suggested execution order" section, so this layout can\'t be converted automatically. Nothing was changed.');
  const shipSec = doc.parts.find((p) => /^shipping a backlog item$/i.test(p.title));
  const order = split(orderSec.body, 3);

  // Empty type sections go away; anything holding content stays.
  const sections = order.parts.map((s) => ({ title: s.title, body: tidy(s.body) }))
    .filter((s) => !(s.title.toLowerCase() in TYPE_HEADINGS && /^_?(no open .*)?_?$/i.test(s.body)));
  if (!sections.length) sections.push({ title: 'General', body: '' });

  // The standard rules replace the old rubric; any other text is the project's own, so keep it.
  const rubric = /^(- \*\*(Score|Ref|Type|Effort|Value|Depends|Now|Sort rule)\b|(Items are )?grouped by |\*\*Sort order)/i;
  const blocks = tidy(order.before).split(/\n{2,}|\n(?=- )/).filter((b) => b.trim());
  report.replaced = blocks.filter((b) => rubric.test(b)).join('\n');
  const notes = blocks.filter((b) => !rubric.test(b)).join('\n\n');
  if (notes) report.changes.push('kept project-specific notes under "Project notes" in the rules');
  const intro = tidy(doc.before.replace(/^\uFEFF?# .*$/m, '')
    .replace(/^Tracks future features, improvements, and known bugs\. Items here are not committed work — they're candidates\.$/m, ''));
  const others = doc.parts.filter((p) => ![orderSec, shipSec, doc.open].includes(p)).map((p) => ({ title: p.title, body: tidy(p.body) }));
  report.changes.push('moved the tables to the top and the rules to the bottom');
  return build({ intro, sections, open: doc.open ? tidy(doc.open.body) : '', others, notes, shipping: shipSec ? tidy(shipSec.body) : SHIPPING });
}

function remove(text, ref, report) {
  const doc = layoutOf(text);
  if (!doc.next || !doc.domains) throw new BacklogError('BACKLOG.md uses an older layout, so nothing was changed. Remove the item by hand, or run "convert" first.', 3);
  const sections = split(doc.domains.body, 3);
  let gone = null;
  for (const s of sections.parts) {
    const p = parseSection(s);
    const i = p ? p.items.findIndex((it) => it.ref === ref) : -1;
    if (i < 0) continue;
    gone = p.items[i];
    const lines = s.body.split('\n');
    lines.splice(p.start + 2 + i, 1);
    s.body = lines.join('\n');
  }
  if (!gone) throw new BacklogError(`No open item has Ref ${label(ref)}.`);
  if (doc.open) {
    const lines = doc.open.body.split('\n');
    const d = findDetail(lines, gone);
    if (d) {
      let end = d.end;
      while (end < lines.length && !lines[end].trim()) end++;
      lines.splice(d.start, end - d.start);
      doc.open.body = lines.join('\n');
    }
  }
  doc.domains.body = `\n${join(sections.before.trim(), sections.parts, 3)}`;
  report.changes.push(`removed ${label(ref)} "${gone.title}"`);
  return join(doc.before, doc.parts, 2);
}

function nextRef(text, changelog) {
  const all = new Set([...mentionedRefs(text), ...mentionedRefs(changelog)]);
  // Table rows and Depends cells don't say "Ref", so read those too.
  for (const s of split(text, 2).parts) for (const t of split(s.body, 3).parts) {
    let p = null;
    try { p = parseSection(t); } catch { /* reported by refresh */ }
    for (const it of p ? p.items : []) [it.ref, ...(it.depends ?? [])].forEach((n) => n && all.add(n));
  }
  return Math.max(0, ...all) + 1;
}

// ---- Command line ----

function main(argv) {
  const args = [...argv];
  const dry = args.includes('--dry-run');
  if (dry) args.splice(args.indexOf('--dry-run'), 1);
  let file = 'BACKLOG.md';
  const f = args.indexOf('--file');
  if (f >= 0) [, file] = args.splice(f, 2);
  const [command, ...rest] = args;
  if (!['init', 'next-ref', 'refresh', 'convert', 'remove'].includes(command) || !file) throw new BacklogError('Usage: backlog.mjs init [domain ...] | next-ref | refresh | convert | remove <ref>  [--file path] [--dry-run]');

  const exists = fs.existsSync(file);
  if (command === 'init') {
    if (exists) throw new BacklogError(`${file} already exists, so nothing was changed.`);
    if (!dry) fs.writeFileSync(file, init(rest));
    return console.log(`Created ${file}.`);
  }
  if (!exists && command !== 'next-ref') throw new BacklogError(`${file} doesn't exist.`);
  const original = exists ? fs.readFileSync(file, 'utf8') : '';
  const log = path.join(path.dirname(file), 'CHANGELOG.md');
  const changelog = fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '';
  const text = original.replace(/\r\n/g, '\n');
  if (command === 'next-ref') return console.log(label(nextRef(text, changelog)));

  const report = { changes: [], warnings: [], notes: [], next: [] };
  let out = text;
  const options = {};
  if (command === 'convert') out = convert(out, report);
  if (command === 'remove') {
    const ref = Number((rest[0] ?? '').replace(/^R/i, ''));
    if (!Number.isInteger(ref) || ref < 1) throw new BacklogError('remove needs a Ref, such as "remove R12".');
    out = remove(out, ref, report);
    options.removed = [ref];
  }
  out = refresh(out, changelog, report, options);

  const changed = out !== text;
  if (changed && !dry) fs.writeFileSync(file, original.includes('\r\n') ? out.replace(/\n/g, '\r\n') : out);
  console.log(changed ? `${dry ? 'Would update' : 'Updated'} ${file}.` : `${file} was already up to date.`);
  for (const n of report.notes) console.log(n);
  if (report.changes.length) console.log(`Changes:\n${report.changes.map((c) => `- ${c}`).join('\n')}`);
  if (report.warnings.length) console.log(`Needs attention:\n${[...new Set(report.warnings)].map((w) => `- ${w}`).join('\n')}`);
  console.log(`Next up: ${report.next.join(', ') || 'none'}`);
  if (report.replaced) console.log(`Replaced this rules text with the standard scoring rules:\n<<<\n${report.replaced}\n>>>`);
}

try {
  main(process.argv.slice(2));
} catch (e) {
  if (!(e instanceof BacklogError)) throw e;
  console.error(e.message);
  process.exitCode = e.code;
}
