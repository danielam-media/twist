const root = document.documentElement;
const menu = document.getElementById('menu');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== INTRO: logo -> circle + characters -> buttons ===== */
const INTRO = [
  [300,  'show-logo'],  // LOGO
  [2000, 'show-hero'],  // CIRCLE, FRAME, CHARACTERS, RAYS
  [3800, 'show-menu']   // BUTTONS unroll one after another (+ Continue/Credits)
];
let timers = [];
function reveal(step) {
  document.body.classList.add(step);
  if (step === 'show-menu') menu.inert = false;
}
function skipIntro() {
  timers.forEach(clearTimeout);
  INTRO.forEach(([, step]) => reveal(step));
}
window.addEventListener('load', () => {
  if (calm) return skipIntro();
  timers = INTRO.map(([ms, step]) => setTimeout(reveal, ms, step));
});
addEventListener('pointerdown', skipIntro, { once: true }); // click to skip
addEventListener('keydown', skipIntro, { once: true });

/* ===== SOUND HOOKS ===== */
const SFX = {
  hover: '',  // SOUND: e.g. 'assets/hover.mp3'
  click: '',  // SOUND: e.g. 'assets/click.mp3'
  music: 'assets/theme.mp3'  // MENU MUSIC (loops)
};
const vol = id => document.getElementById(id).value / 100;
const music = SFX.music ? Object.assign(new Audio(SFX.music), { loop: true }) : null;
function play(name) {
  if (!SFX[name]) return;
  const a = new Audio(SFX[name]);
  a.volume = vol('sfxVol');
  a.play().catch(() => {}); // browsers block audio before the first click
}
// SETTINGS SLIDER: music volume
document.getElementById('musicVol').addEventListener('input', () => { if (music) music.volume = vol('musicVol'); });
// MENU MUSIC: try at once; if the browser blocks autoplay, start on the first click or key
function startMusic() {
  if (!music || !music.paused) return;
  music.volume = vol('musicVol');
  music.play().catch(() => {});
}
startMusic();
addEventListener('pointerdown', startMusic);
addEventListener('keydown', startMusic);

/* ===== MENU ACTIONS: connect your game here ===== */
function info(title, text) {
  document.getElementById('infoTitle').textContent = title;
  document.getElementById('infoText').textContent = text;
  document.getElementById('dlg-info').showModal();
}
const open = id => document.getElementById(id).showModal();
const ACTIONS = {
  // BUTTON: Play Game (e.g. location.href = 'game.html')
  play:       () => { location.href = 'game.html'; },
  // BUTTON: Story
  story:      () => info('Story', 'Your story goes here.'),
  // BUTTON: Characters
  characters: () => info('Characters', 'Character gallery coming soon.'),
  // BUTTON: Settings
  settings:   () => open('dlg-settings'),
  // LINK: Continue / Load
  continue:   () => info('Continue', 'No saved game yet.'),
  // LINK: Credits
  credits:    () => open('dlg-credits')
};
document.querySelectorAll('[data-action]').forEach(btn => {
  btn.addEventListener('pointerenter', () => play('hover'));
  btn.addEventListener('click', () => { play('click'); ACTIONS[btn.dataset.action](); });
});

/* ===== PARALLAX: background + portrait follow the mouse ===== */
if (!calm) addEventListener('pointermove', e => {
  root.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
  root.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
});

/* ===== AMBIENT: rose petals and dust motes ===== */
const canvas = document.getElementById('ambient');
const ctx = canvas.getContext('2d');
let W, H;
const resize = () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; };
addEventListener('resize', resize);
resize();

const bits = Array.from({ length: 60 }, (_, i) => ({
  petal: i < 10,            // PETALS: change 18 for more or fewer
  x: Math.random(), y: Math.random(),
  s: Math.random(), a: Math.random() * 6.28
}));
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  for (const b of bits) {
    b.y += (b.petal ? .0006 + b.s * .0006 : -.00015 - b.s * .0002);
    b.x += Math.sin(t / 1800 + b.a) * .0004;
    if (b.y > 1.05) b.y = -.05;
    if (b.y < -.05) b.y = 1.05;
    ctx.save();
    ctx.translate(b.x * W, b.y * H);
    ctx.beginPath();
    if (b.petal) {
      ctx.rotate(b.a + t / 2000);
      ctx.scale(1, .35 + Math.abs(Math.sin(t / 900 + b.a)) * .65); // tumbling
      const r = 5 + b.s * 8;
      ctx.moveTo(-r, 0);
      ctx.quadraticCurveTo(-r / 3, -r, r, 0);
      ctx.quadraticCurveTo(-r / 3, r, -r, 0);
      ctx.fillStyle = 'rgba(172,32,50,.75)';
    } else {
      ctx.arc(0, 0, .6 + b.s * 1.8, 0, 6.28);
      ctx.fillStyle = `rgba(255,214,150,${.2 + .4 * Math.abs(Math.sin(t / 1200 + b.a))})`;
    }
    ctx.fill();
    ctx.restore();
  }
  requestAnimationFrame(draw); // pauses by itself in hidden tabs
}
if (!calm) requestAnimationFrame(draw);
