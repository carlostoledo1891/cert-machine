#!/usr/bin/env node
/* instruments/recorder/emit.js — print a pinned JSON output as a method's result.
   For a plan that reads a decider's kept output without running the decider again. The plan pins the file and says
   in words that the decider was not run in this attempt.     usage: node instruments/recorder/emit.js <file.json> */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.resolve(__dirname, '..', '..', process.argv[2] || '');
process.stdout.write(JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8'))) + '\n');
