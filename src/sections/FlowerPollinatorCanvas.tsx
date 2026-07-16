import { useEffect, useRef } from 'react';

/* ==========================================================
   Urban Plant Time · Temporal Mismatch · Flower & Pollinator / 城市植物时间·时间性错配·花与传粉者
   Complete Processing → Canvas 2D Migration
   ========================================================== */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const constrain = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const map = (v: number, a: number, b: number, c: number, d: number) => c + ((v - a) / (b - a)) * (d - c);
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

const PALETTE = [
  { r: 255, g: 61, b: 61 }, { r: 61, g: 255, b: 96 }, { r: 61, g: 144, b: 255 },
  { r: 255, g: 209, b: 61 }, { r: 255, g: 138, b: 226 }, { r: 0, g: 255, b: 255 },
  { r: 255, g: 149, b: 0 }, { r: 162, g: 255, b: 0 }, { r: 191, g: 0, b: 255 }, { r: 255, g: 94, b: 0 }
];

function grayedColor(c: { r: number; g: number; b: number }, w: number) {
  const gray = (c.r + c.g + c.b) / 3.0;
  return { r: lerp(c.r, gray, w), g: lerp(c.g, gray, w), b: lerp(c.b, gray, w) };
}

// ==========================================================
//                   GeoFlower
// ==========================================================
class GeoFlower {
  x: number; y: number; age: number; speed: number; baseScale: number; offsetPhase: number;
  type: number; isDead = false;
  bgColor: { r: number; g: number; b: number }; bgW: number; bgH: number; bgOffX: number; bgOffY: number;
  partCount: number; px: number[]; py: number[]; pw: number[]; ph: number[]; pRot: number[]; pAng: number[];
  pColors1: { r: number; g: number; b: number }[]; pColors2: { r: number; g: number; b: number }[]; dropped: boolean[];
  constructor(W: number, H: number) {
    this.x = 100 + Math.random() * (W - 200); this.y = 100 + Math.random() * (H - 300);
    this.age = -800 + Math.random() * 1400; this.speed = 0.5 + Math.random() * 0.5;
    this.baseScale = 0.6 + Math.random() * 0.7; this.offsetPhase = Math.random() * Math.PI * 2;
    this.type = Math.floor(Math.random() * 3);
    this.partCount = this.type === 0 ? 18 : (this.type === 1 ? 20 : 12);
    this.bgColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    this.bgW = (100 + Math.random() * 100) * this.baseScale; this.bgH = (120 + Math.random() * 100) * this.baseScale;
    this.bgOffX = Math.random() * 60 - 30; this.bgOffY = Math.random() * 60 - 30;
    this.px = new Array(this.partCount); this.py = new Array(this.partCount);
    this.pw = new Array(this.partCount); this.ph = new Array(this.partCount);
    this.pRot = new Array(this.partCount); this.pAng = new Array(this.partCount);
    this.pColors1 = new Array(this.partCount); this.pColors2 = new Array(this.partCount); this.dropped = new Array(this.partCount);
    this.initMorphology();
  }
  initMorphology() {
    for (let i = 0; i < this.partCount; i++) {
      this.pColors1[i] = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      this.pColors2[i] = PALETTE[Math.floor(Math.random() * PALETTE.length)]; this.dropped[i] = false;
      if (this.type === 0) { const r = (20 + Math.random() * 60) * this.baseScale; const a = Math.random() * Math.PI * 2; this.px[i] = Math.cos(a) * r; this.py[i] = Math.sin(a) * r; this.pw[i] = this.ph[i] = (15 + Math.random() * 20) * this.baseScale; this.pRot[i] = Math.random() * Math.PI / 2; this.pAng[i] = a; }
      else if (this.type === 1) { this.px[i] = 0; this.py[i] = 0; this.pw[i] = (120 + Math.random() * 120) * this.baseScale; this.ph[i] = (6 + Math.random() * 8) * this.baseScale; this.pRot[i] = Math.random() * Math.PI * 2; this.pAng[i] = this.pRot[i]; }
      else { this.pAng[i] = Math.random() * Math.PI * 2; const r = (50 + Math.random() * 50) * this.baseScale; this.px[i] = Math.cos(this.pAng[i]) * r; this.py[i] = Math.sin(this.pAng[i]) * r; this.pw[i] = (25 + Math.random() * 20) * this.baseScale; this.ph[i] = (5 + Math.random() * 5) * this.baseScale; this.pRot[i] = this.pAng[i]; }
    }
  }
  update(t: number) { this.age += t * this.speed; let allDropped = true; for (const b of this.dropped) if (!b) allDropped = false; if (this.age > 2800 || (this.age > 1600 && allDropped)) this.isDead = true; }
  displayBacking(ctx: CanvasRenderingContext2D) {
    const alpha = this.age < 400 ? map(this.age, 0, 400, 0, 20) : (this.age > 1400 ? map(this.age, 1400, 2000, 20, 0) : 20);
    if (alpha <= 0) return; ctx.save(); ctx.translate(this.x, this.y);
    ctx.fillStyle = `rgba(${this.bgColor.r},${this.bgColor.g},${this.bgColor.b},${alpha / 255})`; ctx.fillRect(this.bgOffX - this.bgW / 2, this.bgOffY - this.bgH / 2, this.bgW, this.bgH); ctx.restore();
  }
  display(ctx: CanvasRenderingContext2D, volFactor: number, shakeX: number, shakeY: number, temperature: number, frameCount: number, debris: FallingDot[], remnants: Array<{ x: number; y: number }>) {
    if (this.age < 0) return;
    const bloom = constrain(map(this.age, 0, 500, 0, 1), 0, 1);
    const grayVal = constrain(map(this.age, 700, 1100, 0, 1), 0, 1);
    const dropVal = constrain(map(this.age, 1200, 2600, 0, 1), 0, 1);
    ctx.save(); ctx.translate(this.x + shakeX, this.y + shakeY);
    const baseSway = Math.sin(frameCount * 0.03 + this.offsetPhase) * map(temperature, 1, 15, 0.05, 0.4);
    const musicSway = Math.sin(frameCount * 0.1 + this.offsetPhase) * (volFactor * 0.4);
    const sway = baseSway + musicSway; ctx.rotate(sway);
    if (this.type === 2) { ctx.strokeStyle = `rgb(${Math.floor(lerp(230, 0, grayVal))},${Math.floor(lerp(230, 0, grayVal))},${Math.floor(lerp(230, 0, grayVal))})`; ctx.lineWidth = lerp(2, 4, grayVal); for (let i = 0; i < this.partCount; i += 4) { const r = 90 * this.baseScale * bloom; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(this.pAng[i]) * r, Math.sin(this.pAng[i]) * r); ctx.stroke(); } }
    for (let i = 0; i < this.partCount; i++) {
      if (this.dropped[i]) continue;
      const perlinX = (Math.sin(i * 0.5 + frameCount * 0.05) * 0.5 + 0.5) * volFactor * 4.0 - volFactor * 2.0;
      const perlinY = (Math.sin((i + 100) * 0.5 + frameCount * 0.05) * 0.5 + 0.5) * volFactor * 4.0 - volFactor * 2.0;
      const curX = this.px[i] * bloom + perlinX; const curY = this.py[i] * bloom + perlinY;
      const globalX = this.x + (curX * Math.cos(sway) - curY * Math.sin(sway)) + shakeX;
      const globalY = this.y + (curX * Math.sin(sway) + curY * Math.cos(sway)) + shakeY;
      const c = grayedColor(this.pColors1[i], grayVal);
      if (grayVal > 0.98 && dropVal > Math.random()) { const dotSize = 1.5 + Math.random() * 1.5; debris.push(new FallingDot(globalX, globalY, dotSize, c)); remnants.push({ x: globalX, y: globalY }); this.dropped[i] = true; }
      ctx.save(); ctx.translate(curX, curY); ctx.rotate(this.pRot[i]); ctx.fillStyle = `rgb(${Math.floor(c.r)},${Math.floor(c.g)},${Math.floor(c.b)})`;
      if (this.type === 0) { ctx.fillRect(-this.pw[i] / 2, -this.ph[i] / 2, this.pw[i], this.ph[i]); const c2 = grayedColor(this.pColors2[i], grayVal); ctx.fillStyle = `rgb(${Math.floor(c2.r)},${Math.floor(c2.g)},${Math.floor(c2.b)})`; ctx.fillRect(-this.pw[i] * 0.25, -this.ph[i] * 0.25, this.pw[i] * 0.5, this.ph[i] * 0.5); }
      else { ctx.fillRect(-this.pw[i] * bloom / 2, -this.ph[i] / 2, this.pw[i] * bloom, this.ph[i]); }
      ctx.restore();
    }
    ctx.restore();
  }
}

// ==========================================================
//                   FallingDot
// ==========================================================
class FallingDot {
  x: number; y: number; vx: number; vy: number; size: number;
  c: { r: number; g: number; b: number }; isDone = false; offset: number;
  constructor(_x: number, _y: number, _s: number, _c: { r: number; g: number; b: number }) {
    this.x = _x; this.y = _y; this.size = _s; this.c = _c; this.vx = Math.random() - 0.5; this.vy = 0.5 + Math.random();
    this.offset = Math.random() * Math.PI * 2;
  }
  update(H: number) { this.x += this.vx + Math.sin(frameCount * 0.1 + this.offset) * 0.5; this.y += this.vy; this.vy += 0.1; if (this.y >= H - Math.random() * 7 - 3) { this.y = H - Math.random() * 7 - 3; this.isDone = true; } }
  display(ctx: CanvasRenderingContext2D) { ctx.fillStyle = `rgb(${Math.floor(this.c.r)},${Math.floor(this.c.g)},${Math.floor(this.c.b)})`; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
}
let frameCount = 0;

// ==========================================================
//                   Pollinator
// ==========================================================
class Pollinator {
  x: number; y: number; vx = 0; vy = 0; ax = 0; ay = 0;
  targetX = 0; targetY = 0; maxSpeed = 4.0; maxForce = 0.25;
  trail: Array<{ x: number; y: number }> = [];
  mainColor: { r: number; g: number; b: number }; accentColor: { r: number; g: number; b: number };
  energy = 100.0; maxEnergy = 100.0; isDead = false; startTime: number;
  constructor(W: number, H: number) {
    this.x = Math.random() * W; this.y = Math.random() * H;
    const angle = Math.random() * Math.PI * 2; this.vx = Math.cos(angle); this.vy = Math.sin(angle);
    this.mainColor = { r: 255, g: 215, b: 0 }; this.accentColor = { r: 255, g: 165, b: 0 };
    this.startTime = performance.now();
  }
  pickNewTarget(remnants: Array<{ x: number; y: number }>) {
    if (remnants.length > 0) { const t = remnants[Math.floor(Math.random() * remnants.length)]; this.targetX = t.x; this.targetY = t.y; }
    else { this.targetX = Math.random() * 900; this.targetY = Math.random() * 900; }
  }
  update(remnants: Array<{ x: number; y: number }>, volFactor: number, ripples: Ripple[]) {
    if (this.isDead) return;
    if (performance.now() - this.startTime > 20000) { this.isDead = true; return; }
    this.energy -= 0.1; if (this.energy < 0) this.energy = 0;
    const speedFactor = constrain(this.energy / this.maxEnergy, 0.3, 1.0);
    const currentMaxSpeed = (this.maxSpeed + volFactor * 6) * speedFactor;
    if (dist(this.x, this.y, this.targetX, this.targetY) < 5 || this.targetX === 0) {
      if (remnants.length > 0) {
        let nearestDist = 10000; let nearest: { x: number; y: number } | null = null;
        for (const p of remnants) { const d = dist(this.x, this.y, p.x, p.y); if (d < nearestDist) { nearestDist = d; nearest = p; } }
        if (nearest && nearestDist < 50) { this.energy = Math.min(this.maxEnergy, this.energy + 15); ripples.push(new Ripple(nearest.x, nearest.y)); const idx = remnants.indexOf(nearest); if (idx > -1) remnants.splice(idx, 1); }
      }
      this.pickNewTarget(remnants);
    }
    const dx = this.targetX - this.x; const dy = this.targetY - this.y;
    const dLen = Math.sqrt(dx * dx + dy * dy) || 1;
    const desiredX = (dx / dLen) * currentMaxSpeed; const desiredY = (dy / dLen) * currentMaxSpeed;
    const steerX = desiredX - this.vx; const steerY = desiredY - this.vy;
    const sLen = Math.sqrt(steerX * steerX + steerY * steerY) || 1;
    const limitedSteerX = (steerX / sLen) * Math.min(this.maxForce, sLen);
    const limitedSteerY = (steerY / sLen) * Math.min(this.maxForce, sLen);
    this.vx += limitedSteerX; this.vy += limitedSteerY;
    const vLen = Math.sqrt(this.vx * this.vx + this.vy * this.vy) || 1;
    if (vLen > currentMaxSpeed) { this.vx = (this.vx / vLen) * currentMaxSpeed; this.vy = (this.vy / vLen) * currentMaxSpeed; }
    this.x += this.vx; this.y += this.vy;
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 80) this.trail.shift();
  }
  display(ctx: CanvasRenderingContext2D, frameCount: number, volFactor: number) {
    if (this.isDead) return;
    ctx.strokeStyle = `rgba(255,0,0,0.4)`; ctx.lineWidth = 0.7;
    ctx.beginPath(); for (let i = 0; i < this.trail.length; i++) { if (i === 0) ctx.moveTo(this.trail[i].x, this.trail[i].y); else ctx.lineTo(this.trail[i].x, this.trail[i].y); } ctx.stroke();
    ctx.save(); ctx.translate(this.x, this.y); const heading = Math.atan2(this.vy, this.vx); ctx.rotate(heading);
    const flapFreq = 0.4 + volFactor * 0.6; const flap = (Math.sin(frameCount * flapFreq) * 0.5 + 0.5) * constrain(this.energy / this.maxEnergy, 0.3, 1.0);
    ctx.fillStyle = `rgba(${this.mainColor.r},${this.mainColor.g},${this.mainColor.b},0.8)`;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 * flap + 10, -20); ctx.lineTo(30, -5); ctx.lineTo(10, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, 8); ctx.lineTo(25 * flap + 5, 25); ctx.lineTo(5, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(${this.accentColor.r},${this.accentColor.g},${this.accentColor.b},0.8)`; ctx.beginPath(); ctx.arc(20, 22, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.scale(-1, 1);
    ctx.fillStyle = `rgba(${this.mainColor.r},${this.mainColor.g},${this.mainColor.b},0.8)`;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 * flap + 10, -20); ctx.lineTo(30, -5); ctx.lineTo(10, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, 8); ctx.lineTo(25 * flap + 5, 25); ctx.lineTo(5, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(${this.accentColor.r},${this.accentColor.g},${this.accentColor.b},0.8)`; ctx.beginPath(); ctx.arc(20, 22, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#000'; ctx.fillRect(-1, -10, 2, 20); ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(5, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(-5, -12); ctx.stroke();
    ctx.restore();
  }
}

// ==========================================================
//                   Ripple
// ==========================================================
class Ripple {
  x: number; y: number; r = 5; alpha = 150;
  constructor(_x: number, _y: number) { this.x = _x; this.y = _y; }
  update() { this.r += 1.5; this.alpha -= 3; }
  display(ctx: CanvasRenderingContext2D) { ctx.strokeStyle = `rgba(150,150,150,${this.alpha / 255})`; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.stroke(); }
  isDead() { return this.alpha <= 0; }
}

// ==========================================================
//                   DeathParticle
// ==========================================================
class DeathParticle {
  x: number; y: number; vx: number; vy: number; size: number; life: number;
  constructor(_x: number, _y: number) { this.x = _x; this.y = _y; this.vx = Math.random() * 3 - 1.5; this.vy = Math.random() * 3 - 2; this.size = 2 + Math.random() * 3; this.life = 255; }
  update() { this.x += this.vx; this.y += this.vy; this.vy += 0.08; this.life -= 5; }
  display(ctx: CanvasRenderingContext2D) { ctx.fillStyle = `rgba(0,0,0,${this.life / 255})`; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
  isDone() { return this.life <= 0; }
}

// ==========================================================
//                   State & Main Loop
// ==========================================================
interface FlowerPollState {
  W: number; H: number; temperature: number; garden: GeoFlower[]; debris: FallingDot[];
  remnants: Array<{ x: number; y: number }>; floor: Array<{ x: number; y: number }>;
  pollinators: Pollinator[]; ripples: Ripple[]; pollinatorsSpawned: boolean;
  deathParticles: DeathParticle[]; smoothedVolume: number; volFactor: number;
  globalShakeX: number; globalShakeY: number; audioVolume: number;
  isDraggingSlider: boolean;
}

function createState(W: number, H: number): FlowerPollState {
  const garden: GeoFlower[] = [];
  for (let i = 0; i < 18; i++) garden.push(new GeoFlower(W, H));
  return { W, H, temperature: 1.0, garden, debris: [], remnants: [], floor: [], pollinators: [], ripples: [], pollinatorsSpawned: false, deathParticles: [], smoothedVolume: 0, volFactor: 0, globalShakeX: 0, globalShakeY: 0, audioVolume: 0, isDraggingSlider: false };
}

function drawTighteningBorder(ctx: CanvasRenderingContext2D, W: number, H: number, temperature: number, volFactor: number, fc: number) {
  const maxThick = 150;
  const baseThick = constrain(map(temperature, 1.0, 15.0, 0, maxThick), 0, maxThick);
  const pulse = volFactor * 5.0 * Math.sin(fc * 0.2);
  const borderThick = constrain(baseThick + pulse, 0, maxThick);
  if (borderThick <= 0) return;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, borderThick); ctx.fillRect(0, 0, borderThick, H);
  ctx.fillRect(W - borderThick, 0, borderThick, H); ctx.fillRect(0, H - borderThick, W, borderThick);
}

function drawUI(ctx: CanvasRenderingContext2D, W: number, H: number, s: FlowerPollState, fc: number) {
  const maxThick = 150;
  const baseThick = map(s.temperature, 1.0, 15.0, 0, maxThick);
  const pulse = s.volFactor * 5.0 * Math.sin(fc * 0.2);
  const borderThick = constrain(baseThick + pulse, 0, maxThick);
  const topOverlaps = borderThick > 70; const topRightOverlaps = borderThick > 15;
  const bottomOverlaps = (H - borderThick) <= (H - 45);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = topOverlaps ? '#c8c8c8' : '#787878'; ctx.font = '12px "PingFang SC", sans-serif';
  ctx.fillText('交互逻辑 / INTERACTION:', 20, 25);
  ctx.font = '11px "PingFang SC", sans-serif';
  ctx.fillText('· 拖动底部滑块提高温度 (加速生命周期，不可逆)', 20, 45);
  ctx.fillText('  Drag bottom slider to heat up (accelerates life cycle)', 20, 60);
  ctx.fillText('· 产生声音触发声控共振 (影响物理形态与昆虫)', 20, 80);
  ctx.fillText('  Make sound to trigger acoustic resonance', 20, 95);
  ctx.fillStyle = topRightOverlaps ? '#fff' : '#000'; ctx.font = '12px "PingFang SC", sans-serif';
  ctx.fillText(`麦克风音量 / MIC VOLUME: ${s.smoothedVolume.toFixed(2)}`, W - 230, 30);
  ctx.strokeStyle = topRightOverlaps ? '#fff' : '#646464'; ctx.lineWidth = 1;
  ctx.strokeRect(W - 230, 40, 100, 10);
  ctx.fillStyle = `rgba(${topRightOverlaps ? 255 : 0},${topRightOverlaps ? 255 : 0},${topRightOverlaps ? 255 : 0},0.6)`;
  ctx.fillRect(W - 230, 40, map(s.smoothedVolume, 0, 0.5, 0, 100), 10);
  ctx.fillStyle = bottomOverlaps ? '#fff' : '#000'; ctx.font = '11px "PingFang SC", sans-serif';
  ctx.fillText('温度加速 (不可逆转) / TEMP ACCELERATION (IRREVERSIBLE)', 200, H - 55);
  ctx.strokeStyle = bottomOverlaps ? '#505050' : '#c8c8c8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(200, H - 40); ctx.lineTo(700, H - 40); ctx.stroke();
  ctx.fillStyle = '#ff0000';
  const sliderX = map(s.temperature, 1, 15, 200, 700);
  ctx.fillRect(sliderX - 5, H - 45, 10, 10);
  ctx.fillStyle = '#000'; ctx.font = '10px "PingFang SC", sans-serif';
  ctx.fillText(`${s.temperature.toFixed(1)}x`, sliderX + 12, H - 40);
}

function drawScene(ctx: CanvasRenderingContext2D, s: FlowerPollState, fc: number) {
  frameCount = fc;
  const { W, H } = s;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const vol = s.audioVolume;
  s.smoothedVolume = s.smoothedVolume * 0.8 + vol * 0.2;
  s.volFactor = constrain(map(s.smoothedVolume, 0, 0.5, 0, 2), 0, 2);
  const shakeAmp = s.volFactor * 3.0;
  s.globalShakeX = Math.random() * shakeAmp * 2 - shakeAmp;
  s.globalShakeY = Math.random() * shakeAmp * 2 - shakeAmp;
  drawTighteningBorder(ctx, W, H, s.temperature, s.volFactor, fc);
  ctx.save(); ctx.translate(s.globalShakeX, s.globalShakeY);
  ctx.fillStyle = '#000';
  for (const r of s.remnants) { ctx.beginPath(); ctx.arc(r.x, r.y, 1, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(120,120,120,0.7)';
  for (const f of s.floor) { ctx.beginPath(); ctx.arc(f.x, f.y, 1.25, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  for (const gf of s.garden) gf.displayBacking(ctx);
  for (let i = s.garden.length - 1; i >= 0; i--) {
    const gf = s.garden[i]; gf.update(s.temperature); gf.display(ctx, s.volFactor, s.globalShakeX, s.globalShakeY, s.temperature, fc, s.debris, s.remnants);
    if (gf.isDead) s.garden.splice(i, 1);
  }
  ctx.save(); ctx.translate(s.globalShakeX, s.globalShakeY);
  for (let i = s.debris.length - 1; i >= 0; i--) { const d = s.debris[i]; d.update(H); d.display(ctx); if (d.isDone) { s.floor.push({ x: d.x, y: d.y }); s.debris.splice(i, 1); } }
  ctx.restore();
  if (s.garden.length <= 6 && !s.pollinatorsSpawned && s.remnants.length > 5) {
    for (let i = 0; i < 4; i++) s.pollinators.push(new Pollinator(W, H));
    s.pollinatorsSpawned = true;
  }
  for (let i = s.ripples.length - 1; i >= 0; i--) { const r = s.ripples[i]; r.update(); r.display(ctx); if (r.isDead()) s.ripples.splice(i, 1); }
  for (let i = s.pollinators.length - 1; i >= 0; i--) {
    const p = s.pollinators[i]; p.update(s.remnants, s.volFactor, s.ripples); p.display(ctx, fc, s.volFactor);
    if (p.isDead) { for (let j = 0; j < 15; j++) s.deathParticles.push(new DeathParticle(p.x, p.y)); s.pollinators.splice(i, 1); }
  }
  for (let i = s.deathParticles.length - 1; i >= 0; i--) { const dp = s.deathParticles[i]; dp.update(); dp.display(ctx); if (dp.isDone()) s.deathParticles.splice(i, 1); }
  drawUI(ctx, W, H, s, fc);
}

// ==========================================================
//                   React Component
// ==========================================================
interface Props { onBack: () => void; }

export default function FlowerPollinatorCanvas({ onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<FlowerPollState | null>(null);
  const animRef = useRef(0); const frameRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const parent = canvas.parentElement; if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const W = parent.clientWidth; const H = parent.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctxRaw = canvas.getContext('2d'); if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw; ctx.scale(dpr, dpr);
    const s = createState(W, H); stateRef.current = s;
    navigator.mediaDevices?.getUserMedia({ audio: true }).then((stream) => {
      audioCtxRef.current = new AudioContext();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 64;
      const src = audioCtxRef.current.createMediaStreamSource(stream);
      src.connect(analyserRef.current);
    }).catch(() => {});
    const dataArray = new Uint8Array(64);
    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const my = (e.clientY - rect.top) * (H / rect.height);
      const mx = (e.clientX - rect.left) * (W / rect.width);
      if (my > H - 60 && mx >= 200 && mx <= 700) s.isDraggingSlider = true;
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!stateRef.current?.isDraggingSlider) return;
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width);
      stateRef.current.temperature = constrain(map(mx, 200, 700, 1.0, 15.0), 1.0, 15.0);
    };
    const handleMouseUp = () => { if (stateRef.current) stateRef.current.isDraggingSlider = false; };
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    function animate() {
      animRef.current = requestAnimationFrame(animate); frameRef.current++;
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0; for (let i = 0; i < 64; i++) sum += dataArray[i];
        if (stateRef.current) stateRef.current.audioVolume = (sum / 64 / 255);
      }
      if (stateRef.current) drawScene(ctx, stateRef.current, frameRef.current);
    }
    animate();
    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#fff' }}>
      <div style={{ width: '70%', height: '100%', position: 'relative' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', cursor: 'default' }} />
      </div>
      <div style={{ width: '30%', height: '100%', overflowY: 'auto', background: '#ebebeb', borderLeft: '1px solid rgba(0,0,0,0.12)', padding: '32px 24px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a0a0a0', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '24px', padding: 0, fontFamily: 'inherit' }}>
          <span>&#8592;</span> Back / 返回
        </button>
        <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>Controls / 操控</div>
        <div style={{ fontSize: '12px', lineHeight: 2, color: '#000', fontFamily: 'monospace' }}>
          <div>[拖动底部滑块] 提高温度加速生命周期</div>
          <div>[产生声音] 触发声控共振</div>
          <div>温度提升不可逆转</div>
        </div>
        <div style={{ marginTop: '32px', fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.04em', lineHeight: 1.6 }}>
          In the Anthropocene climate crisis, extinction often occurs through silent "missed connections." The perfectly synchronized phenological clock of nature, refined over millennia, is being completely disrupted by irreversible global warming. / 在人类世的气候危机中，物种灭绝往往发生在无声的"错过"之中。
        </div>
      </div>
    </div>
  );
}
