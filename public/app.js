/**
 * Created by 11Hopem
 */
import { esc, say } from './brand.js';
import { PARTS, check } from './checker.js';
import { QUESTIONS } from './quiz.js';

const find = (id) => document.getElementById(id);
const copy = async (text, done) => {
  try { await navigator.clipboard.writeText(text); say(done); } catch { say('Your browser did not allow copying. Select the text and copy it by hand.'); }
};

// Checker
const prompt = find('prompt');
const shown = (match) => (/\p{L}/u.test(match) ? `“${match.length > 32 ? `${match.slice(0, 31).trim()}…` : match}”` : 'A marked block of text');
function drawParts() {
  const parts = check(prompt.value);
  for (const { id, match } of parts) {
    const row = find(`part-${id}`);
    row.classList.toggle('found', match !== null);
    row.querySelector('span').textContent = match === null ? PARTS.find((part) => part.id === id).why : shown(match);
    row.querySelector('button').hidden = match !== null;
  }
  const text = `${parts.filter(({ match }) => match !== null).length} of ${parts.length} parts are there`;
  if (find('found').textContent !== text) find('found').textContent = text;
}
function add(id) {
  const { line } = PARTS.find((part) => part.id === id);
  const before = prompt.value.trim();
  prompt.value = id === 'task' ? `${line}${before ? `\n${before}` : ''}` : `${before}${before ? '\n' : ''}${line}`;
  const start = prompt.value.indexOf(line) + line.indexOf('[');
  prompt.focus();
  prompt.setSelectionRange(start, start + line.indexOf(']') - line.indexOf('[') + 1);
  drawParts();
}
prompt.addEventListener('input', drawParts);
find('parts').addEventListener('click', ({ target }) => { if (target.dataset.add) add(target.dataset.add); });
find('copy').addEventListener('click', () => (prompt.value.trim() ? copy(prompt.value.trim(), 'Prompt copied.') : say('There is no prompt to copy yet.')));
find('empty').addEventListener('click', () => { prompt.value = ''; drawParts(); prompt.focus(); });

// Templates
find('templates').addEventListener('click', ({ target }) => {
  const text = target.closest('details')?.querySelector('pre').textContent;
  if (target.matches('[data-copy]')) copy(text, 'Template copied.');
  if (!target.matches('[data-open]')) return;
  prompt.value = text;
  drawParts();
  find('checker').scrollIntoView();
  prompt.focus({ preventScroll: true });
});

// Progress: only the lessons marked as read and the best quiz result are kept
const KEY = '11ai_academy_progress_v1';
const lessons = [...document.querySelectorAll('.lesson')];
const load = () => {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { saved = null; }
  const read = Array.isArray(saved?.completedModules) ? saved.completedModules : [];
  return { completedModules: lessons.map(({ id }) => id).filter((id) => read.includes(id)), quizBestScore: Number(saved?.quizBestScore) || 0 };
};
const progress = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { say('Your browser does not keep data, so this is forgotten when you close the page.'); }
  drawProgress();
}
function drawProgress() {
  const read = progress.completedModules;
  for (const lesson of lessons) {
    const done = read.includes(lesson.id);
    lesson.classList.toggle('read', done);
    const button = lesson.querySelector('[data-read]');
    button.setAttribute('aria-pressed', String(done));
    button.textContent = done ? 'Read' : 'Mark as read';
  }
  find('readCount').textContent = `${read.length} of ${lessons.length} lessons read`;
  find('readBar').style.width = `${read.length / lessons.length * 100}%`;
  find('best').textContent = progress.quizBestScore ? `Your best so far: ${Math.round(progress.quizBestScore / 100 * QUESTIONS.length)} of ${QUESTIONS.length}.` : '';
  find('forget').hidden = !read.length && !progress.quizBestScore;
}
find('lessons').addEventListener('click', ({ target }) => {
  if (!target.matches('[data-read]')) return;
  const { id } = target.closest('.lesson');
  progress.completedModules = progress.completedModules.includes(id) ? progress.completedModules.filter((other) => other !== id) : [...progress.completedModules, id];
  save();
});
find('forget').addEventListener('click', () => {
  progress.completedModules = [];
  progress.quizBestScore = 0;
  try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
  drawProgress();
  say('Your progress is deleted from this browser.');
});
const openNamed = () => { const lesson = lessons.find(({ id }) => `#${id}` === location.hash); if (lesson) lesson.open = true; };
addEventListener('hashchange', openNamed);
openNamed();

// Quiz: one question at a time, the reason right after the answer
const quiz = find('quizForm');
let at = 0;
let right = 0;
let wrong = [];
const titleOf = (id) => find(id).querySelector('summary').textContent.trim();
function ask() {
  const { ask: question, options } = QUESTIONS[at];
  quiz.dataset.step = 'answer';
  quiz.innerHTML = `<p class="hint">Question ${at + 1} of ${QUESTIONS.length}</p><fieldset><legend>${esc(question)}</legend>${options.map((option, index) => `<label class="check"><input type="radio" name="answer" value="${index}" required><span>${esc(option)}</span></label>`).join('')}</fieldset><div id="reason" role="status"></div><button class="btn">Check</button>`;
}
function answer() {
  const { answer: correct, options, why, lesson } = QUESTIONS[at];
  const good = Number(new FormData(quiz).get('answer')) === correct;
  if (good) right += 1; else wrong.push(lesson);
  for (const input of quiz.querySelectorAll('input')) input.disabled = true;
  quiz.querySelectorAll('.check')[correct].classList.add('correct');
  find('reason').innerHTML = `<p class="${good ? 'notice' : 'problem'}"><strong>${good ? 'Right.' : `Not quite. The answer is: ${esc(options[correct])}.`}</strong> ${esc(why)}</p>`;
  quiz.querySelector('.btn').textContent = at + 1 < QUESTIONS.length ? 'Next question' : 'See the result';
  quiz.dataset.step = 'next';
}
function result() {
  progress.quizBestScore = Math.max(progress.quizBestScore, Math.round(right / QUESTIONS.length * 100));
  save();
  quiz.dataset.step = 'again';
  quiz.innerHTML = `<h3 tabindex="-1">${right} of ${QUESTIONS.length} right</h3>${wrong.length ? `<div><p>Worth another look:</p><ul class="bars">${wrong.map((id) => `<li><a href="#${id}">${esc(titleOf(id))}</a></li>`).join('')}</ul></div>` : '<p>Nothing left to repeat.</p>'}<label class="field">Your name for the picture<input id="cardName" maxlength="60" autocomplete="name"><small>Used only to draw the picture. It is not kept.</small></label><div class="actions"><button class="btn second" id="card" type="button">Save as a picture</button><button class="btn">Start again</button></div>`;
  quiz.querySelector('h3').focus();
}
quiz.addEventListener('submit', (event) => {
  event.preventDefault();
  if (quiz.dataset.step === 'answer') return answer();
  at += 1;
  if (at === QUESTIONS.length) return result();
  if (at > QUESTIONS.length) { at = 0; right = 0; wrong = []; }
  ask();
  quiz.querySelector('input').focus();
});
quiz.addEventListener('click', ({ target }) => { if (target.id === 'card') drawCard(find('cardName').value.trim()); });

async function drawCard(name) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
  const pen = canvas.getContext('2d');
  const logo = Object.assign(new Image(), { src: '/logo.svg' });
  await Promise.all([logo.decode(), document.fonts.load('700 72px Archivo'), document.fonts.load('400 34px Archivo')]);
  pen.fillStyle = '#120b26';
  pen.fillRect(0, 0, 1200, 630);
  for (const [x, y, size, colour] of [[930, 120, 900, '#35249a'], [1200, 690, 760, '#7a3fb0']]) {
    const glow = pen.createRadialGradient(x, y, 0, x, y, size);
    glow.addColorStop(0, colour);
    glow.addColorStop(1, `${colour}00`);
    pen.fillStyle = glow;
    pen.fillRect(0, 0, 1200, 630);
  }
  pen.drawImage(logo, 72, 64, 96, 96);
  pen.fillStyle = '#fff';
  for (let size = 76; size > 30; size -= 2) { pen.font = `700 ${size}px Archivo`; if (pen.measureText(name || '11Prompts').width < 1040) break; }
  pen.fillText(name || '11Prompts', 80, 330);
  pen.font = '400 38px Archivo';
  pen.fillText(`${right} of ${QUESTIONS.length} questions right`, 80, 396);
  pen.fillStyle = '#e4e1ee';
  pen.font = '400 26px Archivo';
  pen.fillText(`11Prompts quiz, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. A personal record, not an accredited certificate.`, 80, 550);
  canvas.toBlob((blob) => {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: '11prompts-quiz.png' });
    link.click();
    URL.revokeObjectURL(link.href);
    say('Picture saved to your downloads.');
  });
}

drawParts();
drawProgress();
ask();
