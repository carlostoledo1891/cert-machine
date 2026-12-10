/* neuron-shape.js — the drawing of the two-compartment neuron on /reports/neuron-allen.html and on its share card.
   One shape, two consumers (tools/build-report-neuron-allen.js, tools/build-og-report.js): a picture, not data.
   Nothing here decides anything; the unit's arithmetic is in the report's builder, gated there.

   Logical frame 600 × 620 (y down). `part` says which compartment a neurite belongs to: 'dend' is the apical trunk and
   tuft, where the dendritic calcium spike is drawn; 'obl' and 'basal' stay at rest; 'axon' carries the soma's output.
   A neurite is a polyline [x, y] with its width at the first and the last point.                                   MIT */
'use strict';

const NEURITES = [
  { part: 'dend', w0: 10, w1: 6, pts: [[300, 322], [300, 282], [299, 242], [301, 202], [300, 166]] },
  { part: 'dend', w0: 5, w1: 2, pts: [[300, 166], [284, 138], [262, 112], [236, 92], [212, 78]] },
  { part: 'dend', w0: 2.6, w1: 1.2, pts: [[262, 112], [258, 84], [266, 58]] },
  { part: 'dend', w0: 2, w1: 1, pts: [[236, 92], [214, 98], [190, 96]] },
  { part: 'dend', w0: 5, w1: 2, pts: [[300, 166], [318, 136], [342, 110], [370, 92], [398, 84]] },
  { part: 'dend', w0: 2.6, w1: 1.2, pts: [[342, 110], [340, 80], [350, 54]] },
  { part: 'dend', w0: 2, w1: 1, pts: [[370, 92], [384, 66]] },
  { part: 'dend', w0: 4.5, w1: 1.6, pts: [[300, 166], [298, 130], [302, 96], [298, 62], [302, 36]] },
  { part: 'obl', w0: 3, w1: 1.2, pts: [[300, 262], [278, 248], [250, 240], [226, 240]] },
  { part: 'obl', w0: 3, w1: 1.2, pts: [[301, 228], [322, 214], [350, 206], [372, 208]] },
  { part: 'basal', w0: 4, w1: 1.4, pts: [[282, 368], [256, 386], [230, 398], [204, 402]] },
  { part: 'basal', w0: 4, w1: 1.4, pts: [[318, 368], [344, 388], [372, 398], [400, 398]] },
  { part: 'basal', w0: 3, w1: 1.2, pts: [[290, 376], [276, 404], [262, 428], [256, 450]] },
  { part: 'basal', w0: 3, w1: 1.2, pts: [[310, 376], [324, 404], [338, 428], [346, 448]] },
  { part: 'basal', w0: 1.6, w1: 1, pts: [[230, 398], [214, 420]] },
  { part: 'axon', w0: 2.4, w1: 2, pts: [[300, 380], [300, 420], [301, 458], [300, 490]] }
];
/* the soma: a pyramid, apex up, its corners rounded when drawn */
const SOMA = [[300, 314], [332, 378], [268, 378]];
/* the two inputs: cubic Béziers from a knob at the frame's edge to a bouton on the apical trunk */
const INPUTS = [
  { p0: [44, 176], c1: [132, 156], c2: [212, 214], p3: [291, 208] },
  { p0: [556, 196], c1: [468, 176], c2: [390, 238], p3: [309, 234] }
];
const OUT = [300, 502];
const FRAME = { w: 600, h: 620 };

/* the neurites and the soma as SVG path data (the share card draws them filled and stroked in one ink) */
function svgPaths() {
  const P = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('');
  return { neurites: NEURITES.map((n) => ({ d: P(n.pts), w: (n.w0 + n.w1) / 2, part: n.part })), soma: P(SOMA) + 'Z',
    inputs: INPUTS.map((b) => 'M' + b.p0.join(' ') + 'C' + b.c1.join(' ') + ' ' + b.c2.join(' ') + ' ' + b.p3.join(' ')) };
}

module.exports = { NEURITES, SOMA, INPUTS, OUT, FRAME, svgPaths };
