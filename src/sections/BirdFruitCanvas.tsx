import { useEffect, useRef } from 'react';

/* ==========================================================
   Urban Plant Time · Temporal Mismatch · Fruit & Bird / 城市植物时间·时间性错配·果实与鸟
   Complete Processing → Canvas 2D Migration
   ========================================================== */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const constrain = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const map = (v: number, a: number, b: number, c: number, d: number) => c + ((v - a) / (b - a)) * (d - c);
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

// --- Palette ---
const PALETTE = [
  { r: 111, g: 168, b: 255 }, { r: 168, g: 230, b: 161 },
  { r: 244, g: 193, b: 225 }, { r: 253, g: 241, b: 155 },
  { r: 0, g: 168, b: 45 }, { r: 217, g: 0, b: 0 },
  { r: 74, g: 144, b: 226 }
];
const BLACK_BIRD = { r: 34, g: 34, b: 34 };

// ==========================================================
//                   GeometricApple
// ==========================================================
class GeometricApple {
  p: number; branchLen: number; offsetX: number; offsetY: number;
  rotationOffset: number; birthPoint: number; baseScale: number;
  originalColor: { r: number; g: number; b: number }; isDetached = false;
  vX: number[] = [-15, 10, 20, 22, 15, -12, -22, -18];
  vY: number[] = [-15, -18, -5, 10, 20, 22, 8, -5];
  constructor(_p: number, _len: number) {
    this.p = _p; this.branchLen = _len;
    this.originalColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    this.offsetX = Math.random() * 4 - 2; this.offsetY = 4;
    this.rotationOffset = Math.random() * 0.6 - 0.3;
    this.birthPoint = 0.1 + Math.random() * 0.7; this.baseScale = 0.3 + Math.random() * 0.15;
  }
  display(ctx: CanvasRenderingContext2D, bLen: number, alpha: number, lifeTimer: number, screenX: (x: number, y: number) => number, screenY: (x: number, y: number) => number, globalShakeX: number, globalShakeY: number, fallingApples: FallingApple[]) {
    if (this.isDetached || lifeTimer < this.birthPoint) return;
    const age = (lifeTimer - this.birthPoint) * 2.2;
    const growth = constrain(map(age, 0, 0.5, 0, 1), 0, 1);
    const decay = constrain(map(age, 0.8, 1.2, 0, 1), 0, 1);
    const tx = this.p * bLen + this.offsetX; const ty = this.offsetY;
    const currentScale = growth * this.baseScale;
    if (decay >= 1.0) {
      const worldX = screenX(tx, ty) - globalShakeX;
      const worldY = screenY(tx, ty) - globalShakeY;
      fallingApples.push(new FallingApple(worldX, worldY, currentScale, this.rotationOffset, this.vX, this.vY, { r: 60, g: 60, b: 60 }));
      this.isDetached = true; return;
    }
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(this.rotationOffset); ctx.scale(currentScale, currentScale);
    const gray = (this.originalColor.r + this.originalColor.g + this.originalColor.b) / 3;
    const rc = lerp(this.originalColor.r, gray, decay);
    const gc = lerp(this.originalColor.g, gray, decay);
    const bc = lerp(this.originalColor.b, gray, decay);
    ctx.fillStyle = `rgba(80,${Math.floor(80)},${Math.floor(80)},${alpha / 255})`;
    ctx.fillRect(-1, -17, 2, 10);
    ctx.fillStyle = `rgba(${Math.floor(rc)},${Math.floor(gc)},${Math.floor(bc)},${alpha / 255})`;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { if (i === 0) ctx.moveTo(this.vX[i], this.vY[i]); else ctx.lineTo(this.vX[i], this.vY[i]); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ==========================================================
//                   FallingApple
// ==========================================================
class FallingApple {
  x: number; y: number; vy = 0; scale: number; rot: number; life = 255;
  vX: number[]; vY: number[]; c: { r: number; g: number; b: number }; onGround = false;
  constructor(_x: number, _y: number, _s: number, _r: number, _vX: number[], _vY: number[], _c: { r: number; g: number; b: number }) {
    this.x = _x; this.y = _y; this.scale = _s; this.rot = _r; this.vX = [..._vX]; this.vY = [..._vY]; this.c = _c;
  }
  updateAndDisplay(ctx: CanvasRenderingContext2D, H: number) {
    if (!this.onGround) { this.y += this.vy; this.vy += 0.45; if (this.y >= H - 60) { this.y = H - 60; this.onGround = true; } } else { this.life -= 0.08; }
    if (this.life < 1) return;
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rot); ctx.scale(this.scale, this.scale);
    ctx.fillStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${this.life / 255})`;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { if (i === 0) ctx.moveTo(this.vX[i], this.vY[i]); else ctx.lineTo(this.vX[i], this.vY[i]); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ==========================================================
//                   LeafBlock
// ==========================================================
class LeafBlock {
  p: number; ox: number; oy: number; sz: number; gray: number;
  constructor(_p: number) { this.p = _p; this.sz = 5 + Math.random() * 7; this.gray = 180 + Math.random() * 60; this.ox = Math.random() * 16 - 8; this.oy = Math.random() * 16 - 8; }
  display(ctx: CanvasRenderingContext2D, len: number, alpha: number) {
    ctx.fillStyle = `rgba(${Math.floor(this.gray)},${Math.floor(this.gray)},${Math.floor(this.gray)},${Math.min(alpha, 130) / 255})`;
    ctx.fillRect(this.p * len + this.ox, this.oy, this.sz, this.sz);
  }
}

// ==========================================================
//                   BranchSegment
// ==========================================================
class BranchSegment {
  x1: number; y1: number; x2: number; y2: number; angle: number; len: number;
  gen: number; drawX = 0; drawY = 0;
  leaves: LeafBlock[] = []; fruits: GeometricApple[] = [];
  constructor(_x1: number, _y1: number, _x2: number, _y2: number, _g: number, _ang: number, _l: number) {
    this.x1 = _x1; this.y1 = _y1; this.x2 = _x2; this.y2 = _y2; this.gen = _g; this.angle = _ang; this.len = _l;
    for (let i = 0; i < Math.floor(1 + Math.random() * 3); i++) this.leaves.push(new LeafBlock(0.1 + Math.random() * 0.8));
    if (this.gen <= 4 && Math.random() < 0.6) { const c = Math.floor(1 + Math.random() * 2); for (let j = 0; j < c; j++) this.fruits.push(new GeometricApple(0.3 + Math.random() * 0.6, this.len)); }
  }
  display(ctx: CanvasRenderingContext2D, steerA: number, alpha: number, lifeTimer: number, globalShakeX: number, globalShakeY: number, fallingApples: FallingApple[]) {
    ctx.save(); ctx.translate(this.x1, this.y1); ctx.rotate(this.angle + steerA * (1.1 - this.gen / 5.0));
    const mx = Math.cos(this.angle + steerA * (1.1 - this.gen / 5.0)) * this.len * 0.5;
    const my = Math.sin(this.angle + steerA * (1.1 - this.gen / 5.0)) * this.len * 0.5;
    this.drawX = this.x1 + mx - globalShakeX;
    this.drawY = this.y1 + my - globalShakeY;
    ctx.strokeStyle = `rgba(180,180,180,${Math.min(alpha, 160) / 255})`;
    ctx.lineWidth = Math.max(0.5, map(this.gen, 0, 5, 5, 0.5));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(this.len, 0); ctx.stroke();
    for (const lb of this.leaves) lb.display(ctx, this.len, alpha);
    for (const apple of this.fruits) apple.display(ctx, this.len, alpha, lifeTimer, (_x, _y) => ctx.canvas.width / 2 + _x, (_x, _y) => ctx.canvas.height / 2 + _y, globalShakeX, globalShakeY, fallingApples);
    ctx.restore();
  }
}

// ==========================================================
//                   Plant
// ==========================================================
class Plant {
  rootX: number; lifeTimer = 0; steerAngle = 0; plantAlpha = 0;
  segments: BranchSegment[] = [];
  constructor(W: number, _H: number) {
    this.rootX = Math.random() * (W * 0.7) + W * 0.15;
    this.createBranch(0, 0, -Math.PI / 2, 100 + Math.random() * 50, 5);
  }
  createBranch(x1: number, y1: number, angle: number, len: number, gen: number) {
    const x2 = x1 + Math.cos(angle) * len; const y2 = y1 + Math.sin(angle) * len;
    this.segments.push(new BranchSegment(x1, y1, x2, y2, gen, angle, len));
    if (gen > 0) { const num = Math.floor(1 + Math.random() * 3); for (let i = 0; i < num; i++) this.createBranch(x2, y2, angle + Math.random() * 1.4 - 0.7, len * (0.65 + Math.random() * 0.15), gen - 1); }
  }
  updateAndDisplay(ctx: CanvasRenderingContext2D, temperature: number, volFactor: number, frameCount: number, H: number, globalShakeX: number, globalShakeY: number, fallingApples: FallingApple[]) {
    if (this.plantAlpha < 255) this.plantAlpha += 10;
    this.lifeTimer += 0.001 * temperature;
    const soundSwing = volFactor * 0.04;
    this.steerAngle = Math.sin(frameCount * 0.02 + this.rootX) * 0.06 + soundSwing;
    ctx.save(); ctx.translate(this.rootX, H * 0.9);
    for (const bs of this.segments) bs.display(ctx, this.steerAngle, this.plantAlpha, this.lifeTimer, globalShakeX, globalShakeY, fallingApples);
    ctx.restore();
  }
}

// ==========================================================
//                   Ripple
// ==========================================================
class Ripple {
  x: number; y: number; r = 0; alpha = 255;
  constructor(_x: number, _y: number) { this.x = _x; this.y = _y; }
  updateAndDisplay(ctx: CanvasRenderingContext2D) {
    this.r += 2.5; this.alpha -= 3.5; if (this.alpha <= 0) return;
    ctx.strokeStyle = `rgba(200,240,255,${this.alpha / 255})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(200,240,255,${this.alpha * 0.5 / 255})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.r * 1.5, 0, Math.PI * 2); ctx.stroke();
  }
}

// ==========================================================
//                   Particle
// ==========================================================
class Particle {
  x: number; y: number; vx: number; vy: number; alpha = 255;
  c: { r: number; g: number; b: number };
  constructor(_x: number, _y: number, _c: { r: number; g: number; b: number }) {
    this.x = _x; this.y = _y; this.c = _c;
    const angle = Math.random() * Math.PI * 2; const speed = 1 + Math.random() * 5;
    this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed;
  }
  updateAndDisplay(ctx: CanvasRenderingContext2D) {
    this.x += this.vx; this.y += this.vy; this.vy += Math.random() * 0.1 + 0.05; this.alpha -= Math.random() * 3 + 2;
    if (this.alpha <= 0) return; ctx.fillStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${this.alpha / 255})`;
    ctx.fillRect(this.x, this.y, 4, 4);
  }
}

// ==========================================================
//                   Bird
// ==========================================================
class Bird {
  x: number; y: number; vx = 0; vy = 0; c: { r: number; g: number; b: number };
  baseScale: number; stops = 0; waitTimer = 0; state = 0;
  targetX = 0; targetY = 0;
  constructor(birdColor: { r: number; g: number; b: number }, W: number, H: number) {
    this.x = -(50 + Math.random() * 100); this.y = Math.random() * (H * 0.5) + H * 0.1;
    this.c = birdColor; this.baseScale = 1.3 + Math.random() * 0.3;
    this.pickTarget(W, H);
  }
  pickTarget(W: number, H: number) {
    this.targetX = Math.random() * (W * 0.7) + W * 0.15;
    this.targetY = Math.random() * (H * 0.4) + H * 0.2;
  }
  isFinished() { return this.state === 3; }
  updateAndDisplay(ctx: CanvasRenderingContext2D, W: number, H: number, frameCount: number, _forest: Plant[]) {
    if (this.state === 3) return;
    const migrationX = W + 200; const migrationY = H * 0.4;
    switch (this.state) {
      case 0: {
        const dx = this.targetX - this.x; const dy = this.targetY - this.y;
        const dmx = migrationX - this.x; const dmy = migrationY - this.y;
        const dLen = Math.sqrt(dx * dx + dy * dy) || 1;
        const mLen = Math.sqrt(dmx * dmx + dmy * dmy) || 1;
        const fdx = (dx / dLen) * 0.8 + (dmx / mLen) * 0.2;
        const fdy = (dy / dLen) * 0.8 + (dmy / mLen) * 0.2;
        const fl = Math.sqrt(fdx * fdx + fdy * fdy) || 1;
        const targetVx = (fdx / fl) * 4.5; const targetVy = (fdy / fl) * 4.5;
        this.vx += (targetVx - this.vx) * 0.1; this.vy += (targetVy - this.vy) * 0.1;
        this.x += this.vx; this.y += this.vy;
        if (dist(this.x, this.y, this.targetX, this.targetY) < 10) { this.x = this.targetX; this.y = this.targetY; this.state = 1; this.waitTimer = 90; }
        break;
      }
      case 1:
        this.waitTimer--;
        if (this.waitTimer <= 0) { this.stops++; if (this.stops >= 3) this.state = 2; else { this.state = 0; this.pickTarget(W, H); } }
        break;
      case 2: {
        const dx = migrationX - this.x; const dy = migrationY - this.y;
        const dLen = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetVx = (dx / dLen) * 5.5; const targetVy = (dy / dLen) * 5.5;
        this.vx += (targetVx - this.vx) * 0.05; this.vy += (targetVy - this.vy) * 0.05;
        this.x += this.vx; this.y += this.vy;
        if (this.x > W + 50) this.state = 3;
        break;
      }
    }
    ctx.save(); ctx.translate(this.x, this.y);
    if (this.state === 0 || this.state === 2) { const heading = Math.atan2(this.vy, this.vx); ctx.rotate(heading); }
    ctx.scale(this.baseScale, this.baseScale); ctx.fillStyle = `rgb(${Math.floor(this.c.r * 0.8)},${Math.floor(this.c.g * 0.8)},${Math.floor(this.c.b * 0.8)})`;
    const flapAngle = Math.sin(frameCount * 0.08 + this.x * 0.01) * 0.7;
    if (this.state === 0 || this.state === 2) {
      ctx.save(); ctx.translate(-2, -2); ctx.rotate(flapAngle);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -22); ctx.lineTo(4, -28); ctx.lineTo(16, -10); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = `rgb(${this.c.r},${this.c.g},${this.c.b})`;
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(20, 4); ctx.lineTo(20, -4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-3.5, -0.5, 3.5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(-1.5, 0, 3, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1.5, 0, 3, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgb(${this.c.r},${this.c.g},${this.c.b})`;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(-4, 17); ctx.lineTo(4, 17); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 2, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -3, 4.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// ==========================================================
//                   State
// ==========================================================
interface BirdFruitState {
  W: number; H: number; temperature: number; totalTreesCreated: number; maxTrees: number;
  simPhase: number; numBirds: number; birdsToSpawn: number; migrationX: number; migrationY: number;
  forest: Plant[]; fallingApples: FallingApple[]; birds: Bird[]; ripples: Ripple[]; particles: Particle[];
  smoothedVolume: number; volFactor: number; globalShakeX: number; globalShakeY: number;
  audioVolume: number; isDraggingSlider: boolean;
}

function createState(W: number, H: number): BirdFruitState {
  const s: BirdFruitState = {
    W, H, temperature: 1.0, totalTreesCreated: 5, maxTrees: 9,
    simPhase: 0, numBirds: 7, birdsToSpawn: 0, migrationX: W + 200, migrationY: H * 0.4,
    forest: [], fallingApples: [], birds: [], ripples: [], particles: [],
    smoothedVolume: 0, volFactor: 0, globalShakeX: 0, globalShakeY: 0,
    audioVolume: 0, isDraggingSlider: false,
  };
  for (let i = 0; i < 5; i++) {
    const p = new Plant(W, H); p.lifeTimer = 0.3 + Math.random() * 0.2; p.plantAlpha = 255;
    s.forest.push(p);
  }
  return s;
}

// ==========================================================
//                   Draw Functions
// ==========================================================
function drawTighteningBorder(ctx: CanvasRenderingContext2D, W: number, H: number, temperature: number, volFactor: number, frameCount: number) {
  const maxThick = 150;
  const baseThick = map(temperature, 1.0, 15.0, 0, maxThick);
  const pulse = volFactor * 6.0 * Math.sin(frameCount * 0.2);
  const borderThick = constrain(baseThick + pulse, 0, maxThick + 30);
  if (borderThick <= 0) return;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, borderThick); ctx.fillRect(0, 0, borderThick, H);
  ctx.fillRect(W - borderThick, 0, borderThick, H); ctx.fillRect(0, H - borderThick, W, borderThick);
}

function drawUI(ctx: CanvasRenderingContext2D, W: number, H: number, s: BirdFruitState, frameCount: number) {
  const maxThick = 150;
  const baseThick = map(s.temperature, 1.0, 15.0, 0, maxThick);
  const pulse = s.volFactor * 6.0 * Math.sin(frameCount * 0.2);
  const borderThick = constrain(baseThick + pulse, 0, maxThick + 30);
  const topOverlaps = borderThick > 70; const topRightOverlaps = borderThick > 15;
  const bottomOverlaps = (H - borderThick) <= (H - 45);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = topOverlaps ? '#c8c8c8' : '#787878'; ctx.font = '12px "PingFang SC", sans-serif';
  ctx.fillText('交互逻辑 / INTERACTION:', 20, 25);
  ctx.font = '11px "PingFang SC", sans-serif';
  ctx.fillText('· 拖动底部滑块提高温度 (加速生命周期，不可逆)', 20, 45);
  ctx.fillText('  Drag bottom slider to heat up (accelerates life cycle)', 20, 60);
  ctx.fillText('· 产生声音触发声控共振 (影响物理形态与飞鸟)', 20, 80);
  ctx.fillText('  Make sound to trigger acoustic resonance', 20, 95);
  ctx.fillStyle = topRightOverlaps ? '#fff' : '#000'; ctx.font = '12px "PingFang SC", sans-serif';
  ctx.fillText(`麦克风音量 / MIC VOLUME: ${s.smoothedVolume.toFixed(2)}`, W - 240, 30);
  ctx.strokeStyle = topRightOverlaps ? '#fff' : '#646464'; ctx.lineWidth = 1;
  ctx.strokeRect(W - 240, 40, 100, 10);
  ctx.fillStyle = `rgba(${topRightOverlaps ? 255 : 0},${topRightOverlaps ? 255 : 0},${topRightOverlaps ? 255 : 0},0.7)`;
  ctx.fillRect(W - 240, 40, map(s.smoothedVolume, 0, 0.5, 0, 100), 10);
  ctx.fillStyle = bottomOverlaps ? '#fff' : '#000'; ctx.font = '11px "PingFang SC", sans-serif';
  ctx.fillText('温度加速 (不可逆转) / TEMP ACCELERATION (IRREVERSIBLE)', 200, H - 55);
  ctx.strokeStyle = bottomOverlaps ? '#505050' : '#c8c8c8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(200, H - 40); ctx.lineTo(700, H - 40); ctx.stroke();
  ctx.fillStyle = '#ff0000'; ctx.strokeStyle = '#ff0000';
  const sliderX = map(s.temperature, 1, 15, 200, 700);
  ctx.fillRect(sliderX - 5, H - 45, 10, 10);
  // Temperature display
  ctx.fillStyle = '#000'; ctx.font = '10px "PingFang SC", sans-serif';
  ctx.fillText(`${s.temperature.toFixed(1)}x`, sliderX + 12, H - 40);
}

// ==========================================================
//                   Main Loop
// ==========================================================
function drawScene(ctx: CanvasRenderingContext2D, s: BirdFruitState, frameCount: number) {
  const { W, H } = s;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const vol = s.audioVolume;
  s.smoothedVolume = s.smoothedVolume * 0.8 + vol * 0.2;
  s.volFactor = constrain(map(s.smoothedVolume, 0, 0.5, 0, 2), 0, 2);
  let shakeAmp = s.volFactor * 4.0; if (s.simPhase === 2) shakeAmp += 1.5;
  s.globalShakeX = Math.random() * shakeAmp * 2 - shakeAmp;
  s.globalShakeY = Math.random() * shakeAmp * 2 - shakeAmp;
  drawTighteningBorder(ctx, W, H, s.temperature, s.volFactor, frameCount);
  if (s.simPhase === 0) {
    if (s.totalTreesCreated < s.maxTrees) {
      const spawnRate = Math.floor(map(s.temperature, 1, 15, 140, 40));
      if (frameCount % spawnRate === 0) { s.forest.push(new Plant(W, H)); s.totalTreesCreated++; }
    } else {
      const lastTree = s.forest[s.forest.length - 1];
      if (lastTree && lastTree.lifeTimer > 0.6) { s.simPhase = 1; s.birdsToSpawn = s.numBirds; }
    }
  } else if (s.simPhase === 1) {
    if (s.birdsToSpawn > 0 && frameCount % 20 === 0) {
      const pool = [...PALETTE, BLACK_BIRD];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      s.birds.push(new Bird(chosen, W, H)); s.birdsToSpawn--;
    }
    let allDone = true;
    if (s.birds.length === s.numBirds) { for (const b of s.birds) if (!b.isFinished()) allDone = false; }
    else allDone = false;
    if (allDone) {
      s.simPhase = 2;
      for (const p of s.forest) { for (const bs of p.segments) { for (let i = 0; i < 4; i++) s.particles.push(new Particle(bs.drawX + Math.random() * 20 - 10, bs.drawY + Math.random() * 20 - 10, { r: 180, g: 180, b: 180 })); for (const lb of bs.leaves) s.particles.push(new Particle(bs.drawX, bs.drawY, { r: Math.floor(lb.gray), g: Math.floor(lb.gray), b: Math.floor(lb.gray) })); } }
      s.forest = []; s.birds = [];
    }
  }
  ctx.save(); ctx.translate(s.globalShakeX, s.globalShakeY);
  for (let i = s.fallingApples.length - 1; i >= 0; i--) { s.fallingApples[i].updateAndDisplay(ctx, H); }
  if (s.simPhase < 2) { for (const p of s.forest) p.updateAndDisplay(ctx, s.temperature, s.volFactor, frameCount, H, s.globalShakeX, s.globalShakeY, s.fallingApples); }
  if (s.simPhase === 1) {
    for (let i = s.ripples.length - 1; i >= 0; i--) { s.ripples[i].updateAndDisplay(ctx); if (s.ripples[i].alpha <= 0) s.ripples.splice(i, 1); }
    for (const b of s.birds) b.updateAndDisplay(ctx, W, H, frameCount, s.forest);
  }
  if (s.simPhase === 2) {
    for (let i = s.particles.length - 1; i >= 0; i--) { s.particles[i].updateAndDisplay(ctx); if (s.particles[i].alpha <= 0) s.particles.splice(i, 1); }
  }
  ctx.restore();
  drawUI(ctx, W, H, s, frameCount);
}

// ==========================================================
//                   React Component
// ==========================================================
interface Props { onBack: () => void; }

export default function BirdFruitCanvas({ onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<BirdFruitState | null>(null);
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
          In the Anthropocene climate crisis, the collapse of ecosystems often stems from hidden "temporal mismatches." Species that have co-evolved for millions of years are having their life rhythms ruthlessly torn apart by global warming. / 在人类世的气候危机中，生态系统的崩塌往往源于隐秘的"时间性错配"。
        </div>
      </div>
    </div>
  );
}
