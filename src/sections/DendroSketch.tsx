import { useEffect, useRef, useCallback } from 'react';
import { noise, noiseSeed } from '@/lib/noise';

interface Vec2 {
  x: number;
  y: number;
}

interface PathData {
  points: Vec2[];
  numLines: number;
  strokeWeight: number;
  waveIntensity: number;
  bandWidth: number;
}

interface StopPoint {
  pos: Vec2;
  normal: Vec2;
  number: number;
}

interface Annotation {
  x: number;
  y: number;
  label: string;
}

interface GuideLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface DendroConfig {
  bandWidth: number;
  waveIntensity: number;
  numLines: number;
  strokeWeight: number;
}

// Restored from original Processing HSB palette - high saturation colors
const WARM_PALETTE = [
  '#B25323', '#E5445F', '#CC3214', '#3D9CCC', '#47B247',
  '#D88C41', '#CC66CC', '#99BF4C', '#D4A574', '#E8705A',
  '#5ABF89', '#7EB8DA', '#E5C864', '#C4785C', '#8AB85C',
  '#E5916E', '#4DAF7C', '#B8A0D4', '#D4A040', '#6EB8A0',
  '#E06040', '#5090C8', '#90B840', '#D87820', '#C85870',
];

export function useDendroSketch(canvasRef: React.RefObject<HTMLCanvasElement | null>, configRef: React.RefObject<DendroConfig>) {
  const stateRef = useRef({
    paths: [] as PathData[],
    currentPathIndex: 0,
    annotations: [] as Annotation[],
    stopPoints: [] as StopPoint[],
    guideLines: [] as GuideLine[],
    emitters: [] as Vec2[],
    isGrowing: false,
    lastDir: { x: 0, y: -1 },
    noiseOffset: 0,
    frameCount: 0,
    keysPressed: new Set<string>(),
    animFrame: 0,
    width: 0,
    height: 0,
    prevBuilding: false,
    spaceWasPressed: false,
    normalsCache: new Map<number, Vec2[]>(),
  });

  const init = useCallback(() => {
    const s = stateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    s.width = canvas.width;
    s.height = canvas.height;

    noiseSeed(Math.floor(Math.random() * 10000));

    s.paths = [];
    s.annotations = [];
    s.stopPoints = [];
    s.emitters = [];
    s.normalsCache = new Map();

    const startX = s.width / 2;
    const startY = s.height / 2;
    const cfg = configRef.current || {
      bandWidth: 100,
      waveIntensity: 0.5,
      numLines: 30,
      strokeWeight: 1.2,
    };

    s.paths.push({
      points: [{ x: startX, y: startY }],
      numLines: cfg.numLines,
      strokeWeight: cfg.strokeWeight,
      waveIntensity: cfg.waveIntensity,
      bandWidth: cfg.bandWidth,
    });
    s.currentPathIndex = 0;

    s.guideLines = [];
    const numGuideLines = 12;
    for (let i = 0; i < numGuideLines; i++) {
      if (Math.random() < 0.5) {
        const y = Math.random() * (s.height - 100) + 50;
        s.guideLines.push({ x1: 0, y1: y, x2: s.width, y2: y });
      } else {
        const x = Math.random() * (s.width - 100) + 50;
        s.guideLines.push({ x1: x, y1: 0, x2: x, y2: s.height });
      }
    }

    s.lastDir = { x: Math.random() - 0.5, y: Math.random() - 0.5 };
    const len = Math.sqrt(s.lastDir.x ** 2 + s.lastDir.y ** 2);
    s.lastDir.x /= len;
    s.lastDir.y /= len;
  }, [canvasRef, configRef]);

  const randomDirection = useCallback((): Vec2 => {
    const angle = Math.random() * Math.PI * 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  }, []);

  const recordStopPoint = useCallback((pathPoints: Vec2[]) => {
    const s = stateRef.current;
    if (pathPoints.length < 2) return;
    const p = pathPoints[pathPoints.length - 1];
    const prev = pathPoints[pathPoints.length - 2];
    const dx = p.x - prev.x;
    const dy = p.y - prev.y;
    const mag = Math.sqrt(dx * dx + dy * dy);
    if (mag === 0) return;
    const normal = { x: -dy / mag, y: dx / mag };
    const num = 0.4 + Math.random() * 1.4;
    s.stopPoints.push({ pos: { ...p }, normal, number: num });
  }, []);

  const generateAnnotationText = useCallback((): string => {
    const r = Math.random();
    if (r < 0.25) {
      const scars = ['Fire Scar', 'Frost Ring', 'Lightning Strike', 'Resin Pocket', 'Wood Decay'];
      return scars[Math.floor(Math.random() * scars.length)];
    } else if (r < 0.55) {
      const climates = ['Severe Drought', 'Flood Event', 'Volcanic Winter', 'Abrupt Warming'];
      return climates[Math.floor(Math.random() * climates.length)] + ' ' + Math.floor(Math.random() * 310 + 1700);
    } else if (r < 0.8) {
      const anomalies = ['False Ring', 'Missing Ring', 'Reaction Wood', 'High Density Latewood'];
      return anomalies[Math.floor(Math.random() * anomalies.length)];
    } else {
      return 'Core Sample #' + String(Math.floor(Math.random() * 998 + 1)).padStart(3, '0');
    }
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const s = stateRef.current;
    const cfg = configRef.current;
    if (!canvas || !cfg) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    const dpr = Math.min(window.devicePixelRatio, 2);
    ctx.scale(dpr, dpr);
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;

    // Background
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(0, 0, cssW, cssH);

    s.frameCount++;

    // Guide lines
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 0.8;
    for (const g of s.guideLines) {
      ctx.beginPath();
      ctx.moveTo(g.x1 / dpr, g.y1 / dpr);
      ctx.lineTo(g.x2 / dpr, g.y2 / dpr);
      ctx.stroke();
    }

    // Handle keyboard growth
    const currentPath = s.paths[s.currentPathIndex];
    if (currentPath) {
      const cfg = configRef.current!;
      currentPath.numLines = cfg.numLines;
      currentPath.strokeWeight = cfg.strokeWeight;
      currentPath.waveIntensity = cfg.waveIntensity;
      currentPath.bandWidth = cfg.bandWidth;

      let dir: Vec2 | null = null;
      if (s.keysPressed.has('ArrowUp')) dir = { x: 0, y: -1 };
      else if (s.keysPressed.has('ArrowDown')) dir = { x: 0, y: 1 };
      else if (s.keysPressed.has('ArrowLeft')) dir = { x: -1, y: 0 };
      else if (s.keysPressed.has('ArrowRight')) dir = { x: 1, y: 0 };

      if (dir) {
        s.isGrowing = true;
        const mag = Math.sqrt(dir.x * dir.x + dir.y * dir.y);
        dir.x /= mag;
        dir.y /= mag;

        // Blend with last direction
        dir.x = dir.x * 0.6 + s.lastDir.x * 0.4;
        dir.y = dir.y * 0.6 + s.lastDir.y * 0.4;
        const blendMag = Math.sqrt(dir.x * dir.x + dir.y * dir.y);
        dir.x /= blendMag;
        dir.y /= blendMag;

        // Noise perturbation
        const noiseVal = noise(s.noiseOffset, s.frameCount * 0.02);
        const angleNoise = (noiseVal - 0.5) * Math.PI;
        const noisyDir = {
          x: dir.x + Math.cos(angleNoise) * 0.5,
          y: dir.y + Math.sin(angleNoise) * 0.5,
        };
        const nm = Math.sqrt(noisyDir.x * noisyDir.x + noisyDir.y * noisyDir.y);
        noisyDir.x /= nm;
        noisyDir.y /= nm;

        const stepRand = 0.8 + Math.random() * 0.4;
        const last = currentPath.points[currentPath.points.length - 1];
        const stepSize = 3 * stepRand * dpr;
        const newP = {
          x: Math.max(20 * dpr, Math.min(s.width - 20 * dpr, last.x + noisyDir.x * stepSize)),
          y: Math.max(20 * dpr, Math.min(s.height - 20 * dpr, last.y + noisyDir.y * stepSize)),
        };
        currentPath.points.push(newP);
        s.noiseOffset += 0.05 + Math.random() * 0.1;
        s.lastDir = { ...noisyDir };
      } else {
        if (s.isGrowing) {
          s.isGrowing = false;
        }
      }

      // Space key handling
      if (s.keysPressed.has('Space') && !s.spaceWasPressed) {
        if (currentPath.points.length > 0) {
          recordStopPoint(currentPath.points);
        }
        s.spaceWasPressed = true;
      }
      if (!s.keysPressed.has('Space')) {
        s.spaceWasPressed = false;
      }
    }

    // Draw all paths
    for (let pi = 0; pi < s.paths.length; pi++) {
      const pd = s.paths[pi];
      if (pd.points.length < 2) continue;
      drawBandFromPath(ctx, pd.points, pd.bandWidth, pd.numLines, pi, pd.strokeWeight, pd.waveIntensity, s.frameCount, dpr);
    }

    // Draw skeleton lines
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 0.6;
    for (const pd of s.paths) {
      if (pd.points.length < 2) continue;
      ctx.beginPath();
      for (let i = 0; i < pd.points.length; i++) {
        const p = pd.points[i];
        if (i === 0) ctx.moveTo(p.x / dpr, p.y / dpr);
        else ctx.lineTo(p.x / dpr, p.y / dpr);
      }
      ctx.stroke();
    }

    // Draw start dots
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    for (const pd of s.paths) {
      if (pd.points.length > 0) {
        const p = pd.points[0];
        ctx.beginPath();
        ctx.arc(p.x / dpr, p.y / dpr, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw stop points (RWI)
    drawStopPoints(ctx, s.stopPoints, s.paths[0]?.bandWidth || 100, dpr);

    // Draw annotations
    for (const a of s.annotations) {
      drawAnnotation(ctx, a.x / dpr, a.y / dpr, a.label, cssW);
    }

    // Draw emitters
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 0.8;
    const maxRayLength = Math.sqrt(cssW * cssW + cssH * cssH) / 2;
    for (const emitter of s.emitters) {
      const numRays = Math.floor(Math.random() * 3) + 2;
      for (let i = 0; i < numRays; i++) {
        const angle = Math.random() * Math.PI * 2;
        const length = 30 + Math.random() * (maxRayLength - 30);
        ctx.beginPath();
        ctx.moveTo(emitter.x / dpr, emitter.y / dpr);
        ctx.lineTo(
          emitter.x / dpr + Math.cos(angle) * length,
          emitter.y / dpr + Math.sin(angle) * length
        );
        ctx.stroke();
      }
    }

    ctx.restore();

    s.animFrame = requestAnimationFrame(draw);
  }, [canvasRef, configRef, recordStopPoint]);

  function drawBandFromPath(
    ctx: CanvasRenderingContext2D,
    path: Vec2[],
    bandWidth: number,
    numLines: number,
    pathIndex: number,
    weight: number,
    intensity: number,
    frameCount: number,
    dpr: number
  ) {
    if (path.length < 2) return;

    const timeFactor = frameCount * 0.01 + pathIndex * 0.1;
    const noiseStrength = 20;
    const jitter = 0.5;

    // Precompute normals
    const normals: Vec2[] = [];
    normals.push({ x: 0, y: 0 });
    for (let i = 1; i < path.length; i++) {
      const p1 = path[i - 1];
      const p2 = path[i];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const mag = Math.sqrt(dx * dx + dy * dy);
      if (mag > 0) {
        normals.push({ x: -dy / mag, y: dx / mag });
      } else {
        normals.push({ x: 0, y: 0 });
      }
    }

    for (let j = 0; j < numLines; j++) {
      const color = WARM_PALETTE[j % WARM_PALETTE.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.globalAlpha = 0.7;

      const offset = ((j / (numLines - 1)) - 0.5) * bandWidth;

      ctx.beginPath();
      for (let i = 1; i < path.length; i++) {
        const p = path[i];
        const n = normals[i];

        const baseNoise = noise(i * 0.02, j * 0.1 + timeFactor);
        const displacement = (baseNoise - 0.5) * 2 * noiseStrength * 3 * intensity;
        const totalOffset = offset + displacement;

        const finalX = p.x + n.x * totalOffset + (Math.random() - 0.5) * jitter * 2;
        const finalY = p.y + n.y * totalOffset + (Math.random() - 0.5) * jitter * 2;

        if (i === 1) {
          ctx.moveTo(finalX / dpr, finalY / dpr);
        } else {
          ctx.lineTo(finalX / dpr, finalY / dpr);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawStopPoints(ctx: CanvasRenderingContext2D, stopPoints: StopPoint[], bandWidth: number, dpr: number) {
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 0.5;
    ctx.font = '11px Inter, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lineLen = bandWidth * 1.2;
    for (const sp of stopPoints) {
      const p = sp.pos;
      const n = sp.normal;
      const p1x = p.x + n.x * lineLen / 2;
      const p1y = p.y + n.y * lineLen / 2;
      const p2x = p.x - n.x * lineLen / 2;
      const p2y = p.y - n.y * lineLen / 2;

      ctx.beginPath();
      ctx.moveTo(p1x / dpr, p1y / dpr);
      ctx.lineTo(p2x / dpr, p2y / dpr);
      ctx.stroke();

      const numStr = 'RWI ' + sp.number.toFixed(2);
      const textX = (p.x + n.x * (lineLen / 2 + 15)) / dpr;
      const textY = (p.y + n.y * (lineLen / 2 + 15)) / dpr;
      ctx.fillText(numStr, textX, textY);

      // Draw dot
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.beginPath();
      ctx.arc(p.x / dpr, p.y / dpr, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
    }
  }

  function drawAnnotation(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, cssW: number) {
    // Red dot
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = '#8B4513';
    ctx.font = '11px Inter, sans-serif';
    if (x > cssW - 150) {
      ctx.textAlign = 'right';
      ctx.fillText(label, x - 10, y);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 10, y);
    }
    ctx.textAlign = 'start';
  }

  // Mouse handlers
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const s = stateRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio, 2);
    const mx = (e.clientX - rect.left) * dpr;
    const my = (e.clientY - rect.top) * dpr;

    if (e.button === 2) {
      // Right click: toggle annotation
      e.preventDefault();
      const hitRadius = 20 * dpr;
      let removed = false;
      for (let i = s.annotations.length - 1; i >= 0; i--) {
        const a = s.annotations[i];
        const dx = mx - a.x;
        const dy = my - a.y;
        if (Math.sqrt(dx * dx + dy * dy) < hitRadius) {
          s.annotations.splice(i, 1);
          removed = true;
          break;
        }
      }
      if (!removed) {
        s.annotations.push({ x: mx, y: my, label: generateAnnotationText() });
      }
    } else if (e.button === 0) {
      // Left click: new specimen
      const cfg = configRef.current;
      if (!cfg) return;
      s.paths.push({
        points: [{ x: mx, y: my }],
        numLines: cfg.numLines,
        strokeWeight: cfg.strokeWeight,
        waveIntensity: cfg.waveIntensity,
        bandWidth: cfg.bandWidth,
      });
      s.currentPathIndex = s.paths.length - 1;
      s.emitters.push({ x: mx, y: my });
      s.lastDir = randomDirection();
      s.isGrowing = false;
      s.prevBuilding = false;
      s.spaceWasPressed = false;
    }
  }, [canvasRef, configRef, generateAnnotationText, randomDirection]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      s.keysPressed.add(e.code);

      // Don't interfere with control panel
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keysPressed.delete(e.code);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const start = useCallback(() => {
    init();
    stateRef.current.animFrame = requestAnimationFrame(draw);
  }, [init, draw]);

  const stop = useCallback(() => {
    cancelAnimationFrame(stateRef.current.animFrame);
  }, []);

  return { start, stop, handleMouseDown, handleContextMenu, stateRef };
}
