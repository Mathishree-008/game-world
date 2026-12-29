const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
let coins = 120, played = 0, stars = 0, soundOn = false;
const loader = $('#loader');
let progress = 0;
const loadTimer = setInterval(() => {
  progress = Math.min(100, progress + Math.ceil(Math.random() * 13));
  $('#loadBar').style.width = progress + '%';
  $('#loadPercent').textContent = progress + '%';
  if (progress >= 100) { clearInterval(loadTimer); setTimeout(() => loader.classList.add('done'), 350); }
}, 95);

const starfield = $('#starfield');
for (let i = 0; i < 65; i++) {
  const star = document.createElement('span');
  star.className = 'star'; star.textContent = Math.random() > .5 ? '✦' : '·';
  star.style.left = Math.random() * 100 + '%'; star.style.top = Math.random() * 100 + '%';
  star.style.fontSize = (Math.random() * 12 + 5) + 'px';
  star.style.setProperty('--duration', (Math.random() * 3 + 2) + 's');
  star.style.animationDelay = (Math.random() * -5) + 's'; starfield.appendChild(star);
}
const glow = $('#cursorGlow');
window.addEventListener('pointermove', e => {
  glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px';
}, { passive: true });

$('#menuBtn').addEventListener('click', () => $('.nav-links').classList.toggle('open'));
$$('.nav-links a').forEach(a => a.addEventListener('click', () => $('.nav-links').classList.remove('open')));
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn; $('#soundBtn').textContent = soundOn ? '♫♪' : '♫';
  toast(soundOn ? 'Sound effects are ready!' : 'Sound is off');
});
function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2300);
}
function updateStats() {
  $('#coinCount').textContent = coins; $('#gamesPlayed').textContent = played; $('#starsEarned').textContent = stars;
}
function reward(amount = 10) {
  coins += amount; stars += 1; played += 1; updateStats();
  toast('Amazing! +' + amount + ' coins and 1 star ✨');
}
const modal = $('#gameModal'), body = $('#modalBody');
function openModal(content) { body.innerHTML = content; modal.classList.add('show'); modal.setAttribute('aria-hidden','false'); }
function closeModal() { modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); }
$('#modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

$$('[data-game]').forEach(btn => btn.addEventListener('click', () => startGame(btn.dataset.game)));
function startGame(game) {
  if (game === 'memory') startMemory();
  if (game === 'bubble') startBubble();
  if (game === 'quiz') startQuiz();
  if (game === 'treasure') startTreasure();
}
function startMemory() {
  const icons = ['🍓','🌙','🦋','🍀','🍓','🌙','🦋','🍀'];
  icons.sort(() => Math.random() - .5);
  openModal('<div class="eyebrow">BRAIN BOOSTER</div><h2>Memory Match 🧠</h2><p>Find all four matching pairs!</p><div class="memory-grid">' + icons.map((v,i) => '<button data-card="' + i + '" data-value="' + v + '">❔</button>').join('') + '</div><p id="memoryStatus">Matches: 0 / 4</p>');
  let first = null, lock = false, matches = 0;
  $$('.memory-grid button').forEach(card => card.addEventListener('click', () => {
    if (lock || card.classList.contains('revealed')) return;
    card.textContent = card.dataset.value; card.classList.add('revealed');
    if (!first) { first = card; return; }
    if (first.dataset.value === card.dataset.value) {
      matches++; first = null; $('#memoryStatus').textContent = 'Matches: ' + matches + ' / 4';
      if (matches === 4) { $('#memoryStatus').textContent = 'You did it! 🎉'; reward(20); }
    } else {
      lock = true; const prev = first; first = null;
      setTimeout(() => { prev.textContent = '❔'; card.textContent = '❔'; prev.classList.remove('revealed'); card.classList.remove('revealed'); lock = false; }, 750);
    }
  }));
}
function startBubble() {
  openModal('<div class="eyebrow">ARCADE FUN</div><h2>Bubble Pop 🫧</h2><p>Pop as many bubbles as you can in 15 seconds!</p><div class="modal-center"><div class="modal-emoji" id="bubbleScore">0</div><small>POPS</small><div class="bubble-board" id="bubbleBoard"></div><b id="bubbleTime">15 seconds</b></div>');
  let score = 0, time = 15;
  const emojis = ['🫧','🔵','🟣','💗','💎'];
  function draw() {
    $('#bubbleBoard').innerHTML = Array.from({length:8}, () => '<button class="bubble-target">' + emojis[Math.floor(Math.random()*emojis.length)] + '</button>').join('');
    $$('.bubble-target').forEach(b => b.addEventListener('click', () => { score++; $('#bubbleScore').textContent = score; b.textContent = '✨'; b.disabled = true; }));
  }
  draw();
  const timer = setInterval(() => {
    time--; $('#bubbleTime').textContent = time + ' seconds';
    if (time <= 0) { clearInterval(timer); $('#bubbleBoard').innerHTML = ''; $('#bubbleTime').textContent = 'Time is up! Final score: ' + score; reward(Math.min(30, score)); }
    else draw();
  }, 1000);
}
const quizQuestions = [{q:'Which planet is known as the Red Planet?',a:['Mars','Earth','Venus','Jupiter'],correct:0},{q:'How many sides does a triangle have?',a:['4','3','5','6'],correct:1},{q:'Which animal is the tallest?',a:['Elephant','Giraffe','Lion','Zebra'],correct:1}];
function startQuiz() {
  let index = 0, score = 0;
  function render() {
    const q = quizQuestions[index];
    openModal('<div class="eyebrow">QUICK THINKING · ' + (index+1) + ' / 3</div><h2>Magic Quiz 🧩</h2><p>' + q.q + '</p><div class="modal-options">' + q.a.map((a,i) => '<button data-answer="' + i + '">' + a + '</button>').join('') + '</div><p id="quizFeedback"></p>');
    $$('[data-answer]').forEach(b => b.addEventListener('click', () => {
      const correct = Number(b.dataset.answer) === q.correct;
      if (correct) score++;
      $('#quizFeedback').textContent = correct ? 'Correct! Great thinking ✨' : 'Nice try! The answer is ' + q.a[q.correct] + '.';
      $$('[data-answer]').forEach(x => x.disabled = true);
      setTimeout(() => { index++; if (index < quizQuestions.length) render(); else { openModal('<div class="modal-center"><div class="modal-emoji">🏆</div><h2>Quiz complete!</h2><p>You got ' + score + ' out of 3 correct.</p><button class="primary-btn" id="quizDone">Collect reward ✨</button></div>'); $('#quizDone').addEventListener('click', () => { reward(score * 10 + 5); closeModal(); }); } }, 850);
    }));
  }
  render();
}
function startTreasure() {
  const prizes = ['🪙','🌟','💎','🍀','🎁','✨'];
  let found = false;
  openModal('<div class="eyebrow">EXPLORATION</div><h2>Treasure Hunt 💎</h2><p>Choose one mystery chest. What will you find?</p><div class="modal-options">' + prizes.map((p,i) => '<button data-chest="' + i + '" style="font-size:2rem">🎁</button>').join('') + '</div><p id="treasureStatus">One chest holds a special prize!</p>');
  $$('[data-chest]').forEach(b => b.addEventListener('click', () => {
    if (found) return; found = true;
    const prize = prizes[Math.floor(Math.random()*prizes.length)];
    b.textContent = prize; $('#treasureStatus').textContent = 'You found ' + prize + '! Treasure discovered!';
    $$('[data-chest]').forEach(x => x.disabled = true);
    reward(15);
  }));
}
$('#challengeBtn').addEventListener('click', () => {
  $('#challengeBtn').disabled = true; $('#challengeBtn').textContent = 'Challenge accepted ✓';
  toast('Challenge accepted! Play a mini-game to earn your reward.');
  $('#challengeBtn').dataset.accepted = 'true';
});
const originalReward = reward;
reward = function(amount = 10) {
  originalReward(amount);
  if ($('#challengeBtn').dataset.accepted === 'true') {
    coins += 25; $('#challengeBtn').dataset.accepted = 'done'; $('#challengeBtn').textContent = 'Challenge completed ✓'; updateStats(); toast('Daily challenge complete! +25 bonus coins 🌟');
  }
};
updateStats();