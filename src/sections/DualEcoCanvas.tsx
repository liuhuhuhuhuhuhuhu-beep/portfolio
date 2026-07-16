import { useEffect, useRef } from 'react';

/* ==========================================================
   DUAL ECOLOGY POSTER: Natural vs Controlled
   Complete Processing → Canvas 2D Migration
   ========================================================== */

// --- Perlin Noise ---
function noise(x: number, y: number = 0, z: number = 0): number {
  const PERLIN_YWRAPB = 4, PERLIN_YWRAP = 1 << PERLIN_YWRAPB;
  const PERLIN_ZWRAPB = 8, PERLIN_ZWRAP = 1 << PERLIN_ZWRAPB;
  const PERLIN_SIZE = 4095;
  const scaledCosine = (i: number) => 0.5 * (1.0 - Math.cos(i * Math.PI));
  const perlin = noise as unknown as { _p?: number[] };
  if (!perlin._p) { perlin._p = new Array(PERLIN_SIZE + 1); for (let i = 0; i < PERLIN_SIZE + 1; i++) perlin._p[i] = Math.random(); }
  const p = perlin._p;
  let xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  let r = 0, ampl = 0.5;
  for (let o = 0; o < 4; o++) {
    let of = xi + (yi << PERLIN_YWRAPB) + (zi << PERLIN_ZWRAPB);
    let rxf = scaledCosine(xf), ryf = scaledCosine(yf);
    let n1 = p[of & PERLIN_SIZE], n2 = p[(of + 1) & PERLIN_SIZE];
    n1 += rxf * (n2 - n1);
    n2 = p[(of + PERLIN_YWRAP) & PERLIN_SIZE];
    let n22 = p[(of + PERLIN_YWRAP + 1) & PERLIN_SIZE];
    n2 += rxf * (n22 - n2);
    n1 += ryf * (n2 - n1);
    of += PERLIN_ZWRAP;
    n2 = p[of & PERLIN_SIZE];
    n22 = p[(of + 1) & PERLIN_SIZE];
    n2 += rxf * (n22 - n2);
    let n3 = p[(of + PERLIN_YWRAP) & PERLIN_SIZE];
    let n32 = p[(of + PERLIN_YWRAP + 1) & PERLIN_SIZE];
    n3 += rxf * (n32 - n3);
    n2 += ryf * (n3 - n2);
    n1 += scaledCosine(zf) * (n2 - n1);
    r += n1 * ampl; ampl *= 0.5;
    xi <<= 1; xf *= 2; yi <<= 1; yf *= 2; zi <<= 1; zf *= 2;
    if (xf >= 1.0) { xi++; xf--; } if (yf >= 1.0) { yi++; yf--; } if (zf >= 1.0) { zi++; zf--; }
  }
  return r;
}

// --- Palette (Processing color ints → RGB) ---
const PALETTE = [
  { r: 111, g: 168, b: 255 },  // #6FA8FF
  { r: 168, g: 230, b: 161 },  // #A8E6A1
  { r: 244, g: 193, b: 225 },  // #F4C1E1
  { r: 253, g: 241, b: 155 },  // #FDF19B
  { r: 0,   g: 168, b: 45 },   // #00A82D
  { r: 217, g: 0,   b: 0 },    // #D90000
];

// --- Math helpers ---
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const constrain = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const map = (v: number, a: number, b: number, c: number, d: number) => c + ((v - a) / (b - a)) * (d - c);
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
const nf = (n: number, _l: number, d: number) => n.toFixed(d);

// --- Global data arrays ---
const weatherNames = ["SUNNY (晴天)", "CLOUDY (阴天)", "RAINY (雨天)"];
const solarTerms = [
  "SPRING EQUINOX (春分)", "PURE BRIGHTNESS (清明)", "GRAIN RAIN (谷雨)",
  "BEGINNING OF SUMMER (立夏)", "LESSER FULLNESS (小满)", "GRAIN IN EAR (芒种)",
  "SUMMER SOLSTICE (夏至)", "MINOR HEAT (小暑)", "MAJOR HEAT (大暑)"
];

// ==========================================================
//                   Obstacle Class
// ==========================================================
class Obstacle {
  x: number; y: number; w: number; h: number; type: number;
  constructor(x: number, y: number, w: number, h: number, type: number) {
    this.x = x; this.y = y; this.w = w; this.h = h; this.type = type;
  }
  display(ctx: CanvasRenderingContext2D) {
    if (this.type === 0) {
      ctx.fillStyle = 'rgba(200,200,200,0.4)'; ctx.fillRect(this.x - this.w / 2, this.y - this.h / 2, this.w, this.h);
    } else {
      ctx.strokeStyle = 'rgba(180,180,180,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(this.x - this.w / 2, this.y); ctx.lineTo(this.x + this.w / 2, this.y); ctx.stroke();
    }
  }
  hit(qx: number, qy: number) {
    return qx > this.x - this.w / 2 && qx < this.x + this.w / 2 && qy > this.y - this.h / 2 && qy < this.y + this.h / 2;
  }
}

// ==========================================================
//                   N_BackgroundPatch
// ==========================================================
class N_BackgroundPatch {
  x: number; y: number; w: number; h: number; c: { r: number; g: number; b: number }; startTime: number;
  constructor(_rootX: number, scaleFac: number) {
    this.x = (Math.random() * 240 - 120) * scaleFac;
    this.y = (Math.random() * 700 - 350) * scaleFac;
    this.w = (120 + Math.random() * 180) * scaleFac;
    this.h = (150 + Math.random() * 250) * scaleFac;
    this.c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    this.startTime = Math.random() * 0.5;
  }
  display(ctx: CanvasRenderingContext2D, prog: number, alpha: number) {
    if (prog > this.startTime) {
      ctx.fillStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${Math.min(alpha, 25) / 255})`;
      ctx.fillRect(this.x - this.w / 2, this.y - this.h / 2, this.w, this.h);
    }
  }
}

// ==========================================================
//                   N_LeafBlock
// ==========================================================
class N_LeafBlock {
  p: number; baseW: number; baseH: number; offsetX: number; offsetY: number; weight: number;
  curlProgress = 0; curlSpeed: number; c: { r: number; g: number; b: number };
  dx: number[] = new Array(4); dy: number[] = new Array(4);
  isDetached = false;
  constructor(_p: number, gen: number, plantType: number, scaleFac: number) {
    this.p = _p; this.curlSpeed = 0.005 + Math.random() * 0.01;
    this.weight = ((Math.random() > 0.75) ? (2.0 + Math.random() * 2.0) : (0.5 + Math.random() * 0.7)) * scaleFac;
    this.c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    if (plantType === 0) {
      this.baseW = 15 + Math.random() * 40; this.baseH = 8 + Math.random() * 8;
      this.offsetX = Math.random() * 16 - 8; this.offsetY = Math.random() * 30 - 15;
    } else if (plantType === 1) {
      if (gen <= 1) { this.baseW = this.baseH = 12 + Math.random() * 8; this.offsetX = Math.random() * 24 - 12; this.offsetY = Math.random() * 24 - 12; }
      else { this.baseW = 6 + Math.random() * 4; this.baseH = 30 + Math.random() * 20; this.offsetX = Math.random() * 6 - 3; this.offsetY = Math.random() * 16 - 8; }
    } else {
      if (gen <= 2) { this.baseW = this.baseH = 12 + Math.random() * 12; this.offsetX = Math.random() * 70 - 35; this.offsetY = Math.random() * 70 - 35; }
      else { this.baseW = 15 + Math.random() * 20; this.baseH = 15 + Math.random() * 20; this.offsetX = Math.random() * 16 - 8; this.offsetY = Math.random() * 16 - 8; }
    }
    this.baseW *= scaleFac; this.baseH *= scaleFac; this.offsetX *= scaleFac; this.offsetY *= scaleFac;
    for (let i = 0; i < 4; i++) { this.dx[i] = Math.random() * this.baseW * 0.3 - this.baseW * 0.15; this.dy[i] = Math.random() * this.baseH * 0.3 - this.baseH * 0.15; }
  }
  display(ctx: CanvasRenderingContext2D, d: number, alphaMult: number, branchVis: number, isFading: boolean, _W: number, H: number, globalWeather: number, fallingLeaves: FallingLeaf[]) {
    if (this.isDetached) return;
    const tx = this.p * d + this.offsetX;
    const ty = this.offsetY + noise(this.p, H * 0.0015) * 12;
    const fp = fallingLeaves;
    if (isFading || (globalWeather === 2 && Math.random() < 0.0015 && branchVis > 0.8)) {
      this.curlProgress += this.curlSpeed * (globalWeather === 2 ? 3.0 : 1.0);
    }
    ctx.save(); ctx.translate(tx, ty);
    if (this.curlProgress >= 1.0) {
      this.isDetached = true;
      fp.push(new FallingLeaf(ctx.canvas.width / 2 + tx, H * 0.5 + ty, this.baseW, this.baseH, this.dx, this.dy, this.c, this.weight));
      ctx.restore(); return;
    }
    const curS = map(branchVis, 0, 1, 0.2, 1.0);
    const sX = curS * map(this.curlProgress, 0, 1, 1.0, 0.15);
    const sY = curS * map(this.curlProgress, 0, 1, 1.0, 0.6);
    ctx.scale(sX, sY);
    ctx.strokeStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${Math.min(alphaMult, 0.94)})`; ctx.lineWidth = this.weight;
    ctx.beginPath();
    ctx.moveTo(-this.baseW / 2 + this.dx[0], -this.baseH / 2 + this.dy[0]);
    ctx.lineTo(this.baseW / 2 + this.dx[1], -this.baseH / 2 + this.dy[1]);
    ctx.lineTo(this.baseW / 2 + this.dx[2], this.baseH / 2 + this.dy[2]);
    ctx.lineTo(-this.baseW / 2 + this.dx[3], this.baseH / 2 + this.dy[3]);
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
}

// ==========================================================
//                   FallingLeaf
// ==========================================================
class FallingLeaf {
  x: number; y: number; rot: number; rotSpeed: number; swayOffset: number; fallSpeed: number;
  baseW: number; baseH: number; weight: number; dx: number[]; dy: number[]; c: { r: number; g: number; b: number };
  constructor(_x: number, _y: number, _w: number, _h: number, _dx: number[], _dy: number[], _c: { r: number; g: number; b: number }, _wei: number) {
    this.x = _x; this.y = _y; this.baseW = _w; this.baseH = _h; this.dx = [..._dx]; this.dy = [..._dy]; this.c = _c; this.weight = _wei;
    this.swayOffset = Math.random() * Math.PI * 2; this.fallSpeed = 1.5 + Math.random() * 2.0; this.rot = Math.random() * Math.PI * 2; this.rotSpeed = (Math.random() * 0.1 - 0.05);
  }
  update() { this.y += this.fallSpeed; this.x += Math.sin(performance.now() * 0.002 + this.swayOffset) * 2.0; this.rot += this.rotSpeed; }
  display(ctx: CanvasRenderingContext2D) {
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rot); ctx.scale(0.15, 0.6);
    ctx.strokeStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${150 / 255})`; ctx.lineWidth = this.weight;
    ctx.beginPath();
    ctx.moveTo(-this.baseW / 2 + this.dx[0], -this.baseH / 2 + this.dy[0]);
    ctx.lineTo(this.baseW / 2 + this.dx[1], -this.baseH / 2 + this.dy[1]);
    ctx.lineTo(this.baseW / 2 + this.dx[2], this.baseH / 2 + this.dy[2]);
    ctx.lineTo(-this.baseW / 2 + this.dx[3], this.baseH / 2 + this.dy[3]);
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
}

// ==========================================================
//                   N_BranchSegment
// ==========================================================
class N_BranchSegment {
  x1: number; y1: number; x2: number; y2: number; angle: number; len: number;
  visibility = 0; startTime: number; curveOffset: number; branchWidth: number; scaleFac: number;
  gen: number; plantType: number; numLines: number; blocks: N_LeafBlock[];
  constructor(x1: number, y1: number, x2: number, y2: number, gen: number, st: number, angle: number, len: number, pType: number, sFac: number) {
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2; this.gen = gen; this.startTime = st; this.angle = angle; this.len = len; this.plantType = pType; this.scaleFac = sFac;
    this.curveOffset = Math.random() * len * 0.4 - len * 0.2;
    this.branchWidth = map(gen, 0, 7, 5, 0.5) * sFac;
    this.numLines = Math.floor(map(gen, 0, 7, 4, 1));
    this.blocks = [];
    const leafCount = (pType === 0) ? Math.floor(map(gen, 0, 8, 2, 8)) : (pType === 1 ? ((gen <= 1) ? 5 : 1) : Math.floor(map(gen, 0, 4, 1, 6)));
    for (let i = 0; i < leafCount; i++) this.blocks.push(new N_LeafBlock(0.1 + Math.random() * 0.8, gen, pType, sFac));
  }
  update(prog: number) { if (prog > this.startTime) this.visibility += (1.0 - this.visibility) * 0.006; }
  display(ctx: CanvasRenderingContext2D, sx: number, alphaMult: number, isFading: boolean, W: number, H: number, globalWeather: number, fallingLeaves: FallingLeaf[]) {
    if (this.visibility < 0.02) return;
    ctx.save(); ctx.translate(this.x1, this.y1); ctx.rotate(this.angle + sx * 0.01);
    ctx.strokeStyle = `rgba(160,180,${Math.floor(180 * alphaMult)},0.7)`;
    ctx.lineWidth = 0.8 * this.scaleFac;
    const curLen = this.len * this.visibility;
    for (let i = 0; i < this.numLines; i++) {
      const dy = (this.numLines <= 1) ? 0 : map(i, 0, this.numLines - 1, -this.branchWidth / 2, this.branchWidth / 2);
      ctx.beginPath(); ctx.moveTo(0, dy);
      ctx.quadraticCurveTo(curLen * 0.5, this.curveOffset * this.visibility + dy, curLen, dy);
      ctx.stroke();
    }
    for (const lb of this.blocks) lb.display(ctx, curLen, alphaMult, this.visibility, isFading, W, H, globalWeather, fallingLeaves);
    ctx.restore();
  }
}

// ==========================================================
//                   N_RootSegment
// ==========================================================
class N_RootSegment {
  x1: number; y1: number; x2: number; y2: number; angle: number; len: number;
  visibility = 0; startTime: number; curveOffset: number; rootWidth: number; scaleFac: number;
  gen: number; numLines: number;
  constructor(x1: number, y1: number, x2: number, y2: number, gen: number, st: number, angle: number, len: number, sFac: number) {
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2; this.gen = gen; this.startTime = st; this.angle = angle; this.len = len; this.scaleFac = sFac;
    this.curveOffset = Math.random() * len * 0.4 - len * 0.4;
    this.rootWidth = map(gen, 0, 6, 3, 0.5) * sFac;
    this.numLines = Math.floor(map(gen, 0, 6, 3, 1));
  }
  update(prog: number) { if (prog > this.startTime) this.visibility += (1.0 - this.visibility) * 0.006; }
  display(ctx: CanvasRenderingContext2D, sx: number, alphaMult: number) {
    if (this.visibility < 0.02) return;
    ctx.save(); ctx.translate(this.x1, this.y1); ctx.rotate(this.angle + sx * 0.002);
    ctx.strokeStyle = `rgba(130,115,90,${Math.floor(150 * alphaMult)})`; ctx.lineWidth = 0.6 * this.scaleFac;
    const curLen = this.len * this.visibility;
    for (let i = 0; i < this.numLines; i++) {
      const dy = (this.numLines <= 1) ? 0 : map(i, 0, this.numLines - 1, -this.rootWidth / 2, this.rootWidth / 2);
      ctx.beginPath(); ctx.moveTo(0, dy);
      ctx.quadraticCurveTo(curLen * 0.5, this.curveOffset * this.visibility + dy, curLen, dy);
      ctx.stroke();
    }
    ctx.restore();
  }
}


// ==========================================================
//                   N_Plant (Natural Plant)
// ==========================================================
class N_Plant {
  rootX: number; growthProgress = 0; steerX = 0; alphaMult = 1.0;
  isFading = false; isMainTree: boolean; plantType: number; scaleFac: number;
  segments: N_BranchSegment[] = []; roots: N_RootSegment[] = []; patches: N_BackgroundPatch[] = [];
  constructor(relX: number, pType: number, isMain: boolean, sFac: number, W: number, _H: number) {
    this.rootX = (W / 2.0) * relX; this.isMainTree = isMain; this.plantType = pType; this.scaleFac = sFac;
    const patchCount = isMain ? 2 : (Math.random() > 0.4 ? 1 : 0);
    for (let i = 0; i < patchCount; i++) this.patches.push(new N_BackgroundPatch(this.rootX, sFac));
    const branchGen = isMain ? 7 : Math.floor(4 + Math.random() * 2);
    const branchLen = (isMain ? (150 + Math.random() * 30) : (80 + Math.random() * 50)) * sFac;
    const rootGen = isMain ? 6 : Math.floor(4 + Math.random());
    const rootLen = (isMain ? (110 + Math.random() * 40) : (60 + Math.random() * 40)) * sFac;
    if (pType === 0) this.createBranch(0, 0, -Math.PI / 2, branchLen, branchGen, 0);
    else if (pType === 1) { for (let i = 0; i < (isMain ? 6 : (2 + Math.random() * 2)); i++) this.createBranch((Math.random() * 20 - 10) * sFac, 0, -Math.PI / 2 + (Math.random() * 0.4 - 0.2), branchLen * 0.7, branchGen, Math.random() * 0.5); }
    else if (pType === 2) this.createBranch(0, 0, -Math.PI / 2 + (Math.random() * 0.6 - 0.3), branchLen * 0.8, branchGen, 0);
    this.createRoot(0, 0, Math.PI / 2 + (Math.random() * 0.4 - 0.2), rootLen, rootGen, 0);
  }
  createBranch(x: number, y: number, angle: number, len: number, gen: number, st: number) {
    const x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
    this.segments.push(new N_BranchSegment(x, y, x2, y2, gen, st, angle, len, this.plantType, this.scaleFac));
    if (gen > 0) {
      const num = (this.plantType === 0) ? Math.floor(1 + Math.random() * 3) : (this.plantType === 1 ? 1 : Math.floor(2 + Math.random() * 3));
      for (let i = 0; i < num; i++) {
        let nextAngle = angle, nextLen = len;
        if (this.plantType === 0) { nextAngle += Math.random() * 1.4 - 0.7; if (Math.random() > 0.7) nextAngle = Math.round(nextAngle / (Math.PI / 2)) * (Math.PI / 2); nextLen *= (0.6 + Math.random() * 0.25); }
        else if (this.plantType === 1) { nextAngle += Math.random() * 0.3 - 0.15; nextLen *= (0.8 + Math.random() * 0.2); }
        else { nextAngle += Math.random() * 2.4 - 1.2; nextLen *= (0.5 + Math.random() * 0.3); }
        this.createBranch(x2, y2, nextAngle, nextLen, gen - 1, st + 0.4);
      }
    }
  }
  createRoot(x: number, y: number, angle: number, len: number, gen: number, st: number) {
    const x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
    this.roots.push(new N_RootSegment(x, y, x2, y2, gen, st, angle, len, this.scaleFac));
    if (gen > 0) {
      const num = Math.floor(2 + Math.random() * 2);
      for (let i = 0; i < num; i++) {
        const nextAngle = angle + (Math.random() * 1.6 - 0.8);
        const nextLen = len * (0.6 + Math.random() * 0.25);
        this.createRoot(x2, y2, nextAngle, nextLen, gen - 1, st + 0.3);
      }
    }
  }
  update(globalBaseGrowthSpeed: number, globalWeatherSpeed: number, frameCount: number) {
    const slowStart = constrain(map(this.growthProgress, 0, 0.5, 0.3, 1.0), 0.3, 1.0);
    const erraticNature = noise(frameCount * 0.05, this.rootX) * 2.5;
    this.growthProgress += globalBaseGrowthSpeed * slowStart * globalWeatherSpeed * erraticNature;
    const windIntensity = noise(frameCount * 0.002, this.rootX + 1000) * 25.0;
    this.steerX = Math.sin(frameCount * 0.015 + this.rootX) * windIntensity;
    if (this.isFading) this.alphaMult -= 0.0002;
    for (const bs of this.segments) bs.update(this.growthProgress);
    for (const rs of this.roots) rs.update(this.growthProgress);
  }
  display(ctx: CanvasRenderingContext2D, H: number, globalWeather: number, fallingLeaves: FallingLeaf[]) {
    if (this.alphaMult <= 0) return;
    ctx.save(); ctx.translate(this.rootX, H * 0.5);
    for (const bp of this.patches) bp.display(ctx, this.growthProgress, this.alphaMult * 255);
    for (const rs of this.roots) rs.display(ctx, this.steerX, this.alphaMult);
    for (const bs of this.segments) bs.display(ctx, this.steerX, this.alphaMult, this.isFading, ctx.canvas.width, H, globalWeather, fallingLeaves);
    ctx.restore();
  }
}

// ==========================================================
//                   U_BackgroundPatch
// ==========================================================
class U_BackgroundPatch {
  x: number; y: number; w: number; h: number; c: { r: number; g: number; b: number }; startTime: number;
  constructor(_rootX: number, scaleFac: number) {
    this.x = (Math.random() * 240 - 120) * scaleFac;
    this.y = (Math.random() * 700 - 350) * scaleFac;
    this.w = (120 + Math.random() * 180) * scaleFac;
    this.h = (150 + Math.random() * 250) * scaleFac;
    this.c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    this.startTime = Math.random() * 0.5;
  }
  display(ctx: CanvasRenderingContext2D, prog: number, alpha: number) {
    if (prog > this.startTime) {
      ctx.fillStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${Math.min(alpha, 25) / 255})`;
      ctx.fillRect(this.x - this.w / 2, this.y - this.h / 2, this.w, this.h);
    }
  }
}

// ==========================================================
//                   U_LeafBlock
// ==========================================================
class U_LeafBlock {
  p: number; baseW: number; baseH: number; py: number; offsetX: number; offsetY: number;
  c: { r: number; g: number; b: number }; shapeType: number;
  constructor(_p: number, gen: number, _py: number, plantType: number, scaleFac: number) {
    this.p = _p; this.py = _py;
    this.c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    if (plantType === 0) { this.baseW = 10 + Math.random() * 40; this.baseH = 4 + Math.random() * 6; this.shapeType = 0; this.offsetX = Math.random() * 16 - 8; this.offsetY = Math.random() * 30 - 15; }
    else if (plantType === 1) {
      if (gen <= 1) { this.baseW = this.baseH = 8 + Math.random() * 6; this.shapeType = 1; this.offsetX = Math.random() * 24 - 12; this.offsetY = Math.random() * 24 - 12; }
      else { this.baseW = 4 + Math.random() * 3; this.baseH = 20 + Math.random() * 20; this.shapeType = 0; this.offsetX = Math.random() * 6 - 3; this.offsetY = Math.random() * 16 - 8; }
    } else {
      if (gen <= 2) { this.baseW = this.baseH = 8 + Math.random() * 8; this.shapeType = 1; this.offsetX = Math.random() * 70 - 35; this.offsetY = Math.random() * 70 - 35; }
      else { this.baseW = 10 + Math.random() * 15; this.baseH = 10 + Math.random() * 15; this.shapeType = 0; this.offsetX = Math.random() * 16 - 8; this.offsetY = Math.random() * 16 - 8; }
    }
    this.baseW *= scaleFac; this.baseH *= scaleFac; this.offsetX *= scaleFac; this.offsetY *= scaleFac;
  }
  display(ctx: CanvasRenderingContext2D, d: number, _av: number, pf: number, parentY: number, alpha: number, H: number, bladeY: number) {
    const tx = this.p * d + this.offsetX;
    const ty = this.offsetY + (1 - pf) * (noise(this.p, H * 0.012) * 100);
    if (pf > 0.1 && (H * 0.5 + parentY) < bladeY) { ctx.strokeStyle = `rgba(255,0,0,${200 * pf / 255})`; } else ctx.strokeStyle = 'transparent';
    ctx.fillStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},${Math.min(alpha, 255) / 255})`;
    ctx.fillRect(tx - this.baseW / 2, ty - this.baseH / 2, this.baseW, this.baseH);
  }
}

// ==========================================================
//                   U_BranchSegment
// ==========================================================
class U_BranchSegment {
  x1: number; y1: number; x2: number; y2: number; angle: number; len: number;
  visibility = 0; startTime: number; scaleFac: number; gen: number; plantType: number;
  blocks: U_LeafBlock[] = []; isCut = false;
  constructor(x1: number, y1: number, x2: number, y2: number, gen: number, st: number, angle: number, len: number, pType: number, sFac: number, _H: number) {
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2; this.gen = gen; this.startTime = st; this.angle = angle; this.len = len; this.plantType = pType; this.scaleFac = sFac;
    const leafCount = (pType === 0) ? Math.floor(map(gen, 0, 8, 2, 8)) : (pType === 1 ? ((gen <= 1) ? 5 : 1) : Math.floor(map(gen, 0, 4, 1, 6)));
    for (let i = 0; i < leafCount; i++) this.blocks.push(new U_LeafBlock(0.1 + Math.random() * 0.9, gen, y1, pType, sFac));
  }
  update(prog: number, _av: number, pf: number, sx: number, sy: number, rX: number, isDead: boolean, H: number, bladeY: number, activeFragments: MovingFragment[]) {
    if (prog > this.startTime && !isDead) this.visibility = lerp(this.visibility, 1.0, 0.008);
    const curA = lerp(this.angle, Math.round(this.angle / (Math.PI / 2)) * (Math.PI / 2), pf) + (sx * 0.4 + sy * 0.2);
    if (pf > 0.4 && (H * 0.5 + this.y1 + Math.sin(curA) * this.len * 0.5) < bladeY && !this.isCut && !isDead) {
      this.isCut = true;
      for (const lb of this.blocks) activeFragments.push(new MovingFragment(rX + this.x1 + Math.cos(curA) * this.len * lb.p, H * 0.5 + this.y1 + Math.sin(curA) * this.len * lb.p, 15 + Math.random() * 20, 6 + Math.random() * 9, lb.c).setDrop());
    }
  }
  display(ctx: CanvasRenderingContext2D, pf: number, sx: number, sy: number, _av: number, plantAlpha: number) {
    if (this.visibility < 0.05 || this.isCut) return;
    ctx.save(); ctx.translate(this.x1, this.y1);
    ctx.rotate(lerp(this.angle, Math.round(this.angle / (Math.PI / 2)) * (Math.PI / 2), pf) + (sx * 0.4 + sy * 0.2));
    ctx.strokeStyle = `rgba(180,180,180,${Math.min(plantAlpha, 150 * (1 - pf)) / 255})`;
    ctx.lineWidth = map(this.gen, 0, 7, 5, 0.8) * this.scaleFac;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(this.len * this.visibility, 0); ctx.stroke();
    for (const lb of this.blocks) lb.display(ctx, this.len * this.visibility, _av, pf, this.y1, plantAlpha, ctx.canvas.height, 200);
    ctx.restore();
  }
}

// ==========================================================
//                   U_RootSegment
// ==========================================================
class U_RootSegment {
  x1: number; y1: number; x2: number; y2: number; angle: number; len: number;
  visibility = 0; startTime: number; curveOffset: number; rootWidth: number; scaleFac: number;
  gen: number; numLines: number;
  constructor(x1: number, y1: number, x2: number, y2: number, gen: number, st: number, angle: number, len: number, sFac: number) {
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2; this.gen = gen; this.startTime = st; this.angle = angle; this.len = len; this.scaleFac = sFac;
    this.curveOffset = Math.random() * len * 0.4 - len * 0.4;
    this.rootWidth = map(gen, 0, 6, 3, 0.5) * sFac;
    this.numLines = Math.floor(map(gen, 0, 6, 3, 1));
  }
  update(prog: number) { if (prog > this.startTime) this.visibility = lerp(this.visibility, 1.0, 0.01); }
  display(ctx: CanvasRenderingContext2D, sx: number, sy: number, plantAlpha: number) {
    if (this.visibility < 0.02) return;
    ctx.save(); ctx.translate(this.x1, this.y1);
    ctx.translate(Math.round(sx * 0.1) * 3, Math.round(sy * 0.1) * 3);
    ctx.rotate(this.angle);
    ctx.strokeStyle = `rgba(80,120,180,${Math.min(plantAlpha, 200) / 255})`; ctx.lineWidth = 0.6 * this.scaleFac;
    const curLen = this.len * this.visibility;
    for (let i = 0; i < this.numLines; i++) {
      const dy = (this.numLines <= 1) ? 0 : map(i, 0, this.numLines - 1, -this.rootWidth / 2, this.rootWidth / 2);
      ctx.beginPath(); ctx.moveTo(0, dy);
      ctx.quadraticCurveTo(curLen * 0.5, this.curveOffset * this.visibility + dy, curLen, dy);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ==========================================================
//                   MovingFragment
// ==========================================================
class MovingFragment {
  x: number; y: number; w: number; h: number; tx: number; ty: number; vy = 0;
  c: { r: number; g: number; b: number }; inGrid = false; isLanded = false; isDropping = false; toWord = false;
  constructor(_x: number, _y: number, _w: number, _h: number, _c: { r: number; g: number; b: number }) {
    this.x = _x; this.y = _y; this.w = _w; this.h = _h; this.c = _c; this.tx = _x; this.ty = _y;
  }
  setWordTarget(tx: number, ty: number) { this.tx = tx; this.ty = ty; this.toWord = true; }
  setGridTarget(tx: number, ty: number) { this.tx = tx; this.ty = ty; this.toWord = false; }
  setDrop() { this.isDropping = true; this.vy = 2 + Math.random() * 3; return this; }
  update(W: number, groundLevel: Float32Array) {
    if (this.isDropping) {
      this.y += this.vy; this.vy += 0.2;
      const gi = Math.floor(constrain(this.x, W / 2, W - 1));
      if (this.y > groundLevel[gi] - this.h / 2) { this.y = groundLevel[gi] - this.h / 2; this.isLanded = true; }
    } else if (this.toWord) {
      this.x = lerp(this.x, this.tx, 0.1); this.y = lerp(this.y, this.ty, 0.1);
      if (dist(this.x, this.y, this.tx, this.ty) < 1.5) { this.x = this.tx; this.y = this.ty; this.isLanded = true; }
    } else {
      if (!this.inGrid) { this.x = lerp(this.x, this.tx, 0.12); this.y = lerp(this.y, this.ty, 0.12); if (dist(this.x, this.y, this.tx, this.ty) < 2) this.inGrid = true; }
      else { this.y += this.vy; this.vy += 0.2; const gi = Math.floor(constrain(this.x, W / 2, W - 1)); if (this.y > groundLevel[gi] - this.h / 2) { this.y = groundLevel[gi] - this.h / 2; this.isLanded = true; } }
    }
  }
  display(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = `rgba(${this.c.r},${this.c.g},${this.c.b},1)`; ctx.fillRect(this.x - this.w / 2, this.y - this.h / 2, this.w, this.h);
  }
}

// ==========================================================
//                   Debris
// ==========================================================
class Debris {
  x: number; y: number; w: number; h: number; g: number;
  constructor(_x: number, _y: number, _w: number, _h: number, _origC: { r: number; g: number; b: number }) {
    this.x = _x; this.y = _y; this.w = _w; this.h = _h;
    this.g = _origC.r * 0.299 + _origC.g * 0.587 + _origC.b * 0.114;
  }
  display(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = `rgba(${Math.floor(this.g)},${Math.floor(this.g)},${Math.floor(this.g)},1)`;
    ctx.strokeStyle = 'rgb(220,220,220)'; ctx.lineWidth = 0.5;
    ctx.fillRect(this.x - this.w / 2, this.y - this.h / 2, this.w, this.h);
    ctx.strokeRect(this.x - this.w / 2, this.y - this.h / 2, this.w, this.h);
  }
}


// ==========================================================
//                   U_Plant (Urban Plant)
// ==========================================================
class U_Plant {
  rootX: number; growthProgress = 0; accelViolence = 0; pruningFactor = 0;
  steerX = 0; steerY = 0; visibilityAlpha = 255;
  isDead = false; isMainTree: boolean; plantType: number; scaleFac: number;
  segments: U_BranchSegment[] = []; roots: U_RootSegment[] = []; patches: U_BackgroundPatch[] = [];
  constructor(relX: number, pType: number, isMain: boolean, sFac: number, W: number, H: number) {
    this.rootX = (W / 2.0) + (W / 2.0) * relX; this.isMainTree = isMain; this.plantType = pType; this.scaleFac = sFac;
    const patchCount = isMain ? 2 : (Math.random() > 0.4 ? 1 : 0);
    for (let i = 0; i < patchCount; i++) this.patches.push(new U_BackgroundPatch(this.rootX, sFac));
    const branchGen = isMain ? 7 : Math.floor(4 + Math.random() * 2);
    const branchLen = (isMain ? (150 + Math.random() * 30) : (80 + Math.random() * 50)) * sFac;
    const rootGen = isMain ? 4 : Math.floor(2 + Math.random() * 2);
    const rootLen = (isMain ? (60 + Math.random() * 30) : (30 + Math.random() * 20)) * sFac;
    if (pType === 0) this.createBranch(0, 0, -Math.PI / 2, branchLen, branchGen, 0, H);
    else if (pType === 1) { for (let i = 0; i < (isMain ? 6 : (2 + Math.random() * 2)); i++) this.createBranch((Math.random() * 20 - 10) * sFac, 0, -Math.PI / 2 + (Math.random() * 0.4 - 0.2), branchLen * 0.7, branchGen, Math.random() * 0.5, H); }
    else if (pType === 2) this.createBranch(0, 0, -Math.PI / 2 + (Math.random() * 0.6 - 0.3), branchLen * 0.8, branchGen, 0, H);
    this.createRoot(0, 0, Math.PI / 2 + (Math.random() * 0.4 - 0.2), rootLen, rootGen, 0, W, H);
  }
  createBranch(x: number, y: number, angle: number, len: number, gen: number, st: number, H: number) {
    const x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
    this.segments.push(new U_BranchSegment(x, y, x2, y2, gen, st, angle, len, this.plantType, this.scaleFac, H));
    if (gen > 0) {
      const num = (this.plantType === 0) ? Math.floor(1 + Math.random() * 3) : (this.plantType === 1 ? 1 : Math.floor(2 + Math.random() * 3));
      for (let i = 0; i < num; i++) {
        let nextAngle = angle, nextLen = len;
        if (this.plantType === 0) { nextAngle += Math.random() * 1.4 - 0.7; if (Math.random() > 0.7) nextAngle = Math.round(nextAngle / (Math.PI / 2)) * (Math.PI / 2); nextLen *= (0.6 + Math.random() * 0.25); }
        else if (this.plantType === 1) { nextAngle += Math.random() * 0.3 - 0.15; nextLen *= (0.8 + Math.random() * 0.2); }
        else { nextAngle += Math.random() * 2.4 - 1.2; nextLen *= (0.5 + Math.random() * 0.3); }
        this.createBranch(x2, y2, nextAngle, nextLen, gen - 1, st + 0.4, H);
      }
    }
  }
  createRoot(x: number, y: number, angle: number, len: number, gen: number, st: number, _W: number, H: number) {
    const x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
    this.roots.push(new U_RootSegment(x, y, x2, y2, gen, st, angle, len, this.scaleFac));
    if (gen > 0) {
      const num = Math.floor(1 + Math.random() * 2);
      for (let i = 0; i < num; i++) {
        const nextAngle = angle + (Math.random() * 1.6 - 0.8);
        const nextLen = len * (0.6 + Math.random() * 0.25);
        this.createRoot(x2, y2, nextAngle, nextLen, gen - 1, st + 0.3, 0, H);
      }
    }
  }
  update(volume: number, isMouseActive: boolean, isPruningAction: boolean, _globalBaseGrowthSpeed: number, frameCount: number, H: number, bladeY: number, activeFragments: MovingFragment[]) {
    if (!this.isDead) {
      const activeVol = (volume > 0.4) ? volume : 0;
      if (activeVol > 0 || isMouseActive || isPruningAction) {
        const v = Math.max(activeVol, (isMouseActive || isPruningAction) ? 0.4 : 0);
        this.steerX = lerp(this.steerX, Math.sin(frameCount * (0.1 + v * 1.5) + this.rootX) * v * 5.0, 0.3);
        this.steerY = lerp(this.steerY, -v * 1.5, 0.2);
      } else {
        this.steerX = lerp(this.steerX, 0, 0.2);
        this.steerY = lerp(this.steerY, 0, 0.2);
      }
    } else this.visibilityAlpha -= 5;
    for (const bs of this.segments) bs.update(this.growthProgress, this.accelViolence, this.pruningFactor, this.steerX, this.steerY, this.rootX, this.isDead, H, bladeY, activeFragments);
    for (const rs of this.roots) rs.update(this.growthProgress);
  }
  display(ctx: CanvasRenderingContext2D, H: number) {
    if (this.visibilityAlpha <= 0) return;
    ctx.save(); ctx.translate(this.rootX, H * 0.5);
    for (const bp of this.patches) bp.display(ctx, this.growthProgress, this.visibilityAlpha);
    for (const rs of this.roots) rs.display(ctx, this.steerX, this.steerY, this.visibilityAlpha);
    for (const bs of this.segments) bs.display(ctx, this.pruningFactor, this.steerX, this.steerY, this.accelViolence, this.visibilityAlpha);
    ctx.restore();
  }
  triggerShatter(isPruning: boolean, H: number, _W: number, bladeY: number, activeFragments: MovingFragment[], wordTargets: Array<{x:number;y:number}>, targetOccupied: boolean[]) {
    if (this.isDead) return;
    this.isDead = true;
    const pieces: Array<{x:number;y:number;c:{r:number;g:number;b:number}}> = [];
    for (const bs of this.segments) {
      if (!bs.isCut) {
        const curA = lerp(bs.angle, Math.round(bs.angle / (Math.PI / 2)) * (Math.PI / 2), this.pruningFactor) + (this.steerX * 0.4 + this.steerY * 0.2);
        const bx = this.rootX + bs.x1, by = H * 0.5 + bs.y1;
        for (const lb of bs.blocks) pieces.push({ x: bx + Math.cos(curA) * bs.len * lb.p, y: by + Math.sin(curA) * bs.len * lb.p, c: lb.c });
      }
    }
    if (!isPruning) {
      for (const rs of this.roots) {
        const bx = this.rootX + rs.x1, by = H * 0.5 + rs.y1;
        pieces.push({ x: bx + Math.cos(rs.angle) * rs.len, y: by + Math.sin(rs.angle) * rs.len, c: { r: 80, g: 120, b: 180 } });
      }
    }
    const cols = Math.ceil(Math.sqrt(pieces.length));
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      const f = new MovingFragment(p.x, p.y, 15 + Math.random() * 20, 6 + Math.random() * 9, p.c);
      if (isPruning) f.setGridTarget((this.rootX - (cols * 16) / 2) + (i % cols) * 16, bladeY + 50 + Math.floor(i / cols) * 12);
      else {
        let slot = -1;
        for (let j = 0; j < wordTargets.length; j++) { if (!targetOccupied[j]) { slot = j; targetOccupied[j] = true; break; } }
        if (slot !== -1) f.setWordTarget(wordTargets[slot].x, wordTargets[slot].y); else f.setDrop();
      }
      activeFragments.push(f);
    }
  }
}

// ==========================================================
//                   EcoState
// ==========================================================
interface EcoState {
  W: number; H: number;
  globalDay: number; globalWeather: number; globalWeatherSpeed: number;
  weatherTimer: number; framesPerDay: number;
  n_envHumidity: number; n_targetHumidity: number; n_envTemp: number; n_targetTemp: number; n_envLight: number; n_targetLight: number;
  u_envHumidity: number; u_targetHumidity: number; u_envTemp: number; u_targetTemp: number; u_envLight: number; u_targetLight: number;
  globalBaseGrowthSpeed: number;
  naturalForest: N_Plant[]; fallingLeaves: FallingLeaf[];
  urbanForest: U_Plant[]; settledDebris: Debris[]; activeFragments: MovingFragment[];
  groundLevel: Float32Array;
  isMouseActive: boolean; isPruningAction: boolean; bladeY: number; oppressionFrame: number;
  undergroundObstacles: Obstacle[]; audioVolume: number;
  wordTargets: Array<{x:number;y:number}>; targetOccupied: boolean[];
}

function createEcoState(W: number, H: number): EcoState {
  const groundLevel = new Float32Array(W);
  for (let i = 0; i < W; i++) groundLevel[i] = H;
  const obstacles: Obstacle[] = [];
  for (let i = 0; i < 20; i++) obstacles.push(new Obstacle(Math.random() * (W * 0.45) + W * 0.52, Math.random() * (H * 0.4) + H * 0.55, 30 + Math.random() * 50, 10 + Math.random() * 15, Math.random() > 0.5 ? 0 : 1));
  // Word targets for "TEMPORAL VIOLENCE"
  const wordTargets: Array<{x:number;y:number}> = [];
  // Create grid-based word targets (simplified text rasterization)
  const cols = 30, rows = 8;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = W * 0.55 + (c / cols) * (W * 0.4);
      const py = H * 0.15 + (r / rows) * (H * 0.25);
      // Only add points that roughly form text shapes
      const inText = (r === 2 || r === 5) && (c > 2 && c < cols - 2);
      if (inText || Math.random() < 0.15) wordTargets.push({ x: px, y: py });
    }
  }
  // Shuffle
  for (let i = wordTargets.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [wordTargets[i], wordTargets[j]] = [wordTargets[j], wordTargets[i]]; }
  const initialType = Math.floor(Math.random() * 3);
  return {
    W, H, globalDay: 1, globalWeather: 0, globalWeatherSpeed: 1.0, weatherTimer: 0, framesPerDay: 30,
    n_envHumidity: 0.5, n_targetHumidity: 0.5, n_envTemp: 0.5, n_targetTemp: 0.5, n_envLight: 0.5, n_targetLight: 0.5,
    u_envHumidity: 0.4, u_targetHumidity: 0.4, u_envTemp: 0.6, u_targetTemp: 0.6, u_envLight: 0.6, u_targetLight: 0.6,
    globalBaseGrowthSpeed: 0.0015,
    naturalForest: [new N_Plant(0.5, initialType, true, 1.6, W, H)],
    fallingLeaves: [],
    urbanForest: [new U_Plant(0.5, initialType, true, 1.6, W, H)],
    settledDebris: [], activeFragments: [],
    groundLevel,
    isMouseActive: false, isPruningAction: false, bladeY: H * 0.22, oppressionFrame: 0,
    undergroundObstacles: obstacles, audioVolume: 0,
    wordTargets, targetOccupied: new Array(wordTargets.length).fill(false),
  };
}

// ==========================================================
//                   Draw Functions
// ==========================================================
function drawOppressionSystem(ctx: CanvasRenderingContext2D, s: EcoState) {
  s.oppressionFrame = Math.min(s.oppressionFrame + 0.05, 100);
  if (s.isPruningAction) s.oppressionFrame = lerp(s.oppressionFrame, 0, 0.08);
  const rx = s.W / 2, offset = s.oppressionFrame;
  ctx.strokeStyle = `rgba(220,0,0,${180 / 255})`; ctx.lineWidth = 1; ctx.strokeRect(rx + offset, offset, s.W / 2 - 2 * offset, s.H - 2 * offset);
  // Crosshairs
  ctx.strokeStyle = `rgba(220,0,0,1)`; ctx.lineWidth = 2; const l = 20;
  ctx.beginPath(); ctx.moveTo(rx + offset, offset); ctx.lineTo(rx + offset + l, offset); ctx.moveTo(rx + offset, offset); ctx.lineTo(rx + offset, offset + l); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.W - offset, offset); ctx.lineTo(s.W - offset - l, offset); ctx.moveTo(s.W - offset, offset); ctx.lineTo(s.W - offset, offset + l); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx + offset, s.H - offset); ctx.lineTo(rx + offset + l, s.H - offset); ctx.moveTo(rx + offset, s.H - offset); ctx.lineTo(rx + offset, s.H - offset - l); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.W - offset, s.H - offset); ctx.lineTo(s.W - offset - l, s.H - offset); ctx.moveTo(s.W - offset, s.H - offset); ctx.lineTo(s.W - offset, s.H - offset - l); ctx.stroke();
}

function drawUI(ctx: CanvasRenderingContext2D, s: EcoState, volume: number) {
  const { W, H } = s;
  const startY = H - 130; const barW = Math.min(200, W * 0.2); const barH = 8; const gap = 25;
  const termIndex = Math.floor(s.globalDay / 5) % solarTerms.length;
  let stateStr = "";
  if (s.globalWeather === 0) stateStr = "VIGOROUS GROWTH (爆发性生长)";
  else if (s.globalWeather === 1) stateStr = "DORMANT / SLOW METABOLISM (生长停滞)";
  else stateStr = "HYDRATING / LEAF SHEDDING (补水与落叶)";

  const uiStr = `SOLAR TERM (节气): ${solarTerms[termIndex]}   |   DAY (天数): ${s.globalDay}   |   WEATHER (天气): ${weatherNames[s.globalWeather]}   |   PLANT STATUS (状态): ${stateStr}`;
  ctx.fillStyle = '#000'; ctx.font = '12px "PingFang SC", "Helvetica Neue", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(uiStr, 50, 40);

  ctx.fillStyle = '#888'; ctx.font = '11px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText("[ INTERACTION / 交互指引 ]", 50, 75);
  ctx.fillText("1. CLAP / SPEAK LOUDLY (拍手/大声说话)  ->  SHAKE (城市植物局促震颤)", 50, 95);
  ctx.fillText("2. HOLD MOUSE CLICK (长按鼠标左键)  ->  VIOLENCE (暴力生长与异化破碎)", 50, 115);
  ctx.fillText("3. HOLD SPACEBAR (长按空格键)  ->  PRUNE (机械红线切割修剪)", 50, 135);

  // Left: Nature
  ctx.fillStyle = '#000'; ctx.font = '16px "PingFang SC", "Helvetica Neue", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText("NATURE (自然): ORGANIC ECOLOGY (有机生态)", 50, startY - 20);
  ctx.font = '11px "PingFang SC", "Helvetica Neue", sans-serif'; ctx.fillStyle = '#999';
  ctx.fillText("WIND_DRIVEN (风动) / NO_INTERVENTION (无干预)", 50, startY - 4);

  let nY = startY + 20;
  ctx.fillStyle = '#000'; ctx.font = '11px "PingFang SC", "Helvetica Neue", sans-serif'; ctx.fillText("LIGHT INTENSITY (自然光照强度)", 50, nY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(50, nY + 4, barW, barH);
  ctx.fillStyle = '#FDF19B'; ctx.fillRect(50, nY + 4, s.n_envLight * barW, barH);
  nY += gap;
  ctx.fillStyle = '#000'; ctx.fillText("TEMPERATURE (自然环境温度)", 50, nY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(50, nY + 4, barW, barH);
  ctx.fillStyle = '#FF7878'; ctx.fillRect(50, nY + 4, s.n_envTemp * barW, barH);
  nY += gap;
  ctx.fillStyle = '#000'; ctx.fillText("HUMIDITY (自然土壤湿度)", 50, nY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(50, nY + 4, barW, barH);
  ctx.fillStyle = '#6FA8FF'; ctx.fillRect(50, nY + 4, s.n_envHumidity * barW, barH);

  // Right: Urban
  const ux = W / 2 + 50;
  ctx.fillStyle = '#000'; ctx.font = '16px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText("URBAN (城市): MACRO_GLITCH_ECOLOGY (宏观故障生态)", ux, startY - 20);
  ctx.font = '11px "PingFang SC", "Helvetica Neue", sans-serif'; ctx.fillStyle = '#999';
  ctx.fillText(`ACTIVE PLANTS (当前存活植物数): ${s.urbanForest.filter(u => !u.isDead).length}`, ux, startY - 4);

  let uY = startY + 20;
  ctx.fillStyle = '#000'; ctx.font = '11px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText("LIGHT INTENSITY (城市人造光照)", ux, uY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(ux, uY + 4, barW, barH);
  ctx.fillStyle = '#FDF19B'; ctx.fillRect(ux, uY + 4, s.u_envLight * barW, barH);
  uY += gap;
  ctx.fillStyle = '#000'; ctx.fillText("TEMPERATURE (热岛效应温度)", ux, uY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(ux, uY + 4, barW, barH);
  ctx.fillStyle = '#FF7878'; ctx.fillRect(ux, uY + 4, s.u_envTemp * barW, barH);
  uY += gap;
  ctx.fillStyle = '#000'; ctx.fillText("HUMIDITY (不透水地表干旱度)", ux, uY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(ux, uY + 4, barW, barH);
  ctx.fillStyle = '#6FA8FF'; ctx.fillRect(ux, uY + 4, s.u_envHumidity * barW, barH);
  uY += gap;
  const maxPressure = s.urbanForest.length > 0 ? Math.max(s.urbanForest[0].accelViolence, s.urbanForest[0].pruningFactor) : 0;
  ctx.fillStyle = '#000'; ctx.fillText(`INTERVENTION PRESSURE (人为干预压力): ${nf(volume * 100, 0, 1)}%`, ux, uY);
  ctx.strokeStyle = '#ccc'; ctx.strokeRect(ux, uY + 4, barW, barH);
  ctx.fillStyle = '#000'; ctx.fillRect(ux, uY + 4, maxPressure * barW, barH);
  ctx.fillStyle = `rgba(255,0,0,${volume})`; ctx.fillRect(ux, uY + 4, volume * barW, barH);
}

function updateGround(x: number, w: number, h: number, W: number, groundLevel: Float32Array) {
  const start = Math.floor(constrain(x - w / 2, W / 2, W - 1));
  const end = Math.floor(constrain(x + w / 2, W / 2, W - 1));
  for (let i = start; i <= end; i++) groundLevel[i] -= h * 0.25;
}

// ==========================================================
//                   Main Draw Loop
// ==========================================================
function drawDualEco(ctx: CanvasRenderingContext2D, s: EcoState, frameCount: number) {
  const { W, H } = s;
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(0, 0, W, H);

  // Weather update
  s.weatherTimer++;
  if (s.weatherTimer > s.framesPerDay) {
    s.weatherTimer = 0; s.globalDay++;
    if (Math.random() < 0.4) s.globalWeather = Math.floor(Math.random() * 3);
    if (s.globalWeather === 0) { s.globalWeatherSpeed = 3.5; s.n_targetLight = 0.8 + Math.random() * 0.2; s.n_targetTemp = 0.6 + Math.random() * 0.25; s.n_targetHumidity = 0.2 + Math.random() * 0.2; }
    else if (s.globalWeather === 1) { s.globalWeatherSpeed = 0.2; s.n_targetLight = 0.3 + Math.random() * 0.2; s.n_targetTemp = 0.4 + Math.random() * 0.2; s.n_targetHumidity = 0.5 + Math.random() * 0.2; }
    else { s.globalWeatherSpeed = 1.0; s.n_targetLight = 0.15 + Math.random() * 0.15; s.n_targetTemp = 0.3 + Math.random() * 0.2; s.n_targetHumidity = 0.8 + Math.random() * 0.2; }
    s.u_targetLight = constrain(s.n_targetLight + 0.1 + Math.random() * 0.2, 0.4, 0.9);
    s.u_targetTemp = constrain(s.n_targetTemp + 0.15 + Math.random() * 0.1, 0.0, 1.0);
    s.u_targetHumidity = constrain(s.n_targetHumidity - 0.2 - Math.random() * 0.2, 0.1, 1.0);
  }
  s.n_envLight = lerp(s.n_envLight, s.n_targetLight, 0.08);
  s.n_envTemp = lerp(s.n_envTemp, s.n_targetTemp, 0.08);
  s.n_envHumidity = lerp(s.n_envHumidity, s.n_targetHumidity, 0.08);
  s.u_envLight = lerp(s.u_envLight, s.u_targetLight, 0.08);
  s.u_envTemp = lerp(s.u_envTemp, s.u_targetTemp, 0.08);
  s.u_envHumidity = lerp(s.u_envHumidity, s.u_targetHumidity, 0.08);

  // 1. Oppression system
  drawOppressionSystem(ctx, s);
  for (const o of s.undergroundObstacles) o.display(ctx);

  // 2. Axis lines
  ctx.strokeStyle = 'rgba(200,200,200,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
  ctx.strokeStyle = 'rgba(210,210,210,0.5)';
  ctx.beginPath(); ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5); ctx.stroke();

  // 3. Spawn plants
  if (frameCount % 90 === 0) {
    const sharedRelX = Math.random() > 0.5 ? (0.15 + Math.random() * 0.3) : (0.55 + Math.random() * 0.3);
    const sharedType = Math.floor(Math.random() * 3);
    const sharedScale = 0.8 + Math.random() * 0.6;
    s.naturalForest.push(new N_Plant(sharedRelX, sharedType, false, sharedScale, W, H));
    s.urbanForest.push(new U_Plant(sharedRelX, sharedType, false, sharedScale, W, H));
  }
  if (s.naturalForest.length > 15) s.naturalForest[0].isFading = true;

  // Update global interactions for urban
  for (const p of s.urbanForest) {
    if (p.isDead) continue;
    const slowStart = constrain(map(p.growthProgress, 0, 0.5, 0.3, 1.0), 0.3, 1.0);
    if (s.isMouseActive) { p.accelViolence = lerp(p.accelViolence, 2.0, 0.1); p.growthProgress += 0.015; if (p.accelViolence > 1.8) p.triggerShatter(false, H, W, s.bladeY, s.activeFragments, s.wordTargets, s.targetOccupied); }
    else { p.accelViolence = lerp(p.accelViolence, 0, 0.05); p.growthProgress += s.globalBaseGrowthSpeed * slowStart * 1.5; }
    if (s.isPruningAction) { p.pruningFactor = lerp(p.pruningFactor, 1.0, 0.08); if (p.pruningFactor > 0.95) p.triggerShatter(true, H, W, s.bladeY, s.activeFragments, s.wordTargets, s.targetOccupied); }
    else p.pruningFactor = lerp(p.pruningFactor, 0, 0.05);
  }

  // 4. Debris and fragments
  for (const d of s.settledDebris) d.display(ctx);
  for (let i = s.activeFragments.length - 1; i >= 0; i--) {
    const f = s.activeFragments[i];
    f.update(W, s.groundLevel);
    if (f.isLanded) {
      if (!f.toWord) updateGround(f.x, f.w, f.h, W, s.groundLevel);
      s.settledDebris.push(new Debris(f.x, f.y, f.w, f.h, f.c));
      s.activeFragments.splice(i, 1);
    }
  }

  // 5. Natural plants
  for (let i = s.naturalForest.length - 1; i >= 0; i--) {
    const p = s.naturalForest[i];
    p.update(s.globalBaseGrowthSpeed, s.globalWeatherSpeed, frameCount);
    p.display(ctx, H, s.globalWeather, s.fallingLeaves);
    if (p.alphaMult <= 0) s.naturalForest.splice(i, 1);
  }
  for (let i = s.fallingLeaves.length - 1; i >= 0; i--) {
    const fl = s.fallingLeaves[i];
    fl.update();
    fl.display(ctx);
    if (fl.y > H + 100) s.fallingLeaves.splice(i, 1);
  }

  // 6. Urban plants
  for (let i = s.urbanForest.length - 1; i >= 0; i--) {
    const p = s.urbanForest[i];
    p.update(s.audioVolume, s.isMouseActive, s.isPruningAction, s.globalBaseGrowthSpeed, frameCount, H, s.bladeY, s.activeFragments);
    p.display(ctx, H);
    if (p.isDead && p.visibilityAlpha <= 0) s.urbanForest.splice(i, 1);
  }

  // Blade
  if (s.isPruningAction) {
    ctx.strokeStyle = 'rgba(255,0,50,0.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(W / 2, s.bladeY); ctx.lineTo(W, s.bladeY); ctx.stroke();
  }

  // UI
  drawUI(ctx, s, s.audioVolume);
}

// ==========================================================
//                   React Component
// ==========================================================
interface DualEcoCanvasProps {
  onBack: () => void;
}

export default function DualEcoCanvas({ onBack }: DualEcoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef(0);
  const stateRef = useRef<EcoState | null>(null);
  const frameRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    const W = parent.clientWidth;
    const H = parent.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctxRaw = canvas.getContext('2d');
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;
    ctx.scale(dpr, dpr);

    const s = createEcoState(W, H);
    stateRef.current = s;

    // Audio
    navigator.mediaDevices?.getUserMedia({ audio: true }).then((stream) => {
      audioCtxRef.current = new AudioContext();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 64;
      const src = audioCtxRef.current.createMediaStreamSource(stream);
      src.connect(analyserRef.current);
    }).catch(() => {});

    const dataArray = new Uint8Array(64);

    const handleMouseDown = () => { if (stateRef.current) stateRef.current.isMouseActive = true; };
    const handleMouseUp = () => { if (stateRef.current) stateRef.current.isMouseActive = false; };
    const handleKeyDown = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); if (stateRef.current) stateRef.current.isPruningAction = true; } };
    const handleKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') { if (stateRef.current) stateRef.current.isPruningAction = false; } };
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    function animate() {
      animRef.current = requestAnimationFrame(animate);
      frameRef.current++;
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0; for (let i = 0; i < 64; i++) sum += dataArray[i];
        if (stateRef.current) stateRef.current.audioVolume = (sum / 64 / 255);
      }
      if (stateRef.current) drawDualEco(ctx, stateRef.current, frameRef.current);
    }
    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#ebebeb' }}>
      <div style={{ width: '70%', height: '100%', position: 'relative' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
      <div style={{ width: '30%', height: '100%', overflowY: 'auto', background: '#ebebeb', borderLeft: '1px solid rgba(0,0,0,0.12)', padding: '32px 24px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a0a0a0', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '24px', padding: 0, fontFamily: 'inherit' }}>
          <span>&#8592;</span> Back / 返回
        </button>
        <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>Controls / 操控</div>
        <div style={{ fontSize: '12px', lineHeight: 2, color: '#000', fontFamily: 'monospace' }}>
          <div>[拍手/大声说话] 城市植物局促震颤</div>
          <div>[长按鼠标左键] 暴力生长与异化破碎</div>
          <div>[长按空格键] 机械红线切割修剪</div>
        </div>
        <div style={{ marginTop: '32px', fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.04em', lineHeight: 1.6 }}>
          In the Anthropocene context, plant growth is no longer merely a passive response to sunlight and rain, but a survival archive negotiating urban space, human intervention, and even noise pollution. / 在人类世的语境下，植物的生长是对城市物理空间、人为干预甚至噪音污染进行博弈的生存档案。
        </div>
      </div>
    </div>
  );
}
