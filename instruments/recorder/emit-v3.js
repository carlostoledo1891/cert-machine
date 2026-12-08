#!/usr/bin/env node
/* instruments/recorder/emit-v3.js — print a pinned JSON output, byte for byte, as a method's result.
   For a plan that reads a decider's kept output without running the decider again (third version of the recorder).
   The plan pins the file and says in words that the decider was not run in this attempt.

   The second version's emit.js parsed the file and printed it again, which turned 1e999 into null and 4e-999 into 0
   before the recorder could read the number exactly, and it read any path it was given (corpus/recorder-pilot/
   read-2/read.json, findings 5 and 10). This one copies the bytes unchanged, and reads only a file inside the
   repository.          usage: node instruments/recorder/emit-v3.js <file.json, relative to the repository> */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const rel = process.argv[2];
if (process.argv.length !== 3 || !rel || path.isAbsolute(rel)) { console.error('usage: node instruments/recorder/emit-v3.js <file.json, relative to the repository>'); process.exit(2); }
const r = path.relative(ROOT, path.resolve(ROOT, rel));
if (!r || r.split(path.sep)[0] === '..' || path.isAbsolute(r)) { console.error('emit-v3: ' + rel + ' is outside the repository'); process.exit(2); }
process.stdout.write(fs.readFileSync(path.join(ROOT, r)));
