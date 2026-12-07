'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const study = path.resolve(__dirname, '../corpus/repair-record/study.py');
const run = spawnSync('python3', ['-B', study], { stdio: 'inherit' });
if (run.error) console.error(run.error.message);
process.exit(run.status ?? 1);
