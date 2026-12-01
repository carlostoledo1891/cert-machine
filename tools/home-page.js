/* home-page.js — the home page (/), rebuilt on the operator's brief of 2026-12-01.
   tools/ · cert-machine

   WHY. The home page of 2026-11-11 had grown to thirteen sections and about 1,350 words, and the operator found its copy
   almost unreadable. His brief (1 Dec 2026): three parts only, in the visual language of /instruments/interferometer/,
   under about two hundred words before the cards —
     1  THE HERO: one drawing of a real decided claim as "the set of answers the evidence allows", one record per page
        load, every number read from its record; a left column with a small label, a two-to-three-line headline, one
        italic sentence, and one strip of three numbers the old page already printed;
     2  ONE EXPLAINING SECTION: the three answers, each with a tiny mark in the same line language, and three steps;
     3  SIX FLAGSHIP REPORT CARDS, the operator's pick, with the latest decision above them and a link to all reports.
   What it moved out is linked once from the close: the /verify/ product blocks and the form (/verify/, /contact/), the
   AI forecast (/r310/, in its forecasts section), the two long stories (the ETH chain behind the /eth/ card, the
   "what they printed" audits behind All reports). design/home.js holds the pieces and their rules; this file reads
   every number, quotation and verdict word from the record that decided it and hands the pieces data. The page is a
   marketing touchpoint (design/marketing.js): no record line, no hash, no stop sentence on it, and the refusals below
   (hg) stop the build when a record no longer supports a sentence.

   THE THREE RECORDS THE HERO DRAWS, and why these (the brief named four candidates; each choice is a decided row of the
   register, with a public report one click down):
     · C₂ ≥ 0.9469 (the claims desk, certs/claims-intake-2026-11-08.json, claim 4: REFUTED). The paper's own step
       function gives 0.94689701315…, so the printed bound is its value rounded up; the gap, 0.0000029868…, is a
       number a reader can see on two number lines, and the claim region misses the evidence entirely: the × is
       honest.
     · C₈₄b (certs/sumproduct-ledger.json, REPAIRED). The quoted c ≥ 0.000719 lies beyond every value the cited
       calculation can reach (at most 0.0007150508), while the note's own 0.0007 holds: the one record whose evidence
       is a band of real width, so the stipple shows.
     · C₃b ≥ 1.77898884 (certs/sumdiff-ledger.json, CERTIFIED). The same drawing with the opposite answer: the exact
       value lies inside the claimed region, no ×. A hero that only ever showed failures would misdescribe the work.
   NOT drawn, and why: the Navier–Stokes issue #2 numbers (corpus/ns-unforced-check/f2x/run-2/F2X-result.json) are
   CERTIFIED but are no row of the register and have no public page yet; the modular-bootstrap Table 4 rows
   (corpus/modular-bootstrap/records/) were decided on 1 Dec, are no register row and have no page, and their own
   record says they do not verify the paper's theorem. Either can join the rotation when it has a row and a page.

   Called once by tools/build-site.js, which hands it the numbers the hubs already share (the outside re-runs, the
   self-audit's mutants, the asterisks), so the home page, /verify/ and /how-it-works/ cannot disagree.        MIT */
'use strict';
const fs = require('fs');
const path = require('path');

/* exact decimal subtraction of two decimal strings, a − b, as a decimal string */
function subDec(a, b) {
  const sc = (s) => { const [i, f = ''] = String(s).replace(/^\+/, '').split('.'); return { i, f }; };
  const A = sc(a), B = sc(b), n = Math.max(A.f.length, B.f.length);
  const big = (x) => BigInt((x.i.startsWith('-') ? '-' : '') + (x.i.replace('-', '') + x.f.padEnd(n, '0')));
  const d = big(A) - big(B), neg = d < 0n, s = (neg ? -d : d).toString().padStart(n + 1, '0');
  return (neg ? '-' : '') + s.slice(0, s.length - n) + (n ? '.' + s.slice(s.length - n) : '');
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateWords = (iso) => Number(iso.slice(8, 10)) + ' ' + MON[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4);

/* THE HERO'S PANELS, from their records. Exported so the share card (tools/build-og-report.js `home`) draws the same
   figure from the same reading. `fail` stops the build. */
function panels({ ROOT, C, W, fail }) {
  const H = require(path.join(ROOT, 'design', 'home.js'));
  const OUT = require(path.join(ROOT, 'design', 'outward.js'));
  const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
  const hg = (plain, ok, msg) => { if (!ok) fail((msg ? msg + ' — ' : '') + 'the home page refuses to build if ' + plain); };
  const REG = 'certs/claims-ledger.json', L = J(REG);
  const has = (f) => fs.existsSync(path.join(ROOT, f));
  const printed = (t, addr) => W.value(t, W.COMPUTED, { claim: addr });
  const LEGEND = (breaks) => 'Dashed: the claim. Stippled: every value the evidence allows.' + (breaks ? ' ×: where it breaks.' : '');

  /* 1 · C₂ ≥ 0.9469, the claims desk's claim 4 */
  const IN_ = 'certs/claims-intake-2026-11-08.json', IN = J(IN_), c4 = IN.claims && IN.claims['4'], d4 = c4 && c4.decision;
  const r4 = c4 ? L.rows.filter((r) => r.decidedFrom === IN_ && r.issue && r.issue === c4.issue) : [];
  const m4 = c4 && /\bC2 >= (\d+\.\d+)$/.exec(c4.text);
  hg('the register no longer holds one row for the claims desk\'s C₂ claim, REFUTED, or the claims record no longer encloses the exact value below the printed bound',
    r4.length === 1 && r4[0].verdict === 'REFUTED' && c4.verdict === 'REFUTED' && d4.verdict === 'REFUTED' && !!m4 && d4.domain === true
    && d4['printed' + m4[1]] && d4['printed' + m4[1]].rounds === true && Number(d4.Q30[1]) < Number(m4[1]) && d4.margin.every((x) => Number(x) < 0)
    && Number(subDec(d4.Q30[1], m4[1])) <= Number(d4.margin[1]) + 1e-28);
  const gap4 = OUT.fixed(subDec('0', d4.margin[1]), 10, false);
  hg('the C₂ gap printed is not a lower bound of the record\'s margin', /[1-9]/.test(gap4) && Number(gap4) <= -Number(d4.margin[1]));
  hg('the claims desk\'s report page is gone', has('reports/claims.html'));
  const q4 = W.val({ rec: { path: IN_, ptr: '/claims/4/decision/Q30/0' }, standing: W.DECIDED, fmt: 'lo:10' });
  const q4t = q4.replace(/<[^>]+>/g, '');
  const claimant4 = String(r4[0].claimant).split(',')[0];

  /* 2 · C₈₄b, Tao's registry, as the note's chain reaches it */
  const SP = 'certs/sumproduct-ledger.json', S84 = (J(SP).rows || []).find((r) => r.id === '84b');
  const m84 = S84 && /\(c >= (0\.\d+)\)$/.exec(S84.claim), p84 = S84 && /\(c >= (0\.\d+),/.exec(S84.repairedTo);
  const r84 = S84 ? L.rows.filter((r) => r.decidedFrom === SP && r.claim.startsWith(S84.claim)) : [];
  hg('the register no longer holds one row for C₈₄b, REPAIRED, or the sum-product record no longer finds the quoted constant beyond the chain\'s ceiling and the note\'s own constant under it',
    r84.length === 1 && r84[0].verdict === 'REPAIRED' && S84.verdict === 'REPAIRED' && !!m84 && !!p84 && S84.checks.every((c) => c.ok === true)
    && Number(p84[1]) < Number(S84.ceiling) && Number(S84.ceiling) < Number(m84[1]) && S84.checks.some((c) => c.name.includes('c <= ' + S84.ceiling + ' < ' + m84[1])));
  hg('the optimization-constants report is gone', has('reports/optimization-constants.html'));
  const claimant84 = String(r84[0].claimant).split(' (')[0];

  /* 3 · C₃b ≥ 1.77898884, the same drawing with the other answer */
  const SD = 'certs/sumdiff-ledger.json', S3 = (J(SD).rows || []).find((r) => r.id === '3b');
  const m3 = S3 && /^C3b >= (\d+\.\d+)$/.exec(S3.claim);
  const r3 = S3 ? L.rows.filter((r) => r.decidedFrom === SD && r.claim.startsWith(S3.claim)) : [];
  hg('the register no longer holds one row for C₃b, CERTIFIED, or the sum-difference record no longer encloses the certificate\'s value above the printed bound',
    r3.length === 1 && r3[0].verdict === 'CERTIFIED' && S3.verdict === 'CERTIFIED' && !!m3 && Number(S3.rho[0]) > Number(m3[1]) && Number(subDec(S3.rho[0], m3[1])) > 0);
  const gap3 = OUT.fixed(subDec(S3.rho[0], m3[1]), 10, false);
  hg('the C₃b margin printed is not a lower bound of the record\'s', /[1-9]/.test(gap3) && Number(gap3) <= Number(subDec(S3.rho[0], m3[1])));
  const q3 = W.val({ rec: { path: SD, ptr: '/rows[id=3b]/rho/0' }, standing: W.DECIDED, fmt: 'lo:10' });
  const q3t = q3.replace(/<[^>]+>/g, '');
  const claimant3 = String(r3[0].claimant).split(' (')[0];
  const ceil84 = W.val({ rec: { path: SP, ptr: '/rows[id=84b]/ceiling' }, standing: W.DECIDED, fmt: 'raw' });

  return [
    { kicker: 'C₂ · ' + claimant4 + ' · ' + dateWords(r4[0].recordedOn),
      italic: 'An AI search printed a record bound. Its own function, computed exactly, falls just short.',
      href: 'reports/claims.html', go: 'Read the check', verdict: r4[0].verdict,
      fig: { i: 0, record: IN_, dir: 'ge', claim: Number(m4[1]), band: [Number(d4.Q30[0]), Number(d4.Q30[1])], breaks: true,
        claimK: 'printed ≥', claimRaw: printed(m4[1], IN_ + '#/claims/4/text'),
        bandLabels: [{ at: 'lo', anchor: 'end', row: 'top', k: 'exact value', vRaw: q4 + '…' }],
        gap: { k: 'short by', vRaw: W.value(gap4, W.DECIDED, { derived: IN_ + '#/claims/4/decision/margin/1' }) },
        verdictRaw: C.tag(r4[0].verdict), legend: LEGEND(true),
        alt: 'Two number lines. At a glance the printed bound, ' + m4[1] + ', and the exact value of the paper’s own step function meet. Up close they part: the exact value, '
          + q4t + '…, lies below the claimed region by more than ' + gap4 + ', and a red cross marks where the claim breaks. The exact value is enclosed in an interval far narrower than a pixel, drawn wider so that it shows.' } },
    { kicker: 'C₈₄b · ' + claimant84 + ' · ' + dateWords(r84[0].recordedOn),
      italic: 'A constant quoted in Tao’s registry was out of reach of the calculation it cites. The note’s own value holds.',
      href: 'reports/optimization-constants.html', go: 'Read the check', verdict: r84[0].verdict,
      fig: { i: 1, record: SP, dir: 'ge', claim: Number(m84[1]), band: [Number(p84[1]), Number(S84.ceiling)], breaks: true,
        claimK: 'quoted ≥', claimRaw: printed(m84[1], SP + '#/rows[id=84b]/claim'),
        bandLabels: [{ at: 'lo', anchor: 'end', row: 'top', k: 'holds', vRaw: W.value(p84[1], W.DECIDED, { derived: SP + '#/rows[id=84b]/repairedTo' }) },
          { at: 'hi', anchor: 'end', row: 'bot', k: 'ceiling', vRaw: ceil84 }],
        gap: null, verdictRaw: C.tag(r84[0].verdict), legend: LEGEND(true),
        alt: 'Two number lines. At a glance the quoted constant, ' + m84[1] + ', and what the cited calculation can reach meet. Up close they part: every choice of the calculation’s parameters stops at '
          + S84.ceiling + ', below the quoted value, which a red cross marks; the note’s own constant, ' + p84[1] + ', holds.' } },
    { kicker: 'C₃b · ' + claimant3 + ' · ' + dateWords(r3[0].recordedOn),
      italic: 'A record bound in Tao’s registry, recomputed exactly from its own certificate. It holds.',
      href: 'reports/optimization-constants.html', go: 'Read the check', verdict: r3[0].verdict,
      fig: { i: 2, record: SD, dir: 'ge', claim: Number(m3[1]), band: [Number(S3.rho[0]), Number(S3.rho[1])], breaks: false,
        claimK: 'printed ≥', claimRaw: printed(m3[1], SD + '#/rows[id=3b]/claim'),
        bandLabels: [{ at: 'lo', anchor: 'start', row: 'top', k: 'exact value', vRaw: q3 + '…' }],
        gap: { k: 'clears it by', vRaw: W.value(gap3, W.DECIDED, { derived: [SD + '#/rows[id=3b]/rho/0', SD + '#/rows[id=3b]/claim'] }) },
        verdictRaw: C.tag(r3[0].verdict), legend: LEGEND(false),
        alt: 'Two number lines. At a glance the printed bound, ' + m3[1] + ', and the exact value of the certificate meet. Up close the exact value, ' + q3t
          + '…, lies inside the claimed region, above the bound by more than ' + gap3 + '; nothing breaks. The exact value is enclosed in an interval far narrower than a pixel, drawn wider so that it shows.' } }
  ];
}

module.exports = function homePage(X) {
  const { ROOT, C, W, fmt, fail, GITHUB, D1, asterisksOff, externalReruns, rerunParties, regQuote, vMut } = X;
  const H = require(path.join(ROOT, 'design', 'home.js'));
  const MKT = require(path.join(ROOT, 'design', 'marketing.js'));
  const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
  const hg = (plain, ok, msg) => { if (!ok) fail((msg ? msg + ' — ' : '') + 'the home page refuses to build if ' + plain); };
  hg('it is not on design/marketing.js\'s list of marketing pages, and it prints no record lines', MKT.isMarketing('index.html'));
  const REG = 'certs/claims-ledger.json', L = J(REG);

  /* ---- 1 · THE HERO ---------------------------------------------------------------------------------------------- */
  const P = panels({ ROOT, C, W, fail });
  hg('the hero draws fewer than three records, or its first (the one the markup leads with) does not break, or none holds', P.length >= 3 && P[0].fig.breaks && P.some((p) => !p.fig.breaks));
  /* the strip: the three numbers the old page printed, by its own readers (no new counting rule) */
  const SA = 'certs/selfaudit-mutations.json';
  hg('the self-audit record counts a false certification, or no mutant', vMut && vMut.falseCertifications === 0 && vMut.mutants > 0 && J(SA).all.mutants === vMut.mutants);
  hg('an outside re-run on record came back with a verdict other than mine', externalReruns.length > 0 && externalReruns.every((r) => /same verdict|identical/.test(r.outcome)) && rerunParties.length > 0);
  const strip = [
    { k: 'results checked', vRaw: W.val({ rec: { path: REG, ptr: '/decided' }, standing: W.DECIDED, fmt: 'int' }) },
    { k: 'outside reruns', vRaw: fmt(externalReruns.length) + ' by ' + fmt(rerunParties.length) + ' parties' },
    { k: 'false certifications', vRaw: W.val({ rec: { path: SA, ptr: '/all/falseCertifications' }, standing: W.DECIDED, fmt: 'int' })
      + ' in ' + W.val({ rec: { path: SA, ptr: '/all/mutants' }, standing: W.DECIDED, fmt: 'int' }) + ' mutants' }
  ];
  const H1 = ['Not the claim.', 'Every answer the evidence allows.'];
  const PARA = 'I’m Carlos. I recheck published results in exact arithmetic, with code that shares nothing with the claimant’s.';
  const hero = H.hero({ panels: P, h1: H1, para: PARA, strip });

  /* ---- 2 · THE EXPLAINING SECTION --------------------------------------------------------------------------------- */
  const EX = {
    title: 'Every claim gets one of three answers.',
    items: [
      { word: 'CERTIFIED', text: 'Proved for every case, with a file anyone can run again.' },
      { word: 'REFUTED', text: 'An exact counterexample: the object that breaks the claim, printed.' },
      { word: 'REFUSED', text: 'The evidence isn’t enough, and here is the number that is missing.' }],
    steps: [
      { title: 'Rules sealed first', text: 'What counts as a pass is written down and timestamped before anything runs.' },
      { title: 'Two independent checks', text: 'My code shares nothing with the claimant’s; a second check shares nothing with mine.' },
      { title: 'Everything public', text: 'Records, code and certificates are online, for anyone to run again.' }]
  };
  const explain = H.explain(EX);

  /* ---- 3 · THE SIX CARDS (the operator's pick, 2026-12-01; the order: the four lab-scale Lean audits, newest first, then
     the AI models' exact minimum, then the registry's queue) ------------------------------------------------------ */
  const unesc = (s) => String(s).replace(/&#39;/g, '’').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const headOf = (file) => {
    const h = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const t = /<title>([^<]*)<\/title>/.exec(h), d = /name="description" content="([^"]*)"/.exec(h);
    hg(file + ' has no title or description to read', !!(t && d));
    return { title: unesc(t[1]).replace(/\s*·\s*Carlos Toledo\s*$/, '').replace(/,\s*(checked( in the open)?|decided where decidable)$/, ''), desc: unesc(d[1]) };
  };
  const one = (words) => { const s = [...new Set(words)]; return s.length === 1 ? s[0] : null; };
  const GRH = J('corpus/grh-lean-check/record.json'), GRHS = J('corpus/grh-lean-live/state.json');
  const OM = J('certs/omega-nine-fourths.json'), VP = J('corpus/vp-vnp-live/state.json');
  const ethRows = L.rows.filter((r) => r.page === '/eth/');
  const TB = J('certs/twelve-blocks.json'), tbWords = Object.values(TB.statements).map((s) => s.verdict);
  const OQ = J('certs/optq-ledger.json');
  hg('a flagship record no longer gives its verdict: RH/GRH in Lean, ω, VP ≠ VNP, the ETH rows, the twelve blocks\' finite facts or the registry queue',
    GRH.claim && GRH.claim.verdict === GRHS.claim.verdict && !!OM.verdict && !!VP.verdict && !!VP.verdict_words && ethRows.length > 0 && !!one(ethRows.map((r) => r.verdict))
    && tbWords.length > 0 && one(tbWords) === 'CERTIFIED' && /NOT DECIDED/.test(TB.theorem) && OQ.rows.length > 0);
  const oqCount = ['CERTIFIED', 'REFUTED', 'REFUSED'].map((w) => ({ word: w, n: OQ.rows.filter((r) => r.verdict === w).length })).filter((x) => x.n);
  hg('the registry queue holds a verdict this card has no word for', oqCount.reduce((a, x) => a + x.n, 0) === OQ.rows.length);
  const tbHead = headOf('reports/twelve-blocks.html'), oqHead = headOf('reports/optconst-queue.html');
  const tbLine = (/[^.]*\bfinite facts are decided; the theorem is not\.$/.exec(tbHead.desc) || [''])[0].trim();
  const oqLine = (/decided where a finite object exists, refused where the evidence is not in the submission/.exec(oqHead.desc) || [''])[0];
  hg('the twelve blocks\' report no longer says the finite facts are decided and the theorem is not, or the queue\'s report no longer says what it decided and what it refused', !!tbLine && !!oqLine);
  const CARDS = [
    { href: 'grh-lean/', head: headOf('site/grh-lean/index.html'), verdicts: [{ word: GRH.claim.verdict }], date: GRHS.as_of,
      line: 'Rebuilt from source and rechecked by independent kernels and a judge, by rules sealed in advance.' },
    { href: 'omega/', head: headOf('site/omega/index.html'), verdicts: [{ word: OM.verdict }], date: OM.as_of,
      line: 'OpenAI’s Lean proof under independent checkers, and its statement read against the textbooks.' },
    { href: 'vp-vnp/', head: headOf('site/vp-vnp/index.html'), verdicts: [{ word: VP.verdict }], date: VP.as_of,
      line: 'Anthropic’s Lean proof, certified for ' + VP.verdict_words + '.' },
    { href: 'eth/', head: headOf('site/eth/index.html'), verdicts: [{ word: one(ethRows.map((r) => r.verdict)) }],
      line: 'Both labs’ Lean proofs replay; what they mean for the textbook ETH is marked as a reading.' },
    { href: 'reports/twelve-blocks.html', head: tbHead, verdicts: [{ word: one(tbWords) }], date: TB.decidedOn, line: tbLine },
    { href: 'reports/optconst-queue.html', head: oqHead, verdicts: oqCount.map((x) => ({ word: x.word, n: fmt(x.n) })),
      line: oqLine.charAt(0).toUpperCase() + oqLine.slice(1) + '.' }
  ];
  hg('a flagship card\'s verdict is not one of the register\'s words', CARDS.every((c) => c.verdicts.every((v) => C.VERDICT_KIND[v.word])));
  /* THE LATEST LINE: the newest decision among the register's decided rows and the flagship records that carry a date;
     a tie goes to the flagship */
  const cut = (s, n) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n).replace(/[\s,;:—–(-]+\S*$/, '') + '…'; };
  const cand = L.rows.filter((r) => r.verdict !== 'QUEUED' && /^\d{4}-\d{2}-\d{2}$/.test(String(r.recordedOn)))
    .map((r) => ({ date: r.recordedOn, title: cut(r.claim, 64), href: /^https?:/.test(r.page) ? r.page : String(r.page).replace(/^\//, ''), verdict: r.verdict, k: 0 }))
    .concat(CARDS.filter((c) => c.date).map((c) => ({ date: String(c.date).slice(0, 10), title: c.head.title, href: c.href, verdict: c.verdicts[0].word, k: 1 })));
  hg('the latest line has no dated decision to read', cand.length > 0 && cand.every((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date)));
  const latest = cand.slice().sort((a, b) => b.date.localeCompare(a.date) || b.k - a.k)[0];
  const cards = H.cards({ latest: { date: dateWords(latest.date), title: latest.title, href: latest.href, verdict: latest.verdict },
    items: CARDS.map((c) => ({ href: c.href, title: c.head.title, verdicts: c.verdicts, line: c.line })),
    all: { href: 'reports/', text: 'All reports' } });

  /* ---- the close: the one description (D1, word for word, once) and the doors that moved off this page -------------- */
  const closeHtml = H.close({ d1: D1.text, links: [
    { href: 'verify/', text: 'Get a result checked' },
    { href: 'contact/', text: 'Write to Carlos' },
    { href: 'how-it-works/', text: 'How it works' },
    { href: 'r310/#forecasts', text: 'AI forecasts' },
    { href: GITHUB, text: 'The code · MIT' }], pageRaw: hero + explain + cards });

  /* ---- THE WORD BUDGET (the brief: under about two hundred words before the cards), counted on the page's own text:
     the hero with its longest panel, the explaining section and the latest line ---------------------------------------- */
  const words = (html) => html.replace(/<(script|style|svg)[^>]*>[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ')
    .split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const heroMax = Math.max(...P.map((p) => {
    const parts = [p.kicker, p.italic, p.go].join(' ');
    return words(parts) + words(H.figure(p.fig));
  })) + words(H1.join(' ') + ' ' + PARA) + words(strip.map((s) => s.k + ' ' + s.vRaw).join(' '));
  const latestWords = words((/<p class="hx-latest">[\s\S]*?<\/p>/.exec(cards) || [''])[0]);
  const before = heroMax + words(explain) + latestWords;
  hg('the page carries more than two hundred words before the cards (' + before + ')', before <= 200);

  const body = [hero, explain, cards, closeHtml].join('\n\n');
  hg('the one description is not printed on it exactly once, word for word', body.split(C.esc(D1.text)).length === 2);

  /* ---- the footer: who, and one quiet line of credits, read from corpus/recognition.json -------------------------- */
  const REC = J('corpus/recognition.json').rows;
  const oeis = REC.find((r) => r.id === 'oeis-a121385-extension');
  const oeisRange = oeis && /\ba\((\d+)\)–a\((\d+)\)/.exec(oeis.what);
  hg('the OEIS credit no longer names the terms it carries, or the registry credit has no public address',
    !!oeisRange && /^https:\/\/oeis\.org\/A\d+$/.test(oeis.url) && /^https:\/\/github\.com\/teorth\/optimizationproblems\//.test(String(regQuote && regQuote.url)));
  const foot = '<p>Carlos Toledo, independent, Brazil. I work with AI agents; the statements, the checks and what may be claimed are mine. Nothing here is peer-reviewed.</p>'
    + H.credits([
      { href: regQuote.url, raw: C.esc(fmt(asterisksOff)) + ' asterisks removed in Tao’s optimization-constants registry' },
      { href: oeis.url, raw: 'OEIS ' + C.esc(oeis.url.split('/').pop()) + ' extended, a(' + oeisRange[1] + ')–a(' + oeisRange[2] + ')' }]);
  return { body, foot, css: H.css(P.length, body), script: '', h1: H1.join(' ') };
};
module.exports.panels = panels;
module.exports.subDec = subDec;
