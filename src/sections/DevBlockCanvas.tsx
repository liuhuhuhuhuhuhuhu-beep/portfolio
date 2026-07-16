import { useEffect, useRef } from 'react';

/* ==========================================================
   Typical Mechanism of Urban Plant Time Intervention: Developmental Temporal Blockage / 城市植物时间被干预的典型机制：发育时序性阻断
   Complete Processing → Canvas 2D Migration
   ========================================================== */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const map = (v: number, a: number, b: number, c: number, d: number) => c + ((v - a) / (b - a)) * (d - c);
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.sqrt((x2-x1)**2 + (y2-y1)**2);
const nf = (n: number, _l: number, d: number) => n.toFixed(d);
const abs = Math.abs;
const round = Math.round;
const floor = Math.floor;
const min = Math.min;
const max = Math.max;

// Colors
const CORE_COLOR = '#D4D4D4';
const LEAF_COLORS = ['#E71414', '#00D61D', '#3581FF', '#FFE140', '#FFA8D2'];
const BG_BLOCK_COLORS = ['rgba(240,245,250,0.31)', 'rgba(230,240,245,0.31)'];
const ROT_COLOR = '#111111';
const PHANTOM_COLOR = '#E8E8E8';
const CUT_COLOR = '#E71414';

// ==========================================================
//                   FloatingNumber
// ==========================================================
class FloatingNumber {
  x: number; y: number; val: string; life: number; isTiny: boolean;
  constructor(x: number, y: number, amount: number, isTiny: boolean) {
    this.x = x; this.y = y; this.isTiny = isTiny;
    if (isTiny) { this.val = nf(amount, 1, 2) + '%'; this.life = 40; }
    else { this.val = '- ' + nf(amount, 1, 2) + '% MASS'; this.life = 90; }
  }
  draw(ctx: CanvasRenderingContext2D) {
    if (this.life <= 0) return;
    this.y -= (this.isTiny ? 0.4 : 0.8);
    let alpha = map(this.life, 0, 90, 0, 255);
    if (this.isTiny) alpha = map(this.life, 0, 40, 0, 150);
    ctx.fillStyle = `rgba(231,20,20,${alpha / 255})`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${this.isTiny ? 9 : 14}px "PingFang SC", sans-serif`;
    if (!this.isTiny) {
      ctx.strokeStyle = `rgba(231,20,20,${alpha / 255})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(this.x - 25, this.y + 12); ctx.lineTo(this.x + 25, this.y + 12); ctx.stroke();
    }
    ctx.fillText(this.val, this.x, this.y);
    this.life--;
  }
}

// ==========================================================
//                   Slash
// ==========================================================
class Slash {
  x1: number; y1: number; x2: number; y2: number; cx: number; cy: number; timer = 45;
  constructor(cx: number, cy: number, angle: number, len: number) {
    this.cx = cx; this.cy = cy;
    const dx = Math.cos(angle) * len / 2; const dy = Math.sin(angle) * len / 2;
    if (cx - dx < cx + dx) { this.x1 = cx - dx; this.y1 = cy - dy; this.x2 = cx + dx; this.y2 = cy + dy; }
    else { this.x1 = cx + dx; this.y1 = cy + dy; this.x2 = cx - dx; this.y2 = cy - dy; }
  }
  drawSlash(ctx: CanvasRenderingContext2D) {
    if (this.timer <= 0) return;
    const alpha = map(this.timer, 0, 45, 0, 255);
    ctx.strokeStyle = `rgba(231,20,20,${alpha / 255})`; ctx.lineWidth = map(this.timer, 0, 45, 0, 2);
    ctx.beginPath(); ctx.moveTo(this.x1, this.y1); ctx.lineTo(this.x2, this.y2); ctx.stroke();
    ctx.strokeStyle = `rgba(150,150,150,${alpha / 255})`; ctx.lineWidth = 1;
    drawDashedLine(ctx, this.cx - 150, this.cy, this.cx + 150, this.cy, 6);
    drawDashedLine(ctx, this.cx, this.cy - 150, this.cx, this.cy + 150, 6);
    ctx.fillStyle = `rgba(100,100,100,${alpha / 255})`; ctx.beginPath();
    ctx.arc(this.x1, this.y1, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath();
    ctx.arc(this.x2, this.y2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.font = '10px "PingFang SC", sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText('SEC_A [' + floor(this.x1) + ',' + floor(this.y1) + ']', this.x1 - 6, this.y1 - 4);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('SEC_B [' + floor(this.x2) + ',' + floor(this.y2) + ']', this.x2 + 6, this.y2 + 4);
    this.timer--;
  }
}

function drawDashedLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, dashLen: number) {
  const d = dist(x1, y1, x2, y2);
  const steps = floor(d / dashLen);
  const stepX = (x2 - x1) / (steps || 1); const stepY = (y2 - y1) / (steps || 1);
  let drawL = true; let x = x1; let y = y1;
  for (let i = 0; i < steps; i++) {
    if (drawL) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + stepX, y + stepY); ctx.stroke(); }
    x += stepX; y += stepY; drawL = !drawL;
  }
}

// ==========================================================
//                   State
// ==========================================================
interface DevBlockState {
  W: number; H: number; cellSize: number; cols: number; rows: number;
  baseGrid: (string | null)[][]; activeGrid: (string | null)[][]; isSevered: boolean[][];
  bgImgData: ImageData | null; stumpOverlay: ImageData | null;
  imgW: number; imgH: number; imgX: number; imgY: number;
  gridStartX: number; stumpGridY: number;
  state: number; totalCanopyPixels: number; removedCanopyPixels: number;
  damagePercentage: number; rotSpreadTimer: number;
  camX: number; camY: number; targetCamX: number; targetCamY: number;
  camZoom: number; targetCamZoom: number; zoomTimer: number;
  isTopDownView: boolean; floaters: FloatingNumber[]; slashes: Slash[];
}

function createState(W: number, H: number, imgData: ImageData | null): DevBlockState {
  const cellSize = 5; const cols = floor(W / cellSize); const rows = floor(H / cellSize);
  const baseGrid: (string | null)[][] = []; const activeGrid: (string | null)[][] = []; const isSevered: boolean[][] = [];
  for (let i = 0; i < cols; i++) { baseGrid[i] = []; activeGrid[i] = []; isSevered[i] = []; for (let j = 0; j < rows; j++) { baseGrid[i][j] = null; activeGrid[i][j] = null; isSevered[i][j] = false; } }
  const s: DevBlockState = {
    W, H, cellSize, cols, rows, baseGrid, activeGrid, isSevered,
    bgImgData: imgData, stumpOverlay: null, imgW: 0, imgH: 0, imgX: 0, imgY: 0,
    gridStartX: 0, stumpGridY: 0, state: 0, totalCanopyPixels: 0,
    removedCanopyPixels: 0, damagePercentage: 0, rotSpreadTimer: 0,
    camX: W / 2, camY: H / 2, targetCamX: W / 2, targetCamY: H / 2,
    camZoom: 1, targetCamZoom: 1, zoomTimer: 0, isTopDownView: false,
    floaters: [], slashes: [],
  };
  if (imgData) buildStumpOverlay(s);
  generateTree(s);
  return s;
}

function buildStumpOverlay(s: DevBlockState) {
  if (!s.bgImgData) return;
  const imageScale = 0.45;
  const imgDrawW = s.W * imageScale;
  const imgDrawH = imgDrawW * (s.bgImgData.height / s.bgImgData.width);
  const stumpPixelSize = 15;
  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.width = imgDrawW; overlayCanvas.height = imgDrawH;
  const octx = overlayCanvas.getContext('2d')!;
  const imgW = s.bgImgData.width; const imgH = s.bgImgData.height;
  const pixels = s.bgImgData.data;
  for (let px = 0; px < imgDrawW; px += stumpPixelSize) {
    for (let py = 0; py < imgDrawH; py += stumpPixelSize) {
      const imgX = floor(map(px + stumpPixelSize / 2, 0, imgDrawW, 0, imgW - 1));
      const imgY = floor(map(py + stumpPixelSize / 2, 0, imgDrawH, 0, imgH - 1));
      const idx = (imgY * imgW + imgX) * 4;
      const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2], a = pixels[idx + 3];
      const brightness = (r + g + b) / 3;
      if (a > 50 && brightness < 240) {
        octx.fillStyle = 'rgba(40,40,40,0.86)';
        octx.fillRect(px, py, stumpPixelSize, stumpPixelSize);
        if ((floor(px / stumpPixelSize) + floor(py / stumpPixelSize)) % 2 === 0 && Math.random() > 0.75) {
          octx.fillStyle = 'rgba(255,255,255,0.55)';
          octx.fillRect(px + 2, py + 2, stumpPixelSize - 4, stumpPixelSize - 4);
        }
      }
    }
  }
  s.stumpOverlay = octx.getImageData(0, 0, imgDrawW, imgDrawH);
  s.imgW = imgDrawW; s.imgH = imgDrawH; s.imgX = (s.W - imgDrawW) / 2; s.imgY = s.H - imgDrawH - 20;
}

function generateTree(s: DevBlockState) {
  s.state = 0; s.totalCanopyPixels = 0; s.removedCanopyPixels = 0;
  s.damagePercentage = 0; s.rotSpreadTimer = 0; s.slashes = []; s.floaters = [];
  for (let i = 0; i < s.cols; i++) for (let j = 0; j < s.rows; j++) { s.baseGrid[i][j] = null; s.isSevered[i][j] = false; }
  const actualStartX = s.W / 2; const actualStartY = s.H * 0.85;
  s.gridStartX = floor(actualStartX / s.cellSize); s.stumpGridY = floor(actualStartY / s.cellSize);
  const trunks = floor(4 + Math.random() * 2);
  for (let i = 0; i < trunks; i++) {
    growPlantBranch(s, s.gridStartX, s.stumpGridY, 130 + Math.random() * 90, -Math.PI / 2 + (Math.random() * 1.2 - 0.6), 5 + Math.random() * 3, CORE_COLOR);
  }
  for (let i = 0; i < s.cols; i++) for (let j = 0; j < s.rows; j++) if (s.baseGrid[i][j] !== null) s.totalCanopyPixels++;
}

function growPlantBranch(s: DevBlockState, x: number, y: number, len: number, angle: number, thick: number, currentColor: string) {
  if (len < 5 || thick < 0.6) return;
  let cx = x; let cy = y;
  if (currentColor === CORE_COLOR && thick < 4.0 && Math.random() < 0.18) currentColor = LEAF_COLORS[floor(Math.random() * LEAF_COLORS.length)];
  for (let i = 0; i < floor(len); i++) {
    markBaseGrid(s, round(cx), round(cy), round(thick), currentColor);
    cx += Math.cos(angle + Math.random() * 0.3 - 0.15); cy += Math.sin(angle + Math.random() * 0.3 - 0.15);
    thick -= thick * 0.015;
    if (Math.random() < 0.05 && thick > 1.2) {
      growPlantBranch(s, cx, cy, len * (0.3 + Math.random() * 0.2), angle + (Math.random() > 0.5 ? 0.8 : -0.8), thick * 0.7, Math.random() < 0.8 ? LEAF_COLORS[floor(Math.random() * LEAF_COLORS.length)] : CORE_COLOR);
    }
  }
}

function markBaseGrid(s: DevBlockState, cx: number, cy: number, radius: number, c: string) {
  for (let i = -radius; i <= radius; i++) {
    for (let j = -radius; j <= radius; j++) {
      if (abs(i) + abs(j) <= radius + 1) {
        const nx = cx + i; const ny = cy + j;
        if (nx >= 0 && nx < s.cols && ny >= 0 && ny < s.rows && s.baseGrid[nx][ny] === null) s.baseGrid[nx][ny] = c;
      }
    }
  }
}

function performInteractiveCut(s: DevBlockState, wx: number, wy: number) {
  const slash = new Slash(wx, wy, Math.random() * 0.8 - 0.4, 120 + Math.random() * 80);
  s.slashes.push(slash);
  s.targetCamX = wx; s.targetCamY = wy; s.targetCamZoom = 1.6; s.zoomTimer = 45;
  let pixelsCutThisTime = 0;
  for (let i = 0; i < s.cols; i++) {
    for (let j = 0; j < s.rows; j++) {
      if (s.baseGrid[i][j] !== null && !s.isSevered[i][j] && s.baseGrid[i][j] !== PHANTOM_COLOR) {
        const px = i * s.cellSize; const py = j * s.cellSize;
        if (px >= slash.x1 && px <= slash.x2) {
          const lineY = slash.y1 + (px - slash.x1) * (slash.y2 - slash.y1) / (slash.x2 - slash.x1);
          if (py < lineY) { s.isSevered[i][j] = true; s.removedCanopyPixels++; pixelsCutThisTime++; }
          else if (py >= lineY && py < lineY + 15 && Math.random() < 0.1) { growWeakShoots(s, i, j, 30 + Math.random() * 30, Math.random() * (Math.PI + 0.4) - 0.2, LEAF_COLORS[floor(Math.random() * LEAF_COLORS.length)]); }
        }
      }
    }
  }
  if (s.totalCanopyPixels > 0 && pixelsCutThisTime > 0) {
    const deltaPercent = (pixelsCutThisTime / s.totalCanopyPixels) * 100.0;
    s.damagePercentage += deltaPercent;
    s.floaters.push(new FloatingNumber(wx, wy - 30, deltaPercent, false));
  }
  if (s.damagePercentage >= 50.0 && s.state === 1) {
    s.state = 2;
    for (let i = 0; i < s.cols; i++) {
      for (let j = 0; j < s.rows; j++) {
        if (s.baseGrid[i][j] !== null && !s.isSevered[i][j] && s.baseGrid[i][j] !== PHANTOM_COLOR) {
          if (j > 0 && s.baseGrid[i][j - 1] === null && Math.random() < 0.3) s.baseGrid[i][j] = ROT_COLOR;
        }
      }
    }
  }
}

function growWeakShoots(s: DevBlockState, cx: number, cy: number, len: number, angle: number, c: string) {
  let thick = 1.5; let x = cx; let y = cy;
  for (let i = 0; i < len; i++) {
    markBaseGrid(s, round(x), round(y), round(thick), c);
    x += Math.cos(angle + Math.random() * 1.8 - 0.9); y += Math.sin(angle + Math.random() * 1.8 - 0.9);
    thick -= 0.05; if (thick <= 0) break;
  }
}

function applyPhysicsAndViolence(s: DevBlockState) {
  if (s.state === 2 || s.state === 3) s.rotSpreadTimer++;
  if (s.state === 2 && s.rotSpreadTimer > 90) s.state = 3;
  for (let j = s.rows - 2; j >= 0; j--) {
    for (let i = 0; i < s.cols; i++) {
      const c = s.baseGrid[i][j]; if (c === null) continue;
      if (s.isSevered[i][j]) {
        const nj = min(j + floor(Math.random() * 3 + 1), s.rows - 1);
        if (Math.random() < 0.003) s.floaters.push(new FloatingNumber(i * s.cellSize, j * s.cellSize, Math.random() * 0.09 + 0.01, true));
        if (s.baseGrid[i][nj] === null) { s.baseGrid[i][nj] = c; s.isSevered[i][nj] = true; s.baseGrid[i][j] = null; s.isSevered[i][j] = false; }
        else { s.isSevered[i][j] = false; s.baseGrid[i][j] = PHANTOM_COLOR; }
      }
      if ((s.state === 2 || s.state === 3) && c === ROT_COLOR) {
        if (j < s.rows - 1 && s.baseGrid[i][j + 1] !== null && s.baseGrid[i][j + 1] !== PHANTOM_COLOR && Math.random() < 0.25) s.baseGrid[i][j + 1] = ROT_COLOR;
        const dir = Math.random() < 0.5 ? -1 : 1;
        if (i + dir >= 0 && i + dir < s.cols && s.baseGrid[i + dir][j] !== null && s.baseGrid[i + dir][j] !== PHANTOM_COLOR && Math.random() < 0.05) s.baseGrid[i + dir][j] = ROT_COLOR;
        if (s.rotSpreadTimer > 150 && Math.random() < 0.08) s.baseGrid[i][j] = null;
      }
      if (s.state === 3 && !s.isSevered[i][j] && c !== PHANTOM_COLOR && c !== CORE_COLOR && c !== ROT_COLOR && Math.random() < 0.1) s.isSevered[i][j] = true;
      if (c === PHANTOM_COLOR && !s.isSevered[i][j] && Math.random() < 0.05) s.baseGrid[i][j] = null;
    }
  }
}

function updateActiveGrid(s: DevBlockState) {
  for (let i = 0; i < s.cols; i++) {
    for (let j = 0; j < s.rows; j++) {
      s.activeGrid[i][j] = null; const c = s.baseGrid[i][j];
      if (c !== null) {
        s.activeGrid[i][j] = c;
        if (c !== ROT_COLOR && !s.isSevered[i][j] && c !== PHANTOM_COLOR && Math.random() < 0.1) {
          s.activeGrid[i][j] = null;
          const nx = i + round(Math.random() * 4 - 2); const ny = j + round(Math.random() * 4 - 2);
          if (nx >= 0 && nx < s.cols && ny >= 0 && ny < s.rows) s.activeGrid[nx][ny] = c;
        }
      }
    }
  }
}

function renderArtifacts(ctx: CanvasRenderingContext2D, s: DevBlockState) {
  for (let i = 0; i < s.cols; i++) {
    for (let j = 0; j < s.rows; j++) {
      const c = s.activeGrid[i][j]; if (c === null) continue;
      ctx.fillStyle = c; ctx.fillRect(i * s.cellSize, j * s.cellSize, s.cellSize, s.cellSize);
      if (c !== CORE_COLOR && c !== ROT_COLOR && c !== PHANTOM_COLOR && !s.isSevered[i][j] && (i + j) % 2 === 0) {
        ctx.fillStyle = '#fff'; if (Math.random() > 0.15) ctx.fillRect(i * s.cellSize + 1, j * s.cellSize + 1, s.cellSize - 2, s.cellSize - 2);
      }
    }
  }
}

function renderUnifiedTopDownView(ctx: CanvasRenderingContext2D, s: DevBlockState) {
  ctx.fillStyle = '#505050'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1E1E1E'; ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < s.cols; i++) {
    for (let j = 0; j < s.rows; j++) {
      const c = s.activeGrid[i][j]; if (c === null) continue;
      const dy = max(0, s.stumpGridY - j); const dx = i - s.gridStartX;
      const radius = dy * s.cellSize * 0.7;
      const angle = -Math.PI / 2 + (dx * 0.08) + (Math.sin(i * 0.5) * Math.cos(j * 0.5) * 0.5 - 0.25);
      const tx = Math.cos(angle) * radius; const ty = Math.sin(angle) * radius;
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(angle); ctx.fillStyle = c; ctx.fillRect(0, 0, s.cellSize, s.cellSize);
      if (c !== CORE_COLOR && c !== ROT_COLOR && c !== PHANTOM_COLOR && !s.isSevered[i][j]) {
        if ((i + j) % 2 === 0) { ctx.fillStyle = '#fff'; if (Math.random() > 0.15) ctx.fillRect(1, 1, s.cellSize - 2, s.cellSize - 2); }
      }
      ctx.restore();
    }
  }
}

function drawPosterText(ctx: CanvasRenderingContext2D, s: DevBlockState) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#1E1E1E'; ctx.font = '45px "PingFang SC", sans-serif';
  ctx.fillText('Arrest of', 30, 45); ctx.fillText('Developmental', 30, 95); ctx.fillText('Chronology', 30, 145);
  ctx.fillStyle = '#787878'; ctx.font = '18px "PingFang SC", sans-serif';
  ctx.fillText('Dev. Temporal Blockage / Topological Monitoring', 30, 205);
  const dataY = 270; ctx.fillStyle = '#505050'; ctx.font = '14px "PingFang SC", sans-serif';
  ctx.fillText('Severity of Topping / Canopy Removed:', 30, dataY);
  ctx.fillText('修剪严重度 / 树冠移除占比 :', 30, dataY + 20);
  const percentY = dataY + 45;
  if (s.damagePercentage >= 50.0) {
    ctx.fillStyle = CUT_COLOR; ctx.font = '30px "PingFang SC", sans-serif';
    ctx.fillText(nf(s.damagePercentage, 1, 1) + '% [ CRITICAL / 临界 ]', 30, percentY);
    ctx.fillStyle = ROT_COLOR; ctx.font = '13px "PingFang SC", sans-serif';
    ctx.fillText('SYSTEM WARNING / 系统警告 :', 30, percentY + 45);
    ctx.fillText('- >= 50% Canopy loss threshold reached (已突破50%衰退阈值)', 30, percentY + 65);
    ctx.fillText('- Massive decay spreading (大面积腐朽蔓延中)', 30, percentY + 82);
    ctx.fillText('- Structural collapse imminent (结构性崩溃在即)', 30, percentY + 99);
  } else {
    ctx.fillStyle = s.damagePercentage > 40.0 ? '#c86400' : '#1E1E1E'; ctx.font = '30px "PingFang SC", sans-serif';
    ctx.fillText(nf(s.damagePercentage, 1, 1) + '%', 30, percentY);
    ctx.fillStyle = '#787878'; ctx.font = '13px "PingFang SC", sans-serif';
    ctx.fillText('Threshold to Severe Decay (重度腐朽阈值界限) : 50.0%', 30, percentY + 45);
  }
  const logY = s.H - 150;
  ctx.fillStyle = s.isTopDownView ? CUT_COLOR : '#646464'; ctx.font = '13px "PingFang SC", sans-serif';
  const enInst = 'INTERACTION LOGIC:\n[Left Click] Prune branches in side view\n[Hold SPACE] ' + (s.isTopDownView ? '>>> TOP-DOWN DATA TOPOLOGY ACTIVE <<<' : 'View Top-Down Data Topology');
  const cnInst = '交互操作逻辑 :\n[左键点击] 在侧视图中进行裁切干预\n[长按空格] ' + (s.isTopDownView ? '>>> 俯视数据拓扑已激活 <<<' : '切换至俯视数据拓扑层');
  const lines = (enInst + '\n\n' + cnInst).split('\n');
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 30, logY + i * 18);
}

function drawTechCursor(ctx: CanvasRenderingContext2D, s: DevBlockState, mouseX: number, mouseY: number) {
  if (s.isTopDownView) return;
  ctx.strokeStyle = 'rgba(180,180,200,0.59)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(mouseX, 0); ctx.lineTo(mouseX, s.H); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, mouseY); ctx.lineTo(s.W, mouseY); ctx.stroke();
  ctx.fillStyle = '#787878'; ctx.font = '11px "PingFang SC", sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  const worldX = (mouseX - s.W / 2) / s.camZoom + s.camX;
  const worldY = (mouseY - s.H / 2) / s.camZoom + s.camY;
  ctx.fillText(nf(worldX, 1, 1) + ', ' + nf(worldY, 1, 1) + ' cm', mouseX + 6, mouseY - 4);
}

function drawScene(ctx: CanvasRenderingContext2D, s: DevBlockState, mouseX: number, mouseY: number) {
  const { W, H } = s;
  ctx.fillStyle = '#fcfdff'; ctx.fillRect(0, 0, W, H);
  // Background grid
  ctx.strokeStyle = '#dcdce6'; ctx.lineWidth = 1;
  for (let i = 0; i < W; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
  for (let i = 0; i < H; i += 40) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); }
  // Background blocks
  const rng = (seed: number) => { const x = Math.sin(seed) * 10000; return x - floor(x); };
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = BG_BLOCK_COLORS[i % 2];
    ctx.fillRect(rng(i * 100) * W * 0.4 + W * 0.1, rng(i * 200) * H * 0.4 + H * 0.2, rng(i * 300) * 200 + 300, rng(i * 400) * 200 + 400);
  }
  applyPhysicsAndViolence(s); updateActiveGrid(s);
  if (s.zoomTimer > 0 && !s.isTopDownView) s.zoomTimer--;
  else if (!s.isTopDownView) { s.targetCamX = W / 2; s.targetCamY = H / 2; s.targetCamZoom = 1.0; }
  s.camX = lerp(s.camX, s.targetCamX, 0.1); s.camY = lerp(s.camY, s.targetCamY, 0.1); s.camZoom = lerp(s.camZoom, s.targetCamZoom, 0.1);
  ctx.save();
  if (s.isTopDownView) {
    ctx.translate(W / 2, H / 2);
    renderUnifiedTopDownView(ctx, s);
  } else {
    ctx.translate(W / 2, H / 2); ctx.scale(s.camZoom, s.camZoom); ctx.translate(-s.camX, -s.camY);
    // Background image with multiply blend
    if (s.bgImgData && s.stumpOverlay) {
      const overlayCanvas = document.createElement('canvas');
      overlayCanvas.width = s.imgW; overlayCanvas.height = s.imgH;
      const octx = overlayCanvas.getContext('2d')!;
      // Draw grayscale bg
      octx.putImageData(s.bgImgData, 0, 0);
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(overlayCanvas, s.imgX, s.imgY, s.imgW, s.imgH);
      // Draw stump overlay
      const stumpCanvas = document.createElement('canvas');
      stumpCanvas.width = s.imgW; stumpCanvas.height = s.imgH;
      const sctx = stumpCanvas.getContext('2d')!;
      sctx.putImageData(s.stumpOverlay, 0, 0);
      ctx.drawImage(stumpCanvas, s.imgX, s.imgY, s.imgW, s.imgH);
      ctx.globalCompositeOperation = 'source-over';
    }
    renderArtifacts(ctx, s);
    for (let i = s.slashes.length - 1; i >= 0; i--) {
      s.slashes[i].drawSlash(ctx);
      if (s.slashes[i].timer <= 0) s.slashes.splice(i, 1);
    }
  }
  for (let i = s.floaters.length - 1; i >= 0; i--) {
    s.floaters[i].draw(ctx);
    if (s.floaters[i].life <= 0) s.floaters.splice(i, 1);
  }
  ctx.restore();
  drawPosterText(ctx, s);
  drawTechCursor(ctx, s, mouseX, mouseY);
}

// ==========================================================
//                   React Component
// ==========================================================
interface Props { onBack: () => void; }

export default function DevBlockCanvas({ onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<DevBlockState | null>(null);
  const animRef = useRef(0); const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const parent = canvas.parentElement; if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const W = parent.clientWidth; const H = parent.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctxRaw = canvas.getContext('2d'); if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw; ctx.scale(dpr, dpr);

    // Load tree-stump.png and convert to ImageData
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = img.width; tempCanvas.height = img.height;
      const tctx = tempCanvas.getContext('2d')!;
      tctx.drawImage(img, 0, 0);
      // Convert to grayscale
      const imgData = tctx.getImageData(0, 0, img.width, img.height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
        data[i] = gray; data[i + 1] = gray; data[i + 2] = gray;
      }
      tctx.putImageData(imgData, 0, 0);
      const grayImgData = tctx.getImageData(0, 0, img.width, img.height);
      stateRef.current = createState(W, H, grayImgData);
    };
    img.src = '/images/tree-stump.png';
    // Fallback if image doesn't load
    if (!img.complete) {
      setTimeout(() => { if (!stateRef.current) stateRef.current = createState(W, H, null); }, 500);
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = (e.clientX - rect.left) * (W / rect.width);
      mouseRef.current.y = (e.clientY - rect.top) * (H / rect.height);
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (!stateRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width);
      const my = (e.clientY - rect.top) * (H / rect.height);
      const s = stateRef.current;
      if (s.isTopDownView) return;
      if (s.state === 3 && s.rotSpreadTimer > 200) { generateTree(s); return; }
      if (s.state === 0 || s.state === 1) {
        s.state = 1;
        const worldX = (mx - W / 2) / s.camZoom + s.camX;
        const worldY = (my - H / 2) / s.camZoom + s.camY;
        performInteractiveCut(s, worldX, worldY);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); if (stateRef.current) stateRef.current.isTopDownView = true; } };
    const handleKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') { if (stateRef.current) stateRef.current.isTopDownView = false; } };
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    function animate() {
      animRef.current = requestAnimationFrame(animate);
      if (stateRef.current) drawScene(ctx, stateRef.current, mouseRef.current.x, mouseRef.current.y);
    }
    animate();
    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#fcfdff' }}>
      <div style={{ width: '70%', height: '100%', position: 'relative' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }} />
      </div>
      <div style={{ width: '30%', height: '100%', overflowY: 'auto', background: '#ebebeb', borderLeft: '1px solid rgba(0,0,0,0.12)', padding: '32px 24px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a0a0a0', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '24px', padding: 0, fontFamily: 'inherit' }}>
          <span>&#8592;</span> Back / 返回
        </button>
        <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>Controls / 操控</div>
        <div style={{ fontSize: '12px', lineHeight: 2, color: '#000', fontFamily: 'monospace' }}>
          <div>[左键点击] 裁切树冠，移除生物量</div>
          <div>[长按空格] 俯视数据拓扑</div>
          <div>超过50%树冠移除将触发不可逆腐朽</div>
        </div>
        <div style={{ marginTop: '32px', fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.04em', lineHeight: 1.6 }}>
          本作品通过生成艺术与精密交互，构建了一个脆弱的"树冠-树干"数字拓扑结构。体验者化身为拥有城市规划视角的"管理者"，可以通过鼠标在画面中进行冷酷的切割。
        </div>
      </div>
    </div>
  );
}
