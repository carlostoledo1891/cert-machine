'use strict';

const fs = require('fs');
const path = require('path');
const C = require('../../design/components.js');
const T = require('../../design/template.js');
const CH = require('../../design/charts.js');
const titles = require('../../design/titles.js');
const OG = require('../build-og-report.js');

const root = path.resolve(__dirname, '../..');
const keys = ['interval-recovery', 'recovered-supervision', 'root-choice'];
const page = key => '/reports/' + key + '.html';
const title = key => titles.entryFor(page(key)).title;
const link = (url, label) => '<a href="' + C.escAttr(url) + '">' + C.esc(label) + '</a>';
const assets = key => [link('/reports/' + key + '.pdf', 'Paper and replay (PDF)'),
  link('/og-' + key + '.png', 'Share image (PNG)'), link('/reports/' + key + '.json', 'Results (JSON)')].join(' · ');
const related = key => C.section({ id: 'related', title: 'Related Verify Gym studies',
  bodyRaw: C.pRaw(keys.filter(k => k !== key).map(k => link(page(k), title(k))).join(' · ')) });

function bars({ rows, max, ticks, axis, alt, record, caption, stop }) {
  function svg(w, padL) {
    return CH.bars({ w, rows, max, xTicks: ticks, xLabel: axis, alt, padL, padR: 38, rowH: 42, token: 'var(--ink)' });
  }
  return C.figure({ hero: true, svgRaw: svg(820, 180), svgNarrowRaw: svg(350, 128), record, caption, stop });
}

function write({ key, deck, desc, hero, scope, finding, mechanism, sections }) {
  const body = [C.header({ eyebrow: 'cert-machine · evaluation', title: title(key), deck }), hero,
    C.scope(scope), C.tldr({ findingRaw: C.esc(finding), mechanismRaw: C.esc(mechanism), checkRaw: assets(key) }),
    ...sections, related(key)].join('\n');
  const html = T.render({ path: page(key), title: title(key), desc, bodyRaw: body,
    og: { image: '/og-' + key + '.png', alt: OG.alt(key) },
    footRaw: C.p('Carlos Toledo · Verify Gym. I used AI assistance to implement the experiment, prepare the figures and draft the report.') });
  fs.writeFileSync(path.join(root, 'reports', key + '.html'), html);
  console.log('Wrote ' + page(key));
}

module.exports = { keys, title, assets, related, bars, write };
