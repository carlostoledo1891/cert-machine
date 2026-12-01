/* home-page.js — the home page (/), plain marketing, on the operator's brief of 2026-12-01.
   tools/ · cert-machine

   WHY. A rebuild went live on 1 Dec and was reverted the same hour: its headline ("Not the claim. Every answer the
   evidence allows.") was a riddle and its hero put a number line in front of first-time visitors. The operator: "What
   is this H1? Why overcomplicate a marketing interface?" His brief for the redo, in order:
     1  THE HERO: the headline he picked, "Independent checks of AI-made math.", one plain sentence, one button (Get a
        result checked → /contact/) and one quiet link (See the reports → /reports/), and one row of three proof numbers
        in plain words. No chart, no number line, no legend, no clever tagline.
     2  HOW IT WORKS: three plain steps, at most two lines each.
     3  THE SIX CARDS he picked, in his order: a small verdict word, a plain title, one line; then All reports.
     4  one short credits line, and the footer.
   What it moved off the page is linked once from the close: the /verify/ product blocks (/verify/), the contact form
   (/contact/), the AI forecast (/r310/, in its forecasts section). The long stories are behind the cards.

   design/home.js holds the pieces and their rules; this file reads every number and verdict word from the record that
   decided it, and its refusals (hg) stop the build when a record no longer supports a sentence. The page is a marketing
   touchpoint (design/marketing.js): no record line, no hash, no stop sentence on it.

   Called once by tools/build-site.js, which hands it the numbers the hubs already share (the outside re-runs, the
   self-audit's planted tests, the asterisks), so the home page, /verify/ and /how-it-works/ cannot disagree.     MIT */
'use strict';
const fs = require('fs');
const path = require('path');

/* the copy, said once (tools/check-home.js reads the headline from here) */
const H1 = 'Independent checks of AI-made math.';
const SUB = 'Before you trust a result, I check it exactly, with code that shares nothing with whoever made it.';
const WORDS_BEFORE_CARDS = 120;

module.exports = function homePage(X) {
  const { ROOT, C, fmt, fail, GITHUB, D1, asterisksOff, externalReruns, rerunParties, regQuote, vMut } = X;
  const H = require(path.join(ROOT, 'design', 'home.js'));
  const MKT = require(path.join(ROOT, 'design', 'marketing.js'));
  const R = require(path.join(ROOT, 'design', 'record.js'));
  const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
  const hg = (plain, ok, msg) => { if (!ok) fail((msg ? msg + ' — ' : '') + 'the home page refuses to build if ' + plain); };
  hg('it is not on design/marketing.js\'s list of marketing pages, and it prints no record lines', MKT.isMarketing('index.html'));
  const REG = 'certs/claims-ledger.json', L = J(REG);
  /* a number read from one record cell, printed by design/record.js and carrying its address, so tools/check-marks.js
     re-reads it on every build */
  const num = (file, ptr, f) => '<span class="hx-num" data-w="decided" data-rec="' + C.escAttr(file + '#' + ptr) + '" data-fmt="' + f + '">'
    + C.esc(R.print(R.read(file, ptr), f, 'decided')) + '</span>';

  /* ---- 1 · THE HERO ---------------------------------------------------------------------------------------------- */
  const SA = 'certs/selfaudit-mutations.json';
  hg('the self-audit record counts a false certification, or no planted test', vMut && vMut.falseCertifications === 0 && vMut.mutants > 0
    && J(SA).all.mutants === vMut.mutants && J(SA).all.falseCertifications === 0);
  hg('an outside re-run on record came back with a verdict other than mine', externalReruns.length > 0 && externalReruns.every((r) => /same verdict|identical/.test(r.outcome)) && rerunParties.length > 0);
  hg('the register holds no decided result', Number.isInteger(L.decided) && L.decided > 0);
  const proof = [
    { nRaw: num(REG, '/decided', 'int'), kRaw: 'results checked' },
    { nRaw: C.esc(fmt(externalReruns.length)), kRaw: 'reruns by ' + C.esc(fmt(rerunParties.length)) + ' outside parties' },
    { nRaw: num(SA, '/all/falseCertifications', 'int'), kRaw: 'false passes in ' + num(SA, '/all/mutants', 'int') + ' planted tests' }
  ];
  const hero = H.hero({ h1: H1, sub: SUB, primary: { href: 'contact/', text: 'Get a result checked' }, secondary: { href: 'reports/', text: 'See the reports' }, proof });

  /* ---- 2 · HOW IT WORKS ------------------------------------------------------------------------------------------ */
  const how = H.how({ title: 'How it works',
    steps: [
      { title: 'Rules sealed first', text: 'What counts as a pass is written down and timestamped before anything runs.' },
      { title: 'Two independent checks', text: 'My code shares nothing with the original. A second check shares nothing with mine.' },
      { title: 'Everything public', text: 'Records, code and certificates are online, for anyone to run again.' }],
    more: { href: 'how-it-works/', text: 'The full method' } });

  /* ---- 3 · THE SIX CARDS (the operator's pick and order, 2026-12-01); every verdict word read from its record -------- */
  const one = (words) => { const s = [...new Set(words)]; return s.length === 1 ? s[0] : null; };
  const has = (f) => fs.existsSync(path.join(ROOT, f));
  const GRH = J('corpus/grh-lean-check/record.json'), GRHS = J('corpus/grh-lean-live/state.json');
  const OM = J('certs/omega-nine-fourths.json'), VP = J('corpus/vp-vnp-live/state.json');
  const ethRows = L.rows.filter((r) => r.page === '/eth/');
  const TB = J('certs/twelve-blocks.json'), tbWords = Object.values(TB.statements).map((s) => s.verdict);
  const OQ = J('certs/optq-ledger.json');
  hg('a flagship record no longer gives its verdict: RH/GRH in Lean, ω, the ETH rows, the twelve blocks\' finite facts, the registry queue or VP ≠ VNP',
    GRH.claim && GRH.claim.verdict === GRHS.claim.verdict && !!OM.verdict && ethRows.length > 0 && !!one(ethRows.map((r) => r.verdict))
    && tbWords.length > 0 && one(tbWords) === 'CERTIFIED' && /NOT DECIDED/.test(TB.theorem) && OQ.rows.length > 0 && !!VP.verdict && !!VP.verdict_words);
  const oqCount = ['CERTIFIED', 'REFUTED', 'REFUSED'].map((w) => ({ word: w, n: OQ.rows.filter((r) => r.verdict === w).length })).filter((x) => x.n);
  hg('the registry queue holds a verdict this card has no word for', oqCount.reduce((a, x) => a + x.n, 0) === OQ.rows.length);
  hg('a flagship page is gone', ['site/grh-lean/index.html', 'site/omega/index.html', 'site/eth/index.html', 'reports/twelve-blocks.html',
    'reports/optconst-queue.html', 'site/vp-vnp/index.html'].every(has));
  const tbDesc = fs.readFileSync(path.join(ROOT, 'reports/twelve-blocks.html'), 'utf8');
  hg('the twelve blocks\' report no longer says the finite facts are decided and the theorem is not', /finite facts are decided; the theorem is not\./.test(tbDesc));
  const CARDS = [
    { href: 'grh-lean/', verdicts: [{ word: GRH.claim.verdict }],
      title: 'A Lean release on the Riemann Hypothesis',
      line: 'Rebuilt from source and rechecked by independent checkers, by rules sealed in advance.' },
    { href: 'omega/', verdicts: [{ word: OM.verdict }],
      title: 'OpenAI’s claim: matrix multiplication has exponent 9/4',
      line: 'Its Lean proof under independent checkers, and its statement read against the textbooks.' },
    { href: 'eth/', verdicts: [{ word: one(ethRows.map((r) => r.verdict)) }],
      title: 'Two claimed refutations of ETH, from OpenAI and Anthropic',
      line: 'Both Lean proofs replay; what they mean for the textbook ETH is marked as a reading.' },
    { href: 'reports/twelve-blocks.html', verdicts: [{ word: one(tbWords) }], note: 'finite facts',
      title: 'Two AI models propose an exact minimum',
      line: 'Every finite fact they show is checked. The general theorem is not decided.' },
    { href: 'reports/optconst-queue.html', verdicts: oqCount.map((x) => ({ word: x.word, n: fmt(x.n) })),
      title: 'Five pull requests to Tao’s constants registry',
      line: 'Decided where a finite object exists; refused where the evidence is not in the submission.' },
    { href: 'vp-vnp/', verdicts: [{ word: VP.verdict }],
      title: 'Anthropic’s claim: VP ≠ VNP over every field',
      line: 'Its Lean proof, certified for ' + VP.verdict_words + '.' }
  ];
  hg('a flagship card\'s verdict is not one of the register\'s words', CARDS.every((c) => c.verdicts.every((v) => C.VERDICT_KIND[v.word])));
  const cards = H.cards({ title: 'Selected checks', items: CARDS, all: { href: 'reports/', text: 'All reports' } });

  /* ---- 4 · THE CLOSE: one quiet credits line (corpus/recognition.json), the doors that moved off this page, each once,
     and the one description (D1), word for word, small -------------------------------------------------------------- */
  const REC = J('corpus/recognition.json').rows;
  const oeis = REC.find((r) => r.id === 'oeis-a121385-extension');
  const oeisRange = oeis && /\ba\((\d+)\)–a\((\d+)\)/.exec(oeis.what);
  hg('the OEIS credit no longer names the terms it carries, or the registry credit has no public address',
    !!oeisRange && /^https:\/\/oeis\.org\/A\d+$/.test(oeis.url) && /^https:\/\/github\.com\/teorth\/optimizationproblems\//.test(String(regQuote && regQuote.url)));
  const closeHtml = H.close({
    credits: [
      { href: regQuote.url, raw: C.esc(fmt(asterisksOff)) + ' asterisks removed in Tao’s constants registry' },
      { href: oeis.url, raw: 'OEIS ' + C.esc(oeis.url.split('/').pop()) + ' extended, a(' + oeisRange[1] + ')–a(' + oeisRange[2] + ')' }],
    links: [
      { href: 'verify/', text: 'What I offer' },
      { href: 'r310/#forecasts', text: 'AI forecasts' },
      { href: GITHUB, text: 'The code · MIT' }],
    d1: D1.text });

  /* ---- THE WORD BUDGET (the brief: about 120 words before the cards), counted on the page's own text ---------------- */
  const words = (html) => html.replace(/<(script|style|svg)[^>]*>[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ')
    .split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const before = words(hero) + words(how);
  hg('the page carries more than ' + WORDS_BEFORE_CARDS + ' words before the cards (' + before + ')', before <= WORDS_BEFORE_CARDS);
  hg('Hacker News is named on it', !/hacker\s*news|news\.ycombinator/i.test(hero + how + cards + closeHtml));

  const body = [hero, how, cards, closeHtml].join('\n\n');
  hg('the one description is not printed on it exactly once, word for word', body.split(C.esc(D1.text)).length === 2);
  const foot = '<p>Carlos Toledo, independent, Brazil. I work with AI agents; the statements, the checks and what may be claimed are mine. Nothing here is peer-reviewed.</p>';
  return { body, foot, css: H.css(), script: '', h1: H1 };
};
module.exports.H1 = H1;
module.exports.SUB = SUB;
module.exports.WORDS_BEFORE_CARDS = WORDS_BEFORE_CARDS;
