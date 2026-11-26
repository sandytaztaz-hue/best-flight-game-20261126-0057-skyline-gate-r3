// SKYLINE GATE — Dawn Metro Ring Run. A dawn air rally through the river city
// Kota Terusan: seven ring-gated legs, a Falcon-style jet, tower chatter, hangar
// upgrades, three save slots and a rival ace to out-fly. Canvas 2D, WebAudio
// synth, no network, keyboard + mouse. Written from the prose design brief.
'use strict';
const W = 1280, H = 720;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');

// ---------------------------------------------------------------- data
const LEGS = [
  { name: 'Gerbang Sungai', sub: 'River Bend Gate', weather: 'mist', bg: 'bg-city.jpg',
    heading: 42, rings: 5, cargo: 'Morning mail + medical kits',
    radio: ['Sinta: "Langit, Gate One clear, wind calm, you are good."',
            'Andra: "Copy, Menara. River bend in sight, first ring dead ahead."'] },
  { name: 'Jembatan Pelangi', sub: 'Rainbow Bridge Arch', weather: 'clear', bg: 'bg-city.jpg',
    heading: 88, rings: 5, cargo: 'Bridge survey film canisters',
    radio: ['Sinta: "Gate Two — thread the arch, Langit. Skyscrapers both sides, stay centred."',
            'Andra: "Arch in sight. She is steady, Menara."'] },
  { name: 'Stadion Terusan', sub: 'Stadium Bowl', weather: 'clear', bg: 'bg-city.jpg',
    heading: 131, rings: 5, cargo: 'Match-day programmes, 400 kg',
    radio: ['Sinta: "Low pass over the bowl, Langit — the crowd is watching."',
            'Bimo: "Kunci here: flaps are holding, do not baby her."'] },
  { name: 'Pelabuhan Pagi', sub: 'Morning Harbour', weather: 'mist', bg: 'bg-harbour.jpg',
    heading: 174, rings: 5, cargo: 'Harbour manifests + spare parts',
    radio: ['Dewi: "Jangkar here — ring sits between cranes four and five, Langit."',
            'Andra: "Copy, Dewi. Containers below, ring between the cranes."'] },
  { name: 'Menara Kembar', sub: 'Twin Towers', weather: 'rain', bg: 'bg-city.jpg',
    heading: 219, rings: 6, cargo: 'Tower glass samples, fragile',
    radio: ['Sinta: "Slalom the towers, Langit. Rain on the glass — trust the instruments."',
            'Andra: "Rain on the canopy, but the rings are lit. Going in."'] },
  { name: 'Bandara Terusan', sub: 'City Airport — VIP Leg', weather: 'rain', bg: 'bg-airport.jpg',
    heading: 262, rings: 5, cargo: 'VIP passenger: Ratna "Walikota" Sari', vip: true,
    radio: ['Ratna: "Is it supposed to shake like this? ...Okay. Okay, I trust you, Captain."',
            'Sinta: "Final ring over the threshold, Langit. Gear down, lights on."'] },
  { name: 'Gerbang Emas', sub: 'Golden Gate Finale', weather: 'golden', bg: 'bg-city.jpg',
    heading: 305, rings: 6, cargo: 'The dawn rally trophy flight', rival: true,
    radio: ['Sinta: "Langit — RAJAWALI is shadowing your run. Beat his gate time and he is yours."',
            'RAJAWALI: "Fly clean, Langit. The golden gate remembers every pilot."'] },
];
const UPGRADES = [
  { id: 'engine',  name: 'Engine Mk-II',   price: 300, desc: '+35 kt top speed, faster rings' },
  { id: 'tank',    name: 'Fuel Tank XL',   price: 250, desc: '+40 fuel, longer legs' },
  { id: 'flaps',   name: 'Flaps Pro',      price: 200, desc: 'Tighter turns, steadier gates' },
  { id: 'radio',   name: 'Radio Suite',    price: 150, desc: 'Tower calls gates earlier' },
  { id: 'nav',     name: 'Nav Computer',   price: 350, desc: 'Ring-distance readout + lead line' },
  { id: 'shield',  name: 'Shield Plating', price: 280, desc: 'One missed ring forgiven per leg' },
  { id: 'burner',  name: 'Afterburner',    price: 400, desc: 'SHIFT burst: double speed 3 s' },
  { id: 'rack',    name: 'Cargo Rack',     price: 180, desc: '+20% cargo pay per leg' },
];
const CREW = [
  { name: 'Andra "Langit" Pratama', role: 'Pilot — ex-airline captain', img: 'p-andra.jpg',
    quote: '"First light over the river. That is when the city tells the truth."' },
  { name: 'Sinta "Menara" Wijaya', role: 'Tower — air-traffic control', img: 'p-sinta.jpg',
    quote: '"Langit, Gate Two clear, wind calm, you are good."' },
  { name: 'Bimo "Kunci" Santoso', role: 'Hangar chief — mechanic', img: 'p-bimo.jpg',
    quote: '"She flies because I say she flies. Treat her gentle."' },
  { name: 'Dewi "Jangkar" Lestari', role: 'Harbour master — leg 4', img: 'p-dewi.jpg',
    quote: '"Cranes four and five. Thread them and the port is yours."' },
  { name: 'Ratna "Walikota" Sari', role: 'VIP passenger — leg 6', img: 'p-ratna.jpg',
    quote: '"Nervous? Me? ...Just fly smooth, Captain. Please."' },
];
const WEATHER = {
  mist:   { label: 'DAWN MIST',  drift: 0.10, vis: 0.55, tint: 'rgba(150,180,210,0.20)' },
  clear:  { label: 'CLEAR DAWN', drift: 0.04, vis: 1.00, tint: 'rgba(0,0,0,0)' },
  rain:   { label: 'RAIN SHOWER',drift: 0.16, vis: 0.75, tint: 'rgba(90,110,140,0.22)' },
  golden: { label: 'GOLDEN BREAK',drift: 0.06, vis: 1.00, tint: 'rgba(255,170,60,0.14)' },
};
const SAVE_KEY = 'skyline-gate-v1';

// ---------------------------------------------------------------- state
const G = {
  screen: 'title', // title | base | flight | results | gameover
  credits: 500, legsDone: 0, upgrades: {}, scores: [], bestCombo: 0,
  best: {}, // legIndex -> best score
  view: 'chase', muted: false, paused: false,
  saves: [null, null, null],
  flight: null, results: null, over: null,
  radioLine: 0, radioTimer: 0, time: 0, rivalUnlocked: false,
  log: ['07:00 — Dawn briefing: seven gates, one city, no excuses.'],
};
function hasUp(id) { return !!G.upgrades[id]; }
function fuelMax() { return 100 + (hasUp('tank') ? 40 : 0); }
function topSpeed() { return 400 + (hasUp('engine') ? 35 : 0); }

function loadSaves() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.slots) G.saves = s.slots; } catch (e) { /* fresh */ }
}
function persistSaves() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ slots: G.saves })); } catch (e) { /* private mode */ }
}
function snapshot() {
  return { credits: G.credits, legsDone: G.legsDone, upgrades: G.upgrades,
           scores: G.scores, bestCombo: G.bestCombo, best: G.best, log: G.log.slice(-6) };
}
function restore(s) {
  G.credits = s.credits; G.legsDone = s.legsDone; G.upgrades = s.upgrades || {};
  G.scores = s.scores || []; G.bestCombo = s.bestCombo || 0; G.best = s.best || {};
  G.log = s.log || G.log;
}
loadSaves();

// ---------------------------------------------------------------- audio (WebAudio synth, no files)
let AC = null, engOsc = null, engGain = null, windSrc = null, windGain = null, themeTimer = 0;
function audioInit() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    engOsc = AC.createOscillator(); engOsc.type = 'sawtooth'; engOsc.frequency.value = 55;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    engGain = AC.createGain(); engGain.gain.value = 0;
    engOsc.connect(lp); lp.connect(engGain); engGain.connect(AC.destination); engOsc.start();
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    windSrc = AC.createBufferSource(); windSrc.buffer = buf; windSrc.loop = true;
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.6;
    windGain = AC.createGain(); windGain.gain.value = 0;
    windSrc.connect(bp); bp.connect(windGain); windGain.connect(AC.destination); windSrc.start();
  } catch (e) { AC = null; }
}
function audioEngine(throttle, on) {
  if (!AC || G.muted) { if (engGain) engGain.gain.value = 0; if (windGain) windGain.gain.value = 0; return; }
  const t = AC.currentTime;
  engGain.gain.setTargetAtTime(on ? 0.05 + throttle * 0.06 : 0, t, 0.1);
  engOsc.frequency.setTargetAtTime(48 + throttle * 70, t, 0.1);
  windGain.gain.setTargetAtTime(on ? 0.015 + throttle * 0.03 : 0, t, 0.2);
}
function audioChime(good) {
  if (!AC || G.muted) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = 'sine'; o.frequency.value = good ? 880 : 220;
  g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.5);
}
const THEME = [392, 494, 587, 494, 440, 587, 659, 587];
function audioThemeTick(dt) {
  if (!AC || G.muted || G.screen !== 'title') return;
  themeTimer -= dt;
  if (themeTimer <= 0) {
    themeTimer = 0.42;
    const n = THEME[Math.floor(G.time / 0.42) % THEME.length];
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = 'triangle'; o.frequency.value = n;
    g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.42);
  }
}

// ---------------------------------------------------------------- images
const IMG = {};
function loadImage(name) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => { IMG[name] = im; res(true); };
    im.onerror = () => res(false);
    im.src = 'assets/' + name;
  });
}
const ASSETS = ['bg-city.jpg', 'bg-airport.jpg', 'bg-hangar.jpg', 'bg-harbour.jpg', 'jet.png',
  'p-andra.jpg', 'p-sinta.jpg', 'p-bimo.jpg', 'p-dewi.jpg', 'p-ratna.jpg'];
let assetsReady = false;
Promise.all(ASSETS.map(loadImage)).then(() => { assetsReady = true; });

// ---------------------------------------------------------------- flight logic
function makeRings(leg) {
  const rings = [];
  for (let i = 0; i < leg.rings; i++) {
    rings.push({
      x: (Math.sin(i * 2.7 + leg.heading) * 0.55),
      y: (Math.cos(i * 1.9 + leg.heading * 0.7) * 0.4),
      z: 1 + i * 1.3, hit: false, fuel: i % 3 === 2, passed: false,
    });
  }
  return rings;
}
function startLeg(i) {
  const leg = LEGS[i];
  G.flight = {
    legIndex: i, leg, rings: makeRings(leg), ringIdx: 0,
    px: 0, py: 0, vx: 0, vy: 0, throttle: 0.55, fuel: fuelMax(),
    score: 0, combo: 0, mult: 1, hits: 0, misses: 0, time: 0,
    smooth: 100, burst: 0, shieldUsed: false, done: false, crashed: false,
    windT: 0, wind: 0, radio: 0, dist: 0,
  };
  G.screen = 'flight'; G.paused = false; G.radioLine = 0; G.radioTimer = 6;
  G.log.push('Takeoff — ' + leg.name + ' (' + leg.sub + '). ' + leg.cargo + '.');
  audioInit();
}
function gradeOf(f) {
  const total = f.rings.length, frac = f.hits / total;
  const fuelBonus = Math.max(0, f.fuel) / fuelMax();
  const q = frac * 0.8 + fuelBonus * 0.2;
  if (q >= 0.92 && f.misses === 0) return 'S';
  if (q >= 0.75) return 'A';
  if (q >= 0.5) return 'B';
  return 'C';
}
function finishLeg() {
  const f = G.flight, leg = f.leg;
  const grade = gradeOf(f);
  const timeBonus = Math.max(0, Math.round(900 - f.time * 8));
  const fuelBonus = Math.round(f.fuel * 2);
  const cargoPay = Math.round((100 + f.hits * 40) * (hasUp('rack') ? 1.2 : 1));
  const total = f.score + timeBonus + fuelBonus + cargoPay;
  const rivalBeat = !!leg.rival && f.time < 75;
  if (rivalBeat) G.rivalUnlocked = true;
  G.credits += cargoPay;
  G.legsDone = Math.max(G.legsDone, f.legIndex + 1);
  G.bestCombo = Math.max(G.bestCombo, f.combo);
  G.scores[f.legIndex] = total;
  G.best[f.legIndex] = Math.max(G.best[f.legIndex] || 0, total);
  G.results = {
    legIndex: f.legIndex, leg, grade, score: total, ringScore: f.score,
    timeBonus, fuelBonus, cargoPay, hits: f.hits, misses: f.misses,
    rings: f.rings.length, bestCombo: f.combo, time: f.time, rivalBeat,
  };
  G.log.push('Landed ' + leg.name + ' — grade ' + grade + ', ' + total + ' pts, +' + cargoPay + ' cr.');
  if (rivalBeat) G.log.push('RAJAWALI dossier unlocked: ex-test pilot, 214 gate wins. "Fly clean, Langit."');
  G.screen = 'results'; G.flight = null;
  audioEngine(0, false);
}
function gameOver(reason) {
  const f = G.flight;
  G.over = { reason, leg: f ? f.leg.name : '', score: f ? f.score : 0 };
  G.screen = 'gameover'; G.flight = null;
  G.log.push('GAME OVER — ' + reason + '.');
  audioEngine(0, false);
}
function updateFlight(dt) {
  const f = G.flight; if (!f) return;
  const w = WEATHER[f.leg.weather];
  f.time += dt;
  // wind gusts
  f.windT -= dt;
  if (f.windT <= 0) { f.windT = 1.5 + Math.random() * 2; f.wind = (Math.random() * 2 - 1) * w.drift; }
  // steering
  const turn = hasUp('flaps') ? 1.35 : 1;
  f.vx += ((keys.ArrowLeft || keys.KeyA ? -1 : 0) + (keys.ArrowRight || keys.KeyD ? 1 : 0)) * 3.2 * turn * dt;
  f.vy += ((keys.ArrowUp || keys.KeyW ? -1 : 0) + (keys.ArrowDown || keys.KeyS ? 1 : 0)) * 2.6 * turn * dt;
  f.vx += f.wind * dt * 2; f.vy *= (1 - 1.4 * dt); f.vx *= (1 - 1.4 * dt);
  f.px = Math.max(-1, Math.min(1, f.px + f.vx * dt));
  f.py = Math.max(-1, Math.min(1, f.py + f.vy * dt));
  // throttle: Q/E or +/- ; mouse wheel handled separately
  if (keys.KeyQ) f.throttle = Math.max(0.25, f.throttle - dt * 0.5);
  if (keys.KeyE) f.throttle = Math.min(1, f.throttle + dt * 0.5);
  if (keys.ShiftLeft && hasUp('burner') && f.burst <= 0) { f.burst = 3; }
  if (f.burst > 0) f.burst -= dt;
  const speed = (0.35 + f.throttle * 0.65) * (f.burst > 0 ? 2 : 1);
  // smoothness (VIP leg comfort)
  const jerk = Math.abs(f.vx) + Math.abs(f.vy);
  if (f.leg.vip) f.smooth = Math.max(0, f.smooth - jerk * dt * 2);
  // fuel
  const burn = (0.55 + f.throttle * 1.1 + (f.burst > 0 ? 1.2 : 0)) * dt;
  f.fuel -= burn;
  if (f.fuel <= 0) { f.fuel = 0; gameOver('OUT OF FUEL over ' + f.leg.name); return; }
  // rings approach
  let nearest = null;
  for (const r of f.rings) {
    if (r.passed) continue;
    r.z -= speed * dt * 0.55;
    if (nearest === null) nearest = r;
    if (r.z <= 0) {
      r.passed = true;
      const dx = r.x - f.px, dy = r.y - f.py, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 0.55) {
        r.hit = true; f.hits++; f.combo++; f.mult = Math.min(3, 1 + Math.floor(f.combo / 2) * 0.5);
        const pts = Math.round(100 * f.mult);
        f.score += pts;
        if (r.fuel) { f.fuel = Math.min(fuelMax(), f.fuel + 25); }
        audioChime(true);
        G.log.push('Gate ' + f.hits + ' clean — +' + pts + ' pts (x' + f.mult + ').');
      } else {
        f.misses++;
        if (hasUp('shield') && !f.shieldUsed) { f.shieldUsed = true; G.log.push('Shield plating saved the streak — one miss forgiven.'); }
        else { f.combo = 0; f.mult = 1; }
        audioChime(false);
      }
      f.ringIdx++;
    }
  }
  f.dist = nearest ? Math.max(0, Math.round(nearest.z * 900)) : 0;
  // radio rotation
  f.radio += dt;
  if (f.radio > 7) { f.radio = 0; G.radioLine = (G.radioLine + 1) % f.leg.radio.length; }
  audioEngine(f.throttle, true);
  if (f.ringIdx >= f.rings.length) finishLeg();
}

// ---------------------------------------------------------------- shop + saves
function buyUpgrade(id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || hasUp(id)) return false;
  if (G.credits < u.price) return false;
  G.credits -= u.price; G.upgrades[id] = true;
  G.log.push('Hangar: bought ' + u.name + ' for ' + u.price + ' cr. ' + u.desc + '.');
  audioChime(true);
  return true;
}
function saveSlot(i) {
  G.saves[i] = snapshot();
  persistSaves();
  G.log.push('Saved to slot ' + (i + 1) + ' — ' + G.credits + ' cr, ' + G.legsDone + '/7 legs.');
  return true;
}
function loadSlot(i) {
  const s = G.saves[i];
  if (!s) return false;
  restore(s);
  G.log.push('Loaded slot ' + (i + 1) + ' — ' + G.credits + ' cr, ' + G.legsDone + '/7 legs.');
  return true;
}

// ---------------------------------------------------------------- input
const keys = {};
let mouse = { x: 0, y: 0 };
let clickables = [];
function addClick(x, y, w, h, fn, label) { clickables.push({ x, y, w, h, fn, label }); }
window.addEventListener('keydown', (e) => {
  audioInit();
  if (e.code === 'KeyM') { G.muted = !G.muted; audioEngine(0, false); return; }
  if (e.code === 'KeyP' && G.screen === 'flight') { G.paused = !G.paused; audioEngine(0, !G.paused); return; }
  if (e.code === 'KeyC' && G.screen === 'flight') { G.view = G.view === 'chase' ? 'cockpit' : 'chase'; return; }
  keys[e.code] = true;
  if (e.code === 'Enter') onConfirm();
  if (e.code === 'Escape') { if (G.screen === 'flight') G.paused = !G.paused; else if (G.screen !== 'title') G.screen = 'base'; }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
cv.addEventListener('mousemove', (e) => {
  const r = cv.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (W / r.width);
  mouse.y = (e.clientY - r.top) * (H / r.height);
});
cv.addEventListener('click', () => {
  audioInit();
  for (const c of clickables) {
    if (mouse.x >= c.x && mouse.x <= c.x + c.w && mouse.y >= c.y && mouse.y <= c.y + c.h) { c.fn(); return; }
  }
});
cv.addEventListener('wheel', (e) => {
  if (G.flight) { G.flight.throttle = Math.max(0.25, Math.min(1, G.flight.throttle - Math.sign(e.deltaY) * 0.05)); }
  e.preventDefault();
}, { passive: false });
function onConfirm() {
  if (G.screen === 'title') G.screen = 'base';
  else if (G.screen === 'base') startLeg(Math.min(G.legsDone, 6));
  else if (G.screen === 'results') G.screen = 'base';
  else if (G.screen === 'gameover') G.screen = 'base';
}

// ---------------------------------------------------------------- drawing helpers
function pill(x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(8,16,30,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(140,190,255,0.45)'; ctx.lineWidth = 1; ctx.stroke();
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = (weight || '600') + ' ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color || '#eaf2ff';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}
function bar(x, y, w, h, frac, color, bg) {
  ctx.fillStyle = bg || 'rgba(10,18,34,0.85)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.max(0, Math.min(1, frac))), h - 4, 4); ctx.fill();
}
function drawBg(name, px, py, zoom) {
  const im = IMG[name];
  if (!im) { ctx.fillStyle = '#16233c'; ctx.fillRect(0, 0, W, H); return; }
  const z = zoom || 1.06;
  const dw = W * z, dh = H * z;
  ctx.drawImage(im, (W - dw) / 2 + (px || 0) * 18, (H - dh) / 2 + (py || 0) * 12, dw, dh);
}
function drawRing(cx, cy, r, color, label) {
  ctx.save();
  ctx.lineWidth = Math.max(3, r * 0.09);
  ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.88, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
  if (label) {
    pill(cx - 62, cy - r - 34, 124, 26, 'rgba(8,16,30,0.9)');
    text(label, cx, cy - r - 15, 15, '#ffd76a', 'center', '700');
  }
  ctx.restore();
}
function drawJet(cx, cy, scale, bank, gear) {
  const im = IMG['jet.png'];
  if (!im) return;
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(bank || 0);
  const w = 460 * scale, h = w * (im.height / im.width);
  ctx.shadowColor = 'rgba(255,140,40,0.9)'; ctx.shadowBlur = scale > 0.8 ? 22 : 8;
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  if (gear) {
    ctx.fillStyle = '#dfe8f5';
    ctx.fillRect(cx - 90 * scale, cy + 34 * scale, 8, 26 * scale);
    ctx.fillRect(cx + 82 * scale, cy + 34 * scale, 8, 26 * scale);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(cx - 92 * scale, cy + 58 * scale, 12, 5);
    ctx.fillRect(cx + 80 * scale, cy + 58 * scale, 12, 5);
  }
}
function drawHud(f, cockpit) {
  const leg = f.leg, w = WEATHER[leg.weather];
  const alt = Math.round(1250 + f.py * -420 + (leg.vip ? -350 : 0));
  const spd = Math.round((170 + f.throttle * 230) * (f.burst > 0 ? 1.6 : 1));
  const hdg = Math.round(((leg.heading + f.px * 14) % 360 + 360) % 360);
  // top HUD strip
  pill(16, 12, 700, 46);
  text('ALT', 30, 32, 12, '#8fb8e8', 'left', '700');
  text(String(alt) + ' ft', 30, 52, 19, '#ffffff', 'left', '700');
  text('SPD', 170, 32, 12, '#8fb8e8', 'left', '700');
  text(String(spd) + ' kt', 170, 52, 19, '#ffffff', 'left', '700');
  text('HDG', 310, 32, 12, '#8fb8e8', 'left', '700');
  text(String(hdg).padStart(3, '0') + '°', 310, 52, 19, '#ffffff', 'left', '700');
  text('FUEL', 450, 32, 12, '#8fb8e8', 'left', '700');
  bar(450, 38, 120, 12, f.fuel / fuelMax(), f.fuel < 25 ? '#ff5a4e' : '#ffb02e');
  text(Math.round(f.fuel) + '%', 578, 50, 14, '#ffffff', 'left', '700');
  // score + combo + leg, right side
  pill(740, 12, 524, 46);
  text('LEG ' + (f.legIndex + 1) + '/7 — ' + leg.name.toUpperCase(), 756, 32, 14, '#ffd76a', 'left', '700');
  text(w.label + '  ·  ' + leg.sub.toUpperCase(), 756, 52, 12, '#bcd6f5', 'left', '600');
  text('SCORE ' + f.score, 1030, 34, 16, '#ffffff', 'left', '700');
  text('COMBO x' + f.mult, 1030, 54, 14, f.mult >= 2 ? '#7dff9a' : '#bcd6f5', 'left', '700');
  // radio banner + ring-distance label pinned UNDER it (never behind the jet)
  pill(330, 66, 620, 34, 'rgba(10,22,44,0.88)');
  const line = leg.radio[G.radioLine % leg.radio.length];
  text(line, 640, 88, 15, '#eaf2ff', 'center', '600');
  const next = f.rings.find((r) => !r.passed);
  if (next) {
    const d = Math.max(0, Math.round(next.z * 900));
    pill(530, 106, 220, 28, next.fuel ? 'rgba(120,70,0,0.92)' : 'rgba(8,16,30,0.9)');
    text((next.fuel ? '⛽ FUEL RING ' : 'RING ') + (f.ringIdx + 1) + '/' + f.rings.length + ' — ' + d + ' m',
      640, 125, 14, next.fuel ? '#ffd76a' : '#ffffff', 'center', '700');
  }
  if (cockpit) return; // cockpit view carries its own panel; no bottom pills
  // throttle + fuel bars, bottom-left
  pill(16, 648, 300, 56);
  text('THR ' + Math.round(f.throttle * 100) + '%', 30, 672, 13, '#8fb8e8', 'left', '700');
  bar(30, 678, 180, 10, f.throttle, '#4da3ff');
  text(f.burst > 0 ? 'AFTERBURNER!' : (hasUp('burner') ? 'SHIFT = BURNER' : ''), 222, 686, 12, '#ff9a3c', 'left', '700');
  // controls reminder, bottom-right
  pill(980, 648, 284, 56);
  text('ARROWS fly · Q/E throttle · C view · P pause', 994, 672, 12, '#bcd6f5', 'left', '600');
  text('Mouse: steer by clicking the sky', 994, 692, 12, '#bcd6f5', 'left', '600');
}
function drawGauge(cx, cy, r, label, frac, color, value) {
  ctx.save();
  ctx.fillStyle = '#06101f'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d5a80'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r - 6, -Math.PI * 0.75, -Math.PI * 0.75 + frac * Math.PI * 1.5); ctx.stroke();
  const a = -Math.PI * 0.75 + frac * Math.PI * 1.5;
  ctx.strokeStyle = '#eaf2ff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12)); ctx.stroke();
  text(label, cx, cy + r + 16, 11, '#8fb8e8', 'center', '700');
  text(value, cx, cy + 4, 13, '#7dff9a', 'center', '700');
  ctx.restore();
}
function drawCockpitPanel(f) {
  // photographic-style instrument panel: dark console, green-lit gauges, radar, amber switches
  ctx.fillStyle = 'rgba(5,10,20,0.94)';
  ctx.beginPath(); ctx.roundRect(0, 560, W, 160, 0); ctx.fill();
  ctx.fillStyle = '#0d1a2e'; ctx.fillRect(0, 560, W, 4);
  const alt = Math.round(1250 + f.py * -420);
  const spd = Math.round(170 + f.throttle * 230);
  const hdg = Math.round(((f.leg.heading + f.px * 14) % 360 + 360) % 360);
  drawGauge(90, 616, 40, 'AIRSPEED', spd / topSpeed(), '#7dff9a', spd + ' kt');
  drawGauge(210, 616, 40, 'ALTIMETER', (alt - 600) / 1400, '#7dff9a', alt + ' ft');
  drawGauge(330, 616, 40, 'ATTITUDE', 0.5 - f.py * 0.4, '#4da3ff', (f.py > 0 ? '▼ ' : '▲ ') + Math.abs(Math.round(f.py * 12)) + '°');
  drawGauge(450, 616, 40, 'COMPASS', hdg / 360, '#ffd76a', String(hdg).padStart(3, '0') + '°');
  drawGauge(570, 616, 40, 'VERT SPEED', 0.5 - f.vy * 0.4, '#7dff9a', Math.round(-f.vy * 40) + ' fpm');
  drawGauge(690, 616, 40, 'FUEL', f.fuel / fuelMax(), f.fuel < 25 ? '#ff5a4e' : '#ffb02e', Math.round(f.fuel) + '%');
  // radar scope
  ctx.save();
  ctx.fillStyle = '#04140a'; ctx.beginPath(); ctx.arc(800, 616, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2fae5f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(47,174,95,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(800, 616, 28, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(800, 616, 13, 0, Math.PI * 2); ctx.stroke();
  const sweep = G.time * 1.8 % (Math.PI * 2);
  ctx.strokeStyle = '#7dff9a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(800, 616); ctx.lineTo(800 + Math.cos(sweep) * 42, 616 + Math.sin(sweep) * 42); ctx.stroke();
  for (const r of f.rings) {
    if (r.passed) continue;
    ctx.fillStyle = r.fuel ? '#ffd76a' : '#7dff9a';
    ctx.beginPath(); ctx.arc(800 + r.x * 32, 616 - r.z * 28 + 18, 4, 0, Math.PI * 2); ctx.fill();
  }
  text('RADAR', 800, 680, 11, '#8fb8e8', 'center', '700');
  ctx.restore();
  // amber switches + nav readout (right block, clear of the switches)
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#ffb02e' : '#ff7a1a';
    ctx.beginPath(); ctx.roundRect(880 + i * 26, 592, 18, 28, 4); ctx.fill();
  }
  text('NAV', 950, 648, 11, '#8fb8e8', 'center', '700');
  text('THR ' + Math.round(f.throttle * 100) + '%', 950, 672, 12, '#ffffff', 'center', '700');
  text('NEXT RING ' + Math.max(0, Math.round((f.rings.find((r) => !r.passed) || { z: 0 }).z * 900)) + ' m', 1140, 606, 13, '#ffffff', 'center', '700');
  text('GEAR ' + (f.leg.vip && f.ringIdx >= f.rings.length - 1 ? 'DOWN' : 'UP') + '  ·  FLAPS ' + (hasUp('flaps') ? 'PRO' : 'STD'), 1140, 632, 12, '#bcd6f5', 'center', '600');
  text('COMFORT ' + Math.round(f.smooth) + '%', 1140, 658, 12, '#bcd6f5', 'center', '600');
  // canopy frame + nose (aircraft in frame, cockpit view)
  ctx.fillStyle = 'rgba(4,8,16,0.95)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(60, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 150, 0); ctx.lineTo(W - 60, 560); ctx.lineTo(W, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b2a44';
  ctx.beginPath(); ctx.moveTo(590, 560); ctx.lineTo(690, 560); ctx.lineTo(660, 500); ctx.lineTo(620, 500); ctx.closePath(); ctx.fill();
}
function drawRain(n) {
  ctx.strokeStyle = 'rgba(200,220,255,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (i * 97 + G.time * 300) % W, y = (i * 173 + G.time * 900) % H;
    ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18);
  }
  ctx.stroke();
}

// ---------------------------------------------------------------- flight render
function wrapText(str, x, y, maxW, size, color, lh) {
  ctx.font = '500 ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = test;
  }
  ctx.fillText(line, x, yy);
}
function drawFlight(f) {
  const w = WEATHER[f.leg.weather];
  drawBg(f.leg.bg, f.px, f.py, 1.12);
  // mist / weather tint
  if (w.vis < 1) { ctx.fillStyle = 'rgba(190,210,230,' + (1 - w.vis) * 0.5 + ')'; ctx.fillRect(0, 0, W, H); }
  if (w.tint !== 'rgba(0,0,0,0)') { ctx.fillStyle = w.tint; ctx.fillRect(0, 0, W, H); }
  // rings: only the two nearest, far to near, so they never tangle into a knot
  const near = f.rings.filter((r) => !r.passed).slice().sort((a, b) => a.z - b.z).slice(0, 2);
  const sorted = near.slice().sort((a, b) => b.z - a.z);
  for (const r of sorted) {
    const depth = Math.max(0.06, 1 - r.z / 6);
    const cx = 640 + (r.x - f.px * 0.55) * 420 * depth + 240 * (1 - depth) * 0;
    const cy = 330 + (r.y - f.py * 0.5) * 260 * depth;
    const rad = 26 + depth * 150;
    drawRing(cx, cy, rad, r.fuel ? '#ffb02e' : '#ffd76a', null);
    if (hasUp('nav') && r === sorted[sorted.length - 1]) {
      ctx.strokeStyle = 'rgba(125,255,154,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(640, 430); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // rival shadow jet on leg 7
  if (f.leg.rival) {
    drawJet(640 + Math.sin(G.time * 0.7) * 260, 250 + Math.cos(G.time * 0.5) * 30, 0.42, 0.06, false);
    pill(880, 150, 300, 30, 'rgba(8,16,30,0.85)');
    text('RAJAWALI — gate time target 75 s', 1030, 170, 13, '#ff9a9a', 'center', '700');
  }
  if (G.view === 'cockpit') {
    drawCockpitPanel(f);
  } else {
    const gear = f.leg.vip && f.ringIdx >= f.rings.length - 1;
    drawJet(640 + f.px * -40, 430 + f.py * 26, 1.0, -f.vx * 0.12, gear);
  }
  if (f.leg.weather === 'rain') drawRain(160);
  drawHud(f, G.view === 'cockpit');
  if (G.paused) {
    ctx.fillStyle = 'rgba(4,8,16,0.72)'; ctx.fillRect(0, 0, W, H);
    pill(440, 280, 400, 160);
    text('PAUSED', 640, 340, 40, '#ffffff', 'center', '800');
    text('P resume  ·  M mute  ·  Esc base', 640, 386, 16, '#bcd6f5', 'center', '600');
  }
}

// ---------------------------------------------------------------- title + base screens
function drawTitle() {
  drawBg('bg-city.jpg', Math.sin(G.time * 0.05) * 0.4, 0, 1.12);
  ctx.fillStyle = 'rgba(6,12,24,0.45)'; ctx.fillRect(0, 0, W, H);
  pill(240, 44, 800, 92, 'rgba(8,16,30,0.85)');
  text('SKYLINE GATE', 640, 102, 56, '#ffffff', 'center', '800');
  text('DAWN METRO RING RUN  ·  KOTA TERUSAN', 640, 128, 17, '#ffd76a', 'center', '700');
  // seven legs list, left panel
  pill(40, 160, 560, 380);
  text('SEVEN GATES — ONE DAWN', 64, 192, 16, '#ffd76a', 'left', '700');
  LEGS.forEach((l, i) => {
    const y = 222 + i * 42;
    const done = i < G.legsDone, best = G.best[i];
    ctx.fillStyle = done ? '#7dff9a' : '#4da3ff';
    ctx.beginPath(); ctx.arc(78, y - 5, 7, 0, Math.PI * 2); ctx.fill();
    text((i + 1) + '. ' + l.name + ' — ' + l.sub, 96, y, 16, '#ffffff', 'left', '600');
    text((done ? 'DONE ' : '') + (best ? best + ' pts' : '') + '  ·  ' + WEATHER[l.weather].label, 580, y, 12, '#8fb8e8', 'right', '600');
  });
  text('Pilot: Andra "Langit" Pratama  ·  Tower: Sinta "Menara" Wijaya', 64, 516, 13, '#bcd6f5', 'left', '600');
  // right panel: controls + saves
  pill(640, 160, 600, 380);
  text('HOW TO FLY', 664, 192, 16, '#ffd76a', 'left', '700');
  const lines = ['ARROWS / WASD — steer the jet through the rings',
    'Q / E or mouse wheel — throttle (fuel burns faster at full)',
    'SHIFT — afterburner burst (needs Afterburner upgrade)',
    'C — cockpit / chase view   ·   P — pause   ·   M — mute',
    'Gold rings refill fuel  ·  clean streaks raise combo to x3',
    'Leg 6 carries VIP Ratna — fly smooth, comfort counts',
    'Leg 7: out-fly RAJAWALI (under 75 s) to unlock his dossier'];
  lines.forEach((l, i) => text(l, 664, 222 + i * 30, 14, '#eaf2ff', 'left', '500'));
  text('SAVE SLOTS', 664, 452, 14, '#ffd76a', 'left', '700');
  G.saves.forEach((s, i) => {
    pill(664 + i * 190, 466, 176, 56, s ? 'rgba(20,60,40,0.85)' : 'rgba(20,30,50,0.85)');
    text('SLOT ' + (i + 1), 678 + i * 190, 488, 13, '#8fb8e8', 'left', '700');
    text(s ? s.credits + ' cr · ' + s.legsDone + '/7 legs' : 'EMPTY', 678 + i * 190, 510, 13, '#ffffff', 'left', '600');
  });
  // press enter
  if (Math.floor(G.time * 1.6) % 2 === 0) {
    pill(440, 580, 400, 64, 'rgba(255,183,46,0.95)');
    text('PRESS ENTER TO FLY', 640, 622, 24, '#1a1206', 'center', '800');
  }
  text('Credits: ' + G.credits + '  ·  Best combo x' + G.bestCombo + '  ·  Rival dossier: ' + (G.rivalUnlocked ? 'UNLOCKED' : 'locked'), 640, 680, 14, '#eaf2ff', 'center', '600');
  addClick(440, 580, 400, 64, () => { G.screen = 'base'; });
}
function drawBase() {
  drawBg('bg-hangar.jpg', 0, 0, 1.08);
  ctx.fillStyle = 'rgba(6,12,24,0.55)'; ctx.fillRect(0, 0, W, H);
  pill(16, 10, 1248, 52);
  text('HANGAR — BANDARA TERUSAN', 32, 44, 22, '#ffffff', 'left', '800');
  text('Credits: ' + G.credits + ' cr   ·   Legs flown: ' + G.legsDone + '/7   ·   Best combo x' + G.bestCombo, 1240, 44, 15, '#ffd76a', 'right', '700');
  // crew strip: 5 portraits + quotes
  pill(16, 72, 1248, 148);
  text('CREW', 32, 98, 13, '#ffd76a', 'left', '700');
  CREW.forEach((c, i) => {
    const x = 32 + i * 246;
    const im = IMG[c.img];
    if (im) { ctx.save(); ctx.beginPath(); ctx.arc(x + 32, 148, 32, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(im, x, 116, 64, 64); ctx.restore(); }
    ctx.strokeStyle = '#3d5a80'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 32, 148, 32, 0, Math.PI * 2); ctx.stroke();
    text(c.name, x + 76, 138, 13, '#ffffff', 'left', '700');
    text(c.role, x + 76, 156, 11, '#8fb8e8', 'left', '600');
    wrapText(c.quote, x + 76, 176, 158, 11, '#d7e6fa', 14);
  });
  // upgrades: 4 x 2 grid
  pill(16, 230, 820, 252);
  text('HANGAR SHOP — 8 UPGRADES  (click or press 1–8)', 32, 258, 14, '#ffd76a', 'left', '700');
  UPGRADES.forEach((u, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 32 + col * 200, y = 272 + row * 104;
    const owned = hasUp(u.id), afford = G.credits >= u.price;
    pill(x, y, 188, 92, owned ? 'rgba(20,60,40,0.9)' : afford ? 'rgba(16,32,58,0.9)' : 'rgba(40,20,20,0.9)');
    text((i + 1) + '. ' + u.name, x + 10, y + 22, 13, '#ffffff', 'left', '700');
    text(u.desc, x + 10, y + 42, 11, '#bcd6f5', 'left', '500');
    text(owned ? 'OWNED' : u.price + ' cr', x + 10, y + 68, 13, owned ? '#7dff9a' : '#ffd76a', 'left', '700');
    addClick(x, y, 188, 92, () => buyUpgrade(u.id));
  });
  // route map + pilot log, right column
  pill(852, 230, 412, 252);
  text('ROUTE MAP — 7/7 LEGS', 868, 258, 14, '#ffd76a', 'left', '700');
  LEGS.forEach((l, i) => {
    const y = 282 + i * 26;
    ctx.fillStyle = i < G.legsDone ? '#7dff9a' : i === G.legsDone ? '#ffd76a' : '#4da3ff';
    ctx.beginPath(); ctx.arc(880, y - 4, 6, 0, Math.PI * 2); ctx.fill();
    if (i < 6) { ctx.strokeStyle = '#3d5a80'; ctx.beginPath(); ctx.moveTo(880, y + 2); ctx.lineTo(880, y + 20); ctx.stroke(); }
    text((i + 1) + '. ' + l.name + ' — ' + WEATHER[l.weather].label, 896, y, 13, '#ffffff', 'left', '600');
    text(G.best[i] ? G.best[i] + ' pts' : '', 1240, y, 12, '#8fb8e8', 'right', '600');
  });
  // bottom row: saves + pilot log + fly button
  pill(16, 492, 560, 168);
  text('SAVE SLOTS  (S = save to slot 1)', 32, 520, 14, '#ffd76a', 'left', '700');
  G.saves.forEach((s, i) => {
    pill(32 + i * 176, 532, 164, 62, s ? 'rgba(20,60,40,0.9)' : 'rgba(20,30,50,0.9)');
    text('SLOT ' + (i + 1) + (s ? '' : ' — EMPTY'), 44 + i * 176, 556, 13, '#ffffff', 'left', '700');
    text(s ? s.credits + ' cr · ' + s.legsDone + '/7' : 'click to save here', 44 + i * 176, 578, 11, '#bcd6f5', 'left', '600');
    addClick(32 + i * 176, 532, 164, 62, () => { if (s) loadSlot(i); else saveSlot(i); });
  });
  text('Click a filled slot to LOAD it. Save first, fly later.', 32, 624, 12, '#8fb8e8', 'left', '600');
  pill(16, 668, 560, 40, 'rgba(8,16,30,0.85)');
  text('Keys: 1–8 buy  ·  S save slot 1  ·  Enter fly next leg  ·  Esc title', 32, 694, 13, '#bcd6f5', 'left', '600');
  pill(592, 492, 672, 168);
  text('PILOT LOG', 608, 520, 14, '#ffd76a', 'left', '700');
  G.log.slice(-6).forEach((l, i) => text(l, 608, 546 + i * 20, 12, '#d7e6fa', 'left', '500'));
  pill(592, 668, 672, 40, 'rgba(255,183,46,0.95)');
  const nextLeg = LEGS[Math.min(G.legsDone, 6)];
  text('FLY NEXT LEG: ' + nextLeg.name.toUpperCase() + '  —  PRESS ENTER', 928, 694, 16, '#1a1206', 'center', '800');
  addClick(592, 668, 672, 40, () => startLeg(Math.min(G.legsDone, 6)));
}
function drawResults() {
  const r = G.results;
  drawBg(r.leg.bg, 0, 0, 1.08);
  ctx.fillStyle = 'rgba(6,12,24,0.6)'; ctx.fillRect(0, 0, W, H);
  pill(330, 40, 620, 110);
  text('LEG ' + (r.legIndex + 1) + ' COMPLETE — ' + r.leg.name.toUpperCase(), 640, 84, 24, '#ffffff', 'center', '800');
  text('Grade ' + r.grade + '   ·   ' + r.hits + '/' + r.rings + ' rings   ·   Best combo x' + r.bestCombo + '   ·   ' + Math.round(r.time) + ' s', 640, 118, 16, '#ffd76a', 'center', '700');
  // score breakdown + graph
  pill(60, 170, 560, 380);
  text('SCORE — ' + r.score + ' PTS', 84, 206, 20, '#ffffff', 'left', '800');
  const rows = [['Ring gates', r.ringScore], ['Time bonus', r.timeBonus], ['Fuel bonus', r.fuelBonus], ['Cargo pay', r.cargoPay]];
  rows.forEach((row, i) => {
    text(row[0], 84, 244 + i * 32, 15, '#bcd6f5', 'left', '600');
    text('+' + row[1], 580, 244 + i * 32, 15, '#ffffff', 'right', '700');
  });
  text('Grade ' + r.grade + (r.grade === 'S' ? ' — flawless dawn run!' : r.grade === 'A' ? ' — tower is impressed.' : r.grade === 'B' ? ' — solid, room to sharpen.' : ' — Bimo says the jet forgives you. Once.'), 84, 392, 13, '#d7e6fa', 'left', '600');
  if (r.rivalBeat) {
    pill(84, 420, 512, 84, 'rgba(120,30,30,0.9)');
    text('RAJAWALI DOSSIER UNLOCKED', 100, 448, 15, '#ffd76a', 'left', '800');
    text('Ex-test pilot, 214 gate wins. "Fly clean, Langit."', 100, 474, 13, '#ffffff', 'left', '600');
  } else if (r.leg.rival) {
    text('RAJAWALI target: under 75 s. You flew ' + Math.round(r.time) + ' s.', 84, 448, 13, '#ff9a9a', 'left', '600');
  }
  text('Credits now: ' + G.credits + ' cr', 84, 520, 14, '#7dff9a', 'left', '700');
  pill(660, 170, 560, 380);
  text('SCORE GRAPH — ALL LEGS', 684, 206, 16, '#ffd76a', 'left', '700');
  const max = Math.max(500, ...Object.values(G.best));
  LEGS.forEach((l, i) => {
    const y = 236 + i * 40, v = G.best[i] || 0;
    text((i + 1) + '. ' + l.name, 684, y, 13, '#ffffff', 'left', '600');
    bar(684, y + 6, 420, 14, v / max, i === r.legIndex ? '#ffd76a' : '#4da3ff');
    text(v ? String(v) : '—', 1116, y, 13, '#ffffff', 'left', '700');
  });
  pill(440, 580, 400, 64, 'rgba(255,183,46,0.95)');
  text(r.legIndex < 6 ? 'NEXT LEG — ENTER' : 'BACK TO BASE — ENTER', 640, 622, 20, '#1a1206', 'center', '800');
  addClick(440, 580, 400, 64, () => { G.screen = 'base'; });
}
function drawGameOver() {
  const o = G.over;
  drawBg('bg-city.jpg', 0, 0, 1.08);
  ctx.fillStyle = 'rgba(20,4,6,0.62)'; ctx.fillRect(0, 0, W, H);
  pill(340, 200, 600, 260);
  text('GAME OVER', 640, 268, 44, '#ff6a5e', 'center', '800');
  text(o.reason, 640, 312, 18, '#ffffff', 'center', '600');
  text('Leg: ' + o.leg + '   ·   Score banked: ' + o.score, 640, 344, 15, '#bcd6f5', 'center', '600');
  text('Bimo: "Walk it off, Langit. The jet is already in the hangar."', 640, 380, 14, '#d7e6fa', 'center', '600');
  pill(440, 400, 400, 56, 'rgba(255,183,46,0.95)');
  text('BACK TO BASE — ENTER', 640, 436, 19, '#1a1206', 'center', '800');
  addClick(440, 400, 400, 56, () => { G.screen = 'base'; });
}

// ---------------------------------------------------------------- main loop
let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t; G.time += dt;
  clickables = [];
  if (G.screen === 'flight' && G.flight && !G.paused) updateFlight(dt);
  audioThemeTick(dt);
  if (G.screen === 'title') drawTitle();
  else if (G.screen === 'base') drawBase();
  else if (G.screen === 'flight' && G.flight) drawFlight(G.flight);
  else if (G.screen === 'results' && G.results) drawResults();
  else if (G.screen === 'gameover' && G.over) drawGameOver();
  // number-key shop buys on base screen
  if (G.screen === 'base') {
    for (let i = 0; i < 8; i++) if (keys['Digit' + (i + 1)]) { keys['Digit' + (i + 1)] = false; buyUpgrade(UPGRADES[i].id); }
    if (keys.KeyS) { keys.KeyS = false; saveSlot(0); }
  }
}
requestAnimationFrame(frame);

// ---------------------------------------------------------------- staged screenshots (?shot=1..4)
function stageShot(n) {
  if (n === 1) {
    G.view = 'cockpit';
    startLeg(1);
    G.flight.px = 0.08; G.flight.py = -0.05; G.flight.throttle = 0.72;
    G.flight.rings[0].z = 1.6; G.flight.ringIdx = 0;
    G.radioLine = 0;
  } else if (n === 2) {
    G.view = 'chase';
    startLeg(1);
    G.flight.px = -0.18; G.flight.py = 0.06; G.flight.vx = -0.5; G.flight.throttle = 0.8;
    G.flight.rings[0].z = 1.4; G.flight.ringIdx = 0; G.flight.score = 640; G.flight.combo = 4; G.flight.mult = 2;
    G.radioLine = 1;
  } else if (n === 3) {
    G.view = 'chase';
    startLeg(5);
    G.flight.px = 0.05; G.flight.py = 0.28; G.flight.throttle = 0.5;
    G.flight.rings.forEach((r, i) => { if (i < 4) { r.passed = true; r.hit = true; } });
    G.flight.rings[4].z = 1.8; G.flight.ringIdx = 4; G.flight.hits = 4;
    G.flight.score = 1180; G.flight.combo = 6; G.flight.mult = 3;
    G.flight.fuel = 62; G.radioLine = 1;
  } else if (n === 4) {
    G.screen = 'base';
    G.credits = 1240; G.legsDone = 5; G.bestCombo = 6;
    G.upgrades = { engine: true, tank: true, flaps: true };
    G.best = { 0: 1240, 1: 1510, 2: 1180, 3: 1420, 4: 1690 };
    G.scores = [1240, 1510, 1180, 1420, 1690];
    G.saves[0] = snapshot();
    G.log = ['07:00 — Dawn briefing: seven gates, one city, no excuses.',
      '07:12 — Leg 1 Gerbang Sungai: grade S, 1240 pts.',
      '07:31 — Leg 2 Jembatan Pelangi: grade S, 1510 pts.',
      '07:52 — Leg 3 Stadion Terusan: grade S, 1180 pts.',
      '08:10 — Leg 4 Pelabuhan Pagi: grade S, 1420 pts.',
      '08:33 — Leg 5 Menara Kembar: grade S, 1690 pts, rain on the glass.'];
  }
  window.__stageShot = n;
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) {
  const hint = document.getElementById('hint');
  if (hint) hint.style.display = 'none';
  const wait = setInterval(() => {
    if (assetsReady) { clearInterval(wait); stageShot(Number(shotParam)); window.__shotReady = true; }
  }, 60);
}

// ---------------------------------------------------------------- test hooks (used by the headless playtest only)
window.SG = {
  G, LEGS, UPGRADES, CREW,
  startLeg, buyUpgrade, saveSlot, loadSlot, finishLeg, gameOver,
  assetsReady: () => assetsReady,
  state: () => ({ screen: G.screen, credits: G.credits, legsDone: G.legsDone,
    upgrades: Object.keys(G.upgrades), scores: G.scores, bestCombo: G.bestCombo }),
};
