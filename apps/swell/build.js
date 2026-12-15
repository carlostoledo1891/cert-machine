/* Build only the laboratory at /swell/. Historical feed tools stay available for replays. */
'use strict';
const path = require('node:path');
const {execFileSync} = require('node:child_process');
if (require.main === module) {
  for (const test of ['instruments/window/battery.js','apps/swell/battery.js','apps/swell/app/test.js']) {
    const log = execFileSync(process.execPath, [test], {cwd:path.resolve(__dirname,'../..'),encoding:'utf8'});
    console.log(log.trim().split('\n').pop());
  }
  const result = require('./app/build-app.js').emit();
  console.log('Built /swell/ · ' + result.bytes + ' bytes HTML · ' + result.app + ' bytes JS');
}
