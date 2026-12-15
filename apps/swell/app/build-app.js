/* Static shell and the first public observation-free forecast. The daily feed is separate. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

function emit() {
  const output = path.resolve(__dirname, '../../../site/swell');
  const site = { lang: 'en' };
  const js = read('client.js');
  const key = crypto.createHash('sha256').update(js).digest('hex').slice(0, 12);
  const html = read('lab.html').replace('{{language}}', site.lang)
    .replace('{{style}}', () => read('lab.css'))
    .replace('{{initial}}', () => JSON.stringify(JSON.parse(read('opening.json'))).replace(/</g, '\\u003c'))
    .replace('{{version}}', key);
  fs.mkdirSync(output, {recursive: true});
  fs.writeFileSync(path.join(output, 'app.js'), js);
  fs.writeFileSync(path.join(output, 'index.html'), html);
  return {bytes: Buffer.byteLength(html), app: Buffer.byteLength(js)};
}
module.exports = {emit};
if (require.main === module) console.log(emit());
