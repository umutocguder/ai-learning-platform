/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { QUESTIONS } from '../public/quiz.js';
import { PARTS } from '../public/checker.js';

const html = readFileSync('public/index.html', 'utf8');
const lessons = [...html.matchAll(/<details class="lesson" id="([^"]+)">/g)].map(([, id]) => id);
const published = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'public'], { encoding: 'utf8' })
  .split('\n').filter((file) => /\.(html|js|css|json|txt|xml)$/.test(file) && existsSync(file));

test('the page has the fourteen lessons and ten questions it speaks of', () => {
  assert.equal(new Set(lessons).size, 14);
  assert.match(html, /Fourteen short lessons/);
  assert.equal(QUESTIONS.length, 10);
  assert.match(html, /Ten questions/);
});

test('every question has one right answer, a reason and a lesson on the page', () => {
  for (const { ask, options, answer, why, lesson } of QUESTIONS) {
    assert.ok(options[answer] && why && lessons.includes(lesson), ask);
    assert.equal(new Set(options).size, 4, ask);
  }
  assert.ok(new Set(QUESTIONS.map(({ answer }) => answer)).size === 4, 'the right answer is always in the same place');
});

test('the page lists every part the checker looks for', () => {
  for (const { id, name, why } of PARTS) assert.ok(html.includes(`<li id="part-${id}"><strong>${name}</strong><span>${why}</span>`), id);
});

test('nothing is sent and nobody is tracked', () => {
  for (const file of published) assert.doesNotMatch(readFileSync(file, 'utf8'), /\bfetch\(|sendBeacon|XMLHttpRequest|firestore|supabase|AIza|googletagmanager/i, file);
});

test('no credential is promised', () => {
  const claims = html.replaceAll('not an accredited certificate', '').replaceAll('Is there a certificate?', '');
  assert.doesNotMatch(claims, /certif|official|accredited|verified/i);
});

test('only scripts from this site may run', () => {
  const policy = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1];
  assert.match(policy, /default-src 'self'/);
  assert.doesNotMatch(policy, /script-src|unsafe-eval|https?:/);
  assert.doesNotMatch(html, /<script(?![^>]*(?:src="\/|ld\+json))|\son\w+=/);
});

test('removed files redirect home even while an old copy is cached', () => {
  assert.ok(readFileSync('public/_redirects', 'utf8').split('\n').includes('/src/* / 301'));
});
