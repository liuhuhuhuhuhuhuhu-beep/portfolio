import { useEffect, useRef } from 'react';

/* ==========================================================
   Typical Mechanism of Urban Plant Time Intervention: Phenological Disorder / 城市植物时间被干预的典型机制：物候失序
   Complete Processing → Canvas 2D Migration
   ========================================================== */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const constrain = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const map = (v: number, a: number, b: number, c: number, d: number) => c + ((v - a) / (b - a)) * (d - c);
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.sqrt((x2-x1)**2 + (y2-y1)**2);
const dist3 = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => Math.sqrt((x2-x1)**2 + (y2-y1)**2 + (z2-z1)**2);
const nf = (n: number, _l: number, d: number) => n.toFixed(d);
const floor = Math.floor;
const round = Math.round;
const cos = Math.cos;
const sin = Math.sin;

const GRID_SIZE = 8;
const PETAL_COLORS = [
  { r: 255, g: 60, b: 150 }, { r: 255, g: 60, b: 150 }, { r: 255, g: 60, b: 150 },
  { r: 255, g: 220, b: 0 }, { r: 255, g: 220, b: 0 },
  { r: 230, g: 10, b: 10 }, { r: 0, g: 255, b: 120 }
];
const CENTER_COLOR = { r: 255, g: 240, b: 50 };

// ==========================================================
//                   TopCluster
// ==========================================================
class TopCluster {
  x: number; y: number; w: number; h: number; bgColor: string;
  constructor(_x: number, _y: number) {
    this.x = _x; this.y = _y; this.w = 80 + Math.random() * 80; this.h = 80 + Math.random() * 80;
    const pastels = ['rgba(255,230,230,0.16)', 'rgba(230,255,230,0.16)', 'rgba(230,230,255,0.16)', 'rgba(255,250,220,0.16)'];
    this.bgColor = pastels[floor(Math.random() * pastels.length)];
  }
}

// ==========================================================
//                   GlitchPixel
// ==========================================================
class GlitchPixel {
  x: number; y: number; drawX: number; drawY: number; originalCol: { r: number; g: number; b: number };
  type: number; lifeState: number; sizeMult: number; fallSpeed = 0; alpha = 255; isDead = false;
  infectionProgress = 0; maxFreezeTime: number; freezeTimer = 0;
  topX: number; topY: number; topW: number; topH: number; topRot: number;
  isAnnotated = false; hexID: string;
  constructor(_x: number, _y: number, _c: { r: number; g: number; b: number }, _type: number, _sizeMult: number) {
    this.x = _x; this.y = _y; this.drawX = _x; this.drawY = _y; this.originalCol = _c;
    this.type = _type; this.sizeMult = _sizeMult;
    this.hexID = (floor(Math.random() * (0xFFFF - 0x1000)) + 0x1000).toString(16).toUpperCase();
    if (this.type === 0 && Math.random() < 0.08) this.isAnnotated = true;
    if (this.type === 0) this.lifeState = 0; else this.lifeState = 1;
    if (this.type === 1) {
      // topX/topY set externally via setTopPos
      this.topX = 0; this.topY = 0;
      this.topRot = Math.atan2(this.topY, this.topX); this.topW = GRID_SIZE * 3; this.topH = GRID_SIZE * 0.5;
    } else {
      this.topRot = Math.random() * Math.PI * 2;
      const baseS = GRID_SIZE * this.sizeMult * 1.5;
      if (Math.random() < 0.15) { this.topW = baseS * 3; this.topH = baseS * 0.4; }
      else { this.topW = baseS; this.topH = baseS; }
    }
    this.topX = 0; this.topY = 0;
    this.maxFreezeTime = 0; this.topW = 0; this.topH = 0; this.topRot = 0;
  }
  setTopPos(tx: number, ty: number) { this.topX = tx; this.topY = ty; }
  turnBlack() { if (this.lifeState === 1) { this.lifeState = 2; this.maxFreezeTime = floor(Math.random() * 30 + 40); this.freezeTimer = this.maxFreezeTime; this.infectionProgress = 0; } }
  update() {
    if (this.type === 4 || this.lifeState === 0) return;
    if (this.lifeState === 2) {
      this.freezeTimer--; this.infectionProgress = 1.0 - (this.freezeTimer / this.maxFreezeTime);
      if (this.freezeTimer <= 0) { this.lifeState = 3; this.infectionProgress = 1.0; }
      if (Math.random() < 0.2) this.drawX = this.x + Math.random() * 4 - 2; else this.drawX = this.x;
    }
    if (this.lifeState === 3) {
      if (this.type === 2) { this.drawX -= 1.5; this.y += this.fallSpeed; this.drawY = this.y; if (this.y > 920) this.isDead = true; }
      else {
        if (this.fallSpeed === 0) this.fallSpeed = Math.random() * 2 + 1.0 + (this.sizeMult * 0.5); else this.fallSpeed += 0.8;
        this.y += this.fallSpeed;
        if (performance.now() % 3 === 0) this.drawX = this.x + Math.random() * 7 - 3; else this.drawX = this.x;
        this.drawY = this.y; this.alpha -= (this.type === 1 ? 6 : 12);
        if (this.y > 950 || this.alpha <= 0) this.isDead = true;
      }
    } else if (this.lifeState === 1 && this.type !== 2) {
      if (Math.random() < 0.05) this.drawX = this.x + Math.random() * 2 * this.sizeMult; else this.drawX = this.x;
    }
  }
  displayFront(ctx: CanvasRenderingContext2D) {
    if (this.lifeState === 0) return;
    const currentSize = GRID_SIZE * this.sizeMult;
    if (this.lifeState === 2 || (this.lifeState === 3 && this.infectionProgress > 0)) {
      ctx.fillStyle = `rgba(${this.originalCol.r},${this.originalCol.g},${this.originalCol.b},${this.alpha / 255})`;
      ctx.fillRect(this.drawX, this.drawY, currentSize, currentSize);
      const infectS = currentSize * this.infectionProgress;
      ctx.fillStyle = `rgba(25,25,25,${this.alpha / 255})`;
      ctx.fillRect(this.drawX + (currentSize - infectS) / 2, this.drawY + (currentSize - infectS) / 2, infectS, infectS);
    } else {
      ctx.fillStyle = `rgba(${this.originalCol.r},${this.originalCol.g},${this.originalCol.b},${this.alpha / 255})`;
      ctx.fillRect(this.drawX, this.drawY, currentSize, currentSize);
      if (this.type === 0 && Math.random() > 0.2) {
        ctx.fillStyle = `rgba(${CENTER_COLOR.r},${CENTER_COLOR.g},${CENTER_COLOR.b},${this.alpha / 255})`;
        const cx = this.drawX + currentSize / 2; const cy = this.drawY + currentSize / 2;
        const cs = currentSize * 0.4;
        ctx.fillRect(cx - cs / 2, cy - cs / 2, cs, cs);
      }
    }
  }
  displayTop(ctx: CanvasRenderingContext2D) {
    if (this.lifeState === 0) return;
    let tX = this.topX; let tY = this.topY;
    if (this.lifeState === 3) { tX += cos(this.topRot) * this.fallSpeed * 3; tY += sin(this.topRot) * this.fallSpeed * 3; }
    ctx.save(); ctx.translate(tX, tY); ctx.rotate(this.topRot);
    if (this.type === 1) {
      ctx.fillStyle = `rgba(${this.originalCol.r},${this.originalCol.g},${this.originalCol.b},${this.alpha / 255})`;
      ctx.fillRect(-this.topW / 2, -this.topH / 2, this.topW, this.topH);
    } else if (this.type === 0) {
      if (this.lifeState === 1) {
        ctx.fillStyle = `rgba(${this.originalCol.r},${this.originalCol.g},${this.originalCol.b},${this.alpha / 255})`;
        ctx.fillRect(-this.topW / 2, -this.topH / 2, this.topW, this.topH);
        if (this.topW === this.topH && Math.random() > 0.3) { ctx.fillStyle = `rgba(${CENTER_COLOR.r},${CENTER_COLOR.g},${CENTER_COLOR.b},${this.alpha / 255})`; ctx.fillRect(-this.topW * 0.2, -this.topH * 0.2, this.topW * 0.4, this.topH * 0.4); }
      } else if (this.lifeState === 2 || this.lifeState === 3) {
        ctx.fillStyle = `rgba(${this.originalCol.r},${this.originalCol.g},${this.originalCol.b},${this.alpha / 255})`;
        ctx.fillRect(-this.topW / 2, -this.topH / 2, this.topW, this.topH);
        ctx.fillStyle = `rgba(25,25,25,${this.alpha / 255})`;
        ctx.fillRect(-this.topW * this.infectionProgress / 2, -this.topH * this.infectionProgress / 2, this.topW * this.infectionProgress, this.topH * this.infectionProgress);
      }
    }
    ctx.restore();
  }
}

function getTopViewPos(fx: number, fy: number, imgX: number, imgY: number, imgW: number, imgH: number): { x: number; y: number } {
  const normY = constrain(map(fy, imgY, imgY + imgH * 0.8, 1.0, 0.0), 0, 1);
  const radius = Math.pow(normY, 0.7) * 320 + (Math.random() * 40 - 20);
  const normX = map(fx, imgX, imgX + imgW, -1, 1);
  const angle = normX * Math.PI * 0.9 + (Math.sin(fx * 0.02) * Math.cos(fy * 0.02)) * 2.0;
  return { x: cos(angle) * radius, y: sin(angle) * radius };
}

// ==========================================================
//                   State
// ==========================================================
interface PhenoState {
  W: number; H: number; imgData: ImageData | null; bgImgData: ImageData | null;
  imgX: number; imgY: number; imgW: number; imgH: number;
  flowers: GlitchPixel[]; branches: GlitchPixel[]; rains: GlitchPixel[];
  potPixels: GlitchPixel[]; topClusters: TopCluster[];
  tempClicks: number; targetTemp: number; displayTemp: number;
  isColdSnap: boolean; totalFlowersCount: number; bgAlpha: number;
  branchBreakY: number; coldSnapTimer: number;
  camScale: number; targetCamScale: number; camX: number; camY: number; targetCamX: number; targetCamY: number;
  isTopView: boolean; cols: number; rows: number; hasBranch: boolean[][]; baseRow: number;
}

function createState(W: number, H: number, imgData: ImageData | null, bgImgData: ImageData | null): PhenoState {
  return {
    W, H, imgData, bgImgData, imgX: 0, imgY: 0, imgW: 0, imgH: 0,
    flowers: [], branches: [], rains: [], potPixels: [], topClusters: [],
    tempClicks: 0, targetTemp: 10.0, displayTemp: 10.0, isColdSnap: false,
    totalFlowersCount: 0, bgAlpha: 255, branchBreakY: 0, coldSnapTimer: 0,
    camScale: 1.0, targetCamScale: 1.0, camX: 0, camY: 0, targetCamX: 0, targetCamY: 0,
    isTopView: false, cols: 0, rows: 0, hasBranch: [], baseRow: 0,
  };
}

function initSimulation(s: PhenoState) {
  s.flowers = []; s.branches = []; s.rains = []; s.potPixels = []; s.topClusters = [];
  s.tempClicks = 0; s.targetTemp = 10.0; s.displayTemp = 10.0; s.isColdSnap = false;
  s.bgAlpha = 255; s.branchBreakY = 0; s.coldSnapTimer = 0;
  if (!s.imgData) return;
  const pixels = s.imgData.data; const imgW = s.imgData.width;
  s.cols = floor(s.imgW / GRID_SIZE); s.rows = floor(s.imgH / GRID_SIZE);
  s.hasBranch = []; for (let i = 0; i < s.cols; i++) { s.hasBranch[i] = []; for (let j = 0; j < s.rows; j++) s.hasBranch[i][j] = false; }
  s.baseRow = floor((s.imgH * 0.8) / GRID_SIZE);
  const targetPink = { r: 220, g: 70, b: 140 }; const pinkTolerance = 85;
  const treeCenterX = s.cols / 2.0; const treeCenterY = s.rows * 0.4;
  const flowerCenters: Array<{ x: number; y: number }> = [];

  for (let c = 2; c < s.cols - 2; c++) {
    for (let r = 2; r < s.rows - 2; r++) {
      const pxIdx = ((r * GRID_SIZE) * imgW + (c * GRID_SIZE)) * 4;
      const colR = pixels[pxIdx], colG = pixels[pxIdx + 1], colB = pixels[pxIdx + 2];
      const dPink = dist3(colR, colG, colB, targetPink.r, targetPink.g, targetPink.b);
      if (dPink < pinkTolerance && (colR + colG + colB) / 3 > 40) {
        if (Math.random() < 0.15) {
          const pCol = PETAL_COLORS[floor(Math.random() * PETAL_COLORS.length)];
          const isWild = Math.random() < 0.12;
          let drawC = c, drawR = r; let sizeMult = 1;
          if (isWild) {
            const outwardX = c - treeCenterX; const outwardY = r - treeCenterY;
            const oLen = Math.sqrt(outwardX * outwardX + outwardY * outwardY) || 1;
            const nx = outwardX / oLen; const ny = outwardY / oLen;
            const distW = 8 + Math.random() * 12;
            drawC = constrain(c + floor(nx * distW), 2, s.cols - 3);
            drawR = constrain(r + floor(ny * distW), 2, s.baseRow - 5);
            sizeMult = Math.random() < 0.8 ? 2 : 3;
            createWildBranch(s, c, r, drawC, drawR);
          }
          createFlowerStamp(s, drawC, drawR, pCol, sizeMult);
          flowerCenters.push({ x: drawC, y: drawR });
        }
      } else if ((colR + colG + colB) / 3 < 80 && r < s.baseRow) {
        s.hasBranch[c][r] = true;
      }
    }
  }

  for (const center of flowerCenters) {
    if (Math.random() < 0.15) {
      let curC = center.x; let curR = center.y;
      while (curR < s.baseRow) {
        const ic = round(curC); const ir = round(curR);
        if (ic >= 0 && ic < s.cols && ir >= 0 && ir < s.rows) {
          s.hasBranch[ic][ir] = true;
          if (ir > s.baseRow - 15 && ic > 0 && ic < s.cols - 1) { s.hasBranch[ic - 1][ir] = true; s.hasBranch[ic + 1][ir] = true; }
        }
        curR += 1.0;
        curC += (s.cols / 2 - curC) * 0.05 + (Math.sin(curC * 0.1) * Math.cos(curR * 0.1) * 0.5 - 0.5) * 3.0;
      }
    }
  }

  for (let c = 0; c < s.cols; c++) {
    for (let r = 0; r < s.rows; r++) {
      if (s.hasBranch[c][r]) {
        const gray = 130 + Math.random() * 55;
        s.branches.push(new GlitchPixel(s.imgX + c * GRID_SIZE, s.imgY + r * GRID_SIZE, { r: gray, g: gray, b: gray }, 1, 1));
      }
    }
  }
  createPot(s); s.totalFlowersCount = s.flowers.length;
}

function createWildBranch(s: PhenoState, startC: number, startR: number, endC: number, endR: number) {
  const steps = floor(dist(startC, startR, endC, endR));
  for (let i = 0; i <= steps; i++) {
    const t = i / (steps || 1);
    s.hasBranch[constrain(floor(lerp(startC, endC, t)), 0, s.cols - 1)][constrain(floor(lerp(startR, endR, t)), 0, s.rows - 1)] = true;
  }
}

function createPot(s: PhenoState) {
  const centerC = floor(s.cols / 2);
  const potTopR = s.baseRow - 5;
  const maxW = 34;
  for (let c = -maxW / 2 - 2; c <= maxW / 2 + 2; c++) {
    s.potPixels.push(new GlitchPixel(s.imgX + (centerC + c) * GRID_SIZE, s.imgY + potTopR * GRID_SIZE, { r: 35, g: 35, b: 35 }, 4, 1));
  }
  for (let r = 1; r < 20; r++) {
    const currentW = maxW - floor(r / 3) * 2;
    const startC = centerC - floor(currentW / 2);
    for (let c = 0; c < currentW; c++) {
      const col = { r: floor(40 + Math.random() * 20), g: floor(40 + Math.random() * 20), b: floor(40 + Math.random() * 20) };
      s.potPixels.push(new GlitchPixel(s.imgX + (startC + c) * GRID_SIZE, s.imgY + (potTopR + r) * GRID_SIZE, col, 4, 1));
    }
  }
}

function createFlowerStamp(s: PhenoState, c: number, r: number, pCol: { r: number; g: number; b: number }, sizeMult: number) {
  const topPos = getTopViewPos(s.imgX + c * GRID_SIZE, s.imgY + r * GRID_SIZE, s.imgX, s.imgY, s.imgW, s.imgH);
  s.topClusters.push(new TopCluster(topPos.x, topPos.y));
  addFlowerPixel(s, c, r, CENTER_COLOR, sizeMult, topPos);
  const offsets = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const off of offsets) {
    if (Math.random() < 0.7) addFlowerPixel(s, c + off[0] * sizeMult, r + off[1] * sizeMult, pCol, sizeMult, topPos);
  }
}

function addFlowerPixel(s: PhenoState, c: number, r: number, col: { r: number; g: number; b: number }, sizeMult: number, clusterTopPos: { x: number; y: number }) {
  if (c >= 0 && c < s.cols && r >= 0 && r < s.rows) {
    const p = new GlitchPixel(s.imgX + c * GRID_SIZE, s.imgY + r * GRID_SIZE, col, 0, sizeMult);
    p.setTopPos(clusterTopPos.x + Math.random() * 50 - 25, clusterTopPos.y + Math.random() * 50 - 25);
    s.flowers.push(p);
  }
}

function drawBackgroundGrid(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.strokeStyle = 'rgba(0,0,0,0.04)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.font = '9px "PingFang SC", sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  for (let x = 50; x < W; x += 150) {
    for (let y = 50; y < H; y += 150) {
      ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath();
      ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke();
      ctx.fillText(x + ',' + y, x + 5, y + 5);
    }
  }
}

function updateData(s: PhenoState) {
  for (let i = s.branches.length - 1; i >= 0; i--) { s.branches[i].update(); if (s.branches[i].isDead) s.branches.splice(i, 1); }
  for (let i = s.flowers.length - 1; i >= 0; i--) { s.flowers[i].update(); if (s.flowers[i].isDead) s.flowers.splice(i, 1); }
  for (let i = s.rains.length - 1; i >= 0; i--) { s.rains[i].update(); if (s.rains[i].isDead) s.rains.splice(i, 1); }
  if (s.isColdSnap) {
    s.coldSnapTimer++;
    if (performance.now() % 2 === 0) {
      const r = new GlitchPixel(Math.random() * s.W, -20, { r: 30, g: 30, b: 30 }, 2, floor(Math.random() * 2 + 1));
      r.lifeState = 3; r.fallSpeed = Math.random() * 5 + 4; s.rains.push(r);
    }
    for (const r of s.rains) {
      if (r.isDead) continue;
      for (const f of s.flowers) {
        if (f.lifeState === 1 && dist(r.drawX, r.drawY, f.drawX, f.drawY) < GRID_SIZE * 2.5) { f.turnBlack(); r.isDead = true; break; }
      }
    }
    if (performance.now() % 3 === 0) {
      for (let i = 0; i < s.flowers.length; i++) {
        const f = s.flowers[i];
        if (f.lifeState === 2) {
          for (let k = 0; k < 10; k++) {
            const target = s.flowers[floor(Math.random() * s.flowers.length)];
            if (target.lifeState === 1 && dist(f.x, f.y, target.x, target.y) < 80) target.turnBlack();
          }
        }
      }
    }
    if (s.flowers.length === 0 || s.coldSnapTimer > 150) {
      s.branchBreakY += 7;
      for (const b of s.branches) {
        if (b.lifeState === 1 && b.y < s.branchBreakY + Math.random() * 30 - 15) b.lifeState = 3;
      }
    }
  }
}

function drawFrontView(ctx: CanvasRenderingContext2D, s: PhenoState) {
  let infectCount = 0; let sumX = 0, sumY = 0;
  for (const f of s.flowers) { if (f.lifeState === 2) { sumX += f.drawX; sumY += f.drawY; infectCount++; } }
  if (infectCount > 0) { s.targetCamScale = 1.8; s.targetCamX = (sumX / infectCount) - s.W / 2.0; s.targetCamY = (sumY / infectCount) - s.H / 2.0; }
  else { s.targetCamScale = 1.0; s.targetCamX = 0; s.targetCamY = 0; }
  s.camScale = lerp(s.camScale, s.targetCamScale, 0.08);
  s.camX = lerp(s.camX, s.targetCamX, 0.08); s.camY = lerp(s.camY, s.targetCamY, 0.08);
  ctx.save();
  ctx.translate(s.W / 2.0, s.H / 2.0); ctx.scale(s.camScale, s.camScale);
  ctx.translate(-s.W / 2.0 - s.camX, -s.H / 2.0 - s.camY);
  if (s.isColdSnap && s.bgAlpha > 0) s.bgAlpha -= 3;
  if (s.bgImgData && s.bgAlpha > 0) {
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = s.bgImgData.width; bgCanvas.height = s.bgImgData.height;
    const bctx = bgCanvas.getContext('2d')!; bctx.putImageData(s.bgImgData, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = s.bgAlpha / 255;
    ctx.drawImage(bgCanvas, s.imgX, s.imgY, s.imgW, s.imgH);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  for (const p of s.potPixels) p.displayFront(ctx);
  for (const b of s.branches) b.displayFront(ctx);
  for (const f of s.flowers) f.displayFront(ctx);
  for (const r of s.rains) r.displayFront(ctx);
  drawHUDAnnotations(ctx, s);
  ctx.restore();
}

function drawHUDAnnotations(ctx: CanvasRenderingContext2D, s: PhenoState) {
  const activeHUDs: GlitchPixel[] = [];
  for (const f of s.flowers) { if (f.isAnnotated && f.lifeState >= 1 && !f.isDead) activeHUDs.push(f); }
  activeHUDs.sort((a, b) => a.drawY - b.drawY);
  const labelX = s.W / 2.0 + 130; const baseY = s.H / 2.0 - 80;
  for (let i = 0; i < Math.min(activeHUDs.length, 6); i++) {
    const f = activeHUDs[i];
    const startX = f.drawX + (GRID_SIZE * f.sizeMult) / 2.0;
    const startY = f.drawY + (GRID_SIZE * f.sizeMult) / 2.0;
    const endX = labelX; const endY = baseY + i * 40;
    ctx.strokeStyle = 'rgba(150,150,150,0.47)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(startX + 10, startY); ctx.lineTo(endX - 10, endY); ctx.lineTo(endX, endY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(endX, endY - 6); ctx.lineTo(endX, endY + 6); ctx.stroke();
    ctx.fillStyle = '#646464'; ctx.beginPath(); ctx.arc(startX, startY, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5A5A5A'; ctx.font = '10px "PingFang SC", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    const stateStr = f.lifeState === 1 ? 'ERR: BLOOM' : 'SYS: CRITICAL';
    ctx.fillText('[ID:' + f.hexID + '] ' + stateStr, endX + 6, endY - 1);
    ctx.fillStyle = '#8C8C8C'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const deltaT = s.displayTemp - 10.0; const sign = deltaT > 0 ? '+' : '';
    ctx.fillText('ΔT: ' + sign + nf(deltaT, 1, 1) + '°C', endX + 6, endY + 2);
  }
}

function drawTopView(ctx: CanvasRenderingContext2D, s: PhenoState) {
  ctx.save(); ctx.translate(s.W / 2, s.H / 2 + 50);
  drawTopRadarGrid(ctx);
  for (const tc of s.topClusters) { ctx.fillStyle = tc.bgColor; ctx.fillRect(tc.x - tc.w / 2, tc.y - tc.h / 2, tc.w, tc.h); }
  ctx.fillStyle = '#282828'; ctx.fillRect(-45, -45, 90, 90); ctx.fillStyle = '#1E1E1E'; ctx.fillRect(-35, -35, 70, 70);
  ctx.strokeStyle = 'rgba(180,180,180,0.39)'; ctx.lineWidth = 2;
  for (const tc of s.topClusters) { ctx.beginPath(); ctx.moveTo(tc.x * 0.3, tc.y * 0.3); ctx.lineTo(tc.x, tc.y); ctx.stroke(); }
  for (const b of s.branches) b.displayTop(ctx);
  for (const f of s.flowers) f.displayTop(ctx);
  ctx.restore();
}

function drawTopRadarGrid(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = 'transparent'; ctx.lineWidth = 1;
  for (let r = 100; r <= 400; r += 100) {
    ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.27)'; ctx.font = '9px "PingFang SC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText('RAD ' + r, 0, -r - 2);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.moveTo(-450, 0); ctx.lineTo(450, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -450); ctx.lineTo(0, 450); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.font = '11px "PingFang SC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('0°', 410, 0); ctx.fillText('180°', -410, 0); ctx.fillText('90°', 0, 410); ctx.fillText('270°', 0, -410);
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  for (let a = 0; a < 360; a += 45) {
    const x1 = cos(a * Math.PI / 180) * 100; const y1 = sin(a * Math.PI / 180) * 100;
    const x2 = cos(a * Math.PI / 180) * 380; const y2 = sin(a * Math.PI / 180) * 380;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
}

function drawTempUI(ctx: CanvasRenderingContext2D, s: PhenoState) {
  s.displayTemp = lerp(s.displayTemp, s.targetTemp, 0.08);
  const uiX = 30; const uiY = 240;
  ctx.fillStyle = '#E6E6E6'; ctx.fillRect(uiX, uiY, 200, 15);
  let fillWidth = map(s.displayTemp, -10, 20, 0, 200); fillWidth = constrain(fillWidth, 0, 200);
  if (s.displayTemp < 10) ctx.fillStyle = '#3296FF'; else if (s.displayTemp < 16) ctx.fillStyle = '#FF7878'; else ctx.fillStyle = '#1E1E1E';
  ctx.fillRect(uiX, uiY, fillWidth, 15);
  ctx.fillStyle = '#323232'; ctx.font = '15px "PingFang SC", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText('Temp 温度: ' + nf(s.displayTemp, 1, 1) + ' °C', uiX, uiY - 8);
  if (!s.isColdSnap && !isGameOver(s)) {
    ctx.font = '12px "PingFang SC", sans-serif'; ctx.fillStyle = '#969696'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('(Click 升温 | Hold SPACE 俯视)', uiX, uiY + 22);
  }
}

function drawPosterText(ctx: CanvasRenderingContext2D, s: PhenoState) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#1E1E1E'; ctx.font = '42px "PingFang SC", sans-serif';
  ctx.fillText('Phenological', 30, 35); ctx.fillText('Disruption', 30, 85); ctx.fillText('Phenological Disorder', 30, 135);
  const logY = s.H - 150;
  ctx.fillStyle = s.isTopView ? '#dc468c' : '#646464'; ctx.font = '13px "PingFang SC", sans-serif';
  const enInst = 'INTERACTION LOGIC:\n[Left Click] Inject heat to force off-season blooming\n[Hold SPACE] ' + (s.isTopView ? '>>> TOP-DOWN RADAR ACTIVE <<<' : 'View Top-Down Radar Topology');
  const cnInst = '交互操作逻辑 :\n[左键点击] 注入异常热量，诱导反季节开花\n[长按空格] ' + (s.isTopView ? '>>> 俯视雷达拓扑已激活 <<<' : '切换至俯视雷达拓扑视图');
  const lines = (enInst + '\n\n' + cnInst).split('\n');
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 30, logY + i * 18);
}

function isGameOver(s: PhenoState) { return s.isColdSnap && s.flowers.length === 0 && s.branches.length === 0; }

function drawScene(ctx: CanvasRenderingContext2D, s: PhenoState) {
  const { W, H } = s;
  ctx.fillStyle = '#fcfdff'; ctx.fillRect(0, 0, W, H);
  updateData(s);
  drawBackgroundGrid(ctx, W, H);
  if (s.isTopView) drawTopView(ctx, s); else drawFrontView(ctx, s);
  drawPosterText(ctx, s); drawTempUI(ctx, s);
  if (isGameOver(s)) {
    ctx.fillStyle = '#1E1E1E'; ctx.font = '22px "PingFang SC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Nature awaits. 自然静候。', W / 2, H / 2 - 20);
    ctx.font = '14px "PingFang SC", sans-serif'; ctx.fillStyle = '#646464';
    ctx.fillText('Click anywhere to restore the cycle. / 点击任意处重置轮回', W / 2, H / 2 + 20);
  }
}

// ==========================================================
//                   React Component
// ==========================================================
interface Props { onBack: () => void; }

export default function PhenoDisorderCanvas({ onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<PhenoState | null>(null);
  const animRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const parent = canvas.parentElement; if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const W = parent.clientWidth; const H = parent.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctxRaw = canvas.getContext('2d'); if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw; ctx.scale(dpr, dpr);

    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tempCanvas = document.createElement('canvas');
      const imgW = img.width; const imgH = img.height;
      const ratio = Math.min(W / imgW, H / imgH);
      const drawW = floor(imgW * ratio); const drawH = floor(imgH * ratio);
      tempCanvas.width = drawW; tempCanvas.height = drawH;
      const tctx = tempCanvas.getContext('2d')!; tctx.drawImage(img, 0, 0, drawW, drawH);
      const imgData = tctx.getImageData(0, 0, drawW, drawH);
      // Grayscale copy for bg
      const bgCanvas = document.createElement('canvas');
      bgCanvas.width = drawW; bgCanvas.height = drawH;
      const bctx = bgCanvas.getContext('2d')!; bctx.drawImage(img, 0, 0, drawW, drawH);
      const bgData = bctx.getImageData(0, 0, drawW, drawH);
      for (let i = 0; i < bgData.data.length; i += 4) {
        const gray = (bgData.data[i] + bgData.data[i + 1] + bgData.data[i + 2]) / 3;
        bgData.data[i] = gray; bgData.data[i + 1] = gray; bgData.data[i + 2] = gray;
      }
      const state = createState(W, H, imgData, bgData);
      state.imgW = drawW; state.imgH = drawH; state.imgX = (W - drawW) / 2; state.imgY = (H - drawH) / 2;
      stateRef.current = state;
      initSimulation(state);
    };
    img.src = '/images/tree-flower.png';
    if (!img.complete) setTimeout(() => { if (!stateRef.current) { const state = createState(W, H, null, null); stateRef.current = state; } }, 1000);

    const handleMouseDown = () => {
      if (!stateRef.current) return; const s = stateRef.current;
      if (isGameOver(s)) { initSimulation(s); return; }
      if (!s.isColdSnap && !s.isTopView) {
        s.tempClicks++; s.targetTemp += 1.0;
        if (s.tempClicks >= 6) { s.isColdSnap = true; s.targetTemp = -8.0; s.branchBreakY = 0; for (const f of s.flowers) if (f.lifeState === 0) f.lifeState = 1; }
        else { const bloomRatio = s.tempClicks / 6.0; const desiredBlooms = floor(s.totalFlowersCount * bloomRatio); let currentBlooms = 0; for (const f of s.flowers) if (f.lifeState !== 0) currentBlooms++; let attempts = 0; while (currentBlooms < desiredBlooms && attempts < 500) { const idx = floor(Math.random() * s.flowers.length); if (s.flowers[idx].lifeState === 0) { s.flowers[idx].lifeState = 1; currentBlooms++; } attempts++; } }
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); if (stateRef.current) stateRef.current.isTopView = true; } };
    const handleKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') { if (stateRef.current) stateRef.current.isTopView = false; } };
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    function animate() {
      animRef.current = requestAnimationFrame(animate);
      if (stateRef.current) drawScene(ctx, stateRef.current);
    }
    animate();
    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#fcfdff' }}>
      <div style={{ width: '70%', height: '100%', position: 'relative' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', cursor: 'pointer' }} />
      </div>
      <div style={{ width: '30%', height: '100%', overflowY: 'auto', background: '#ebebeb', borderLeft: '1px solid rgba(0,0,0,0.12)', padding: '32px 24px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a0a0a0', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '24px', padding: 0, fontFamily: 'inherit' }}>
          <span>&#8592;</span> Back / 返回
        </button>
        <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>Controls / 操控</div>
        <div style={{ fontSize: '12px', lineHeight: 2, color: '#000', fontFamily: 'monospace' }}>
          <div>[左键点击] 注入热量，诱导反季节开花</div>
          <div>[长按空格] 俯视雷达拓扑</div>
          <div>6次点击后触发极寒冻害</div>
        </div>
        <div style={{ marginTop: '32px', fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.04em', lineHeight: 1.6 }}>
          In the Anthropocene climate crisis, extinction often occurs through silent "missed connections." The perfectly synchronized phenological clock of nature, refined over millennia, is being completely disrupted by irreversible global warming. / 在人类世的气候危机中，物种灭绝往往发生在无声的"错过"之中。
        </div>
      </div>
    </div>
  );
}
