#!/usr/bin/env node
// Exercise the real Makefile and page dispatcher against temporary builders.
// A sync leaves a marker and stops immediately, before touching any site content.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

test('a named report only syncs on explicit request', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cert-machine-page-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ['design', 'tools']) fs.mkdirSync(path.join(dir, name));
  for (const name of ['Makefile', 'tools/make-page.js']) {
    fs.copyFileSync(path.join(__dirname, '..', name), path.join(dir, name));
  }
  const write = (file, content) => fs.writeFileSync(path.join(dir, file), content);
  write('design/zones.js', 'module.exports = { skipDir: () => false };');
  write('.gated-pages.json', 'previous');
  for (const [script, label, code] of [
    ['build-report-first', 'first', 0],
    ['build-report-second', 'second', 0],
    ['build-report-bad', 'bad', 1],
    ['build-site', 'sync', 1],
  ]) {
    write('tools/' + script + '.js',
      "require('node:fs').appendFileSync('trace', '" + label + " '); process.exit(" + code + ");");
  }

  function run(args, trace, success) {
    write('trace', '');
    const result = spawnSync('make', ['page', 'NODE=' + process.execPath, ...args], {
      cwd: dir, env: { PATH: process.env.PATH }, encoding: 'utf8',
    });
    assert.ifError(result.error);
    assert.equal(result.status === 0, success, result.stdout + result.stderr);
    assert.equal(fs.readFileSync(path.join(dir, 'trace'), 'utf8').trim(), trace);
    assert.equal(fs.readFileSync(path.join(dir, '.gated-pages.json'), 'utf8'), 'previous');
  }

  run(['R=first'], 'first', true);
  run(['R=first second'], 'first second', true);
  run(['R=missing'], '', false);
  run(['R=bad', 'SYNC=1'], 'bad', false);
  run(['R=first', 'SYNC=1'], 'first sync', false);
  run(['R=first', 'ALL=1'], 'first sync', false);
  run([], 'sync', false);
});
