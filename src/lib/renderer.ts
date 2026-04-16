import type { CelestialBody, SimulationState } from '../types';

export interface RenderOptions {
  offsetX: number;
  offsetY: number;
  zoom: number;
}

interface StarParticle {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

let starField: StarParticle[] = [];
let lastCanvasW = 0;
let lastCanvasH = 0;

function initStarField(width: number, height: number): void {
  starField = [];
  for (let i = 0; i < 200; i++) {
    starField.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.3,
      alpha: Math.random() * 0.7 + 0.2,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      twinklePhase: Math.random() * Math.PI * 2,
    });
  }
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number
): void {
  // Re-init star field if canvas resized
  if (width !== lastCanvasW || height !== lastCanvasH) {
    initStarField(width, height);
    lastCanvasW = width;
    lastCanvasH = height;
  }

  // Deep space gradient
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height)
  );
  gradient.addColorStop(0, '#0A0A1E');
  gradient.addColorStop(0.5, '#060614');
  gradient.addColorStop(1, '#030308');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Twinkling stars
  for (const star of starField) {
    const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * twinkle})`;
    ctx.fill();
  }
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  offsetX: number,
  offsetY: number,
  zoom: number
): void {
  const gridSize = 100 * zoom;
  if (gridSize < 20) return;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;

  const startX = ((offsetX % gridSize) + gridSize) % gridSize;
  const startY = ((offsetY % gridSize) + gridSize) % gridSize;

  for (let x = startX; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = startY; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

export function worldToScreen(
  wx: number,
  wy: number,
  offsetX: number,
  offsetY: number,
  zoom: number
): [number, number] {
  return [(wx + offsetX) * zoom, (wy + offsetY) * zoom];
}

export function screenToWorld(
  sx: number,
  sy: number,
  offsetX: number,
  offsetY: number,
  zoom: number
): [number, number] {
  return [sx / zoom - offsetX, sy / zoom - offsetY];
}

export function drawTrail(
  ctx: CanvasRenderingContext2D,
  body: CelestialBody,
  options: RenderOptions
): void {
  if (body.trail.length < 2) return;

  const { offsetX, offsetY, zoom } = options;

  ctx.beginPath();
  const [sx0, sy0] = worldToScreen(body.trail[0].x, body.trail[0].y, offsetX, offsetY, zoom);
  ctx.moveTo(sx0, sy0);

  for (let i = 1; i < body.trail.length; i++) {
    const [sx, sy] = worldToScreen(body.trail[i].x, body.trail[i].y, offsetX, offsetY, zoom);
    ctx.lineTo(sx, sy);
  }

  ctx.strokeStyle = body.glowColor;
  ctx.lineWidth = Math.max(0.5, 1.5 * zoom);
  ctx.globalAlpha = 0.4;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawBody(
  ctx: CanvasRenderingContext2D,
  body: CelestialBody,
  options: RenderOptions,
  isSelected: boolean,
  time: number
): void {
  const { offsetX, offsetY, zoom } = options;
  const [sx, sy] = worldToScreen(body.x, body.y, offsetX, offsetY, zoom);
  const r = Math.max(2, body.radius * zoom);

  // Outer glow
  const glowRadius = r * (body.type === 'black-hole' ? 3 : 2.5);
  if (body.type !== 'black-hole') {
    const glowGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowRadius);
    glowGrad.addColorStop(0, `${body.glowColor}80`);
    glowGrad.addColorStop(0.4, `${body.glowColor}30`);
    glowGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, glowRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Black hole accretion disk effect
  if (body.type === 'black-hole') {
    const diskR = r * 2.8;
    const diskGrad = ctx.createRadialGradient(sx, sy, r * 0.8, sx, sy, diskR);
    diskGrad.addColorStop(0, '#8B00FF40');
    diskGrad.addColorStop(0.3, '#6A0DAD60');
    diskGrad.addColorStop(0.6, '#4B0082AA');
    diskGrad.addColorStop(0.8, '#2A004A80');
    diskGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, diskR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Neutron star pulse
  if (body.type === 'neutron-star') {
    const pulse = Math.sin(time * 0.08 + body.age * 0.1) * 0.5 + 0.5;
    const pulseGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 4);
    pulseGrad.addColorStop(0, `rgba(200, 210, 255, ${0.3 * pulse})`);
    pulseGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = pulseGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, r * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main body gradient
  const bodyGrad = ctx.createRadialGradient(
    sx - r * 0.3, sy - r * 0.3, 0,
    sx, sy, r
  );

  if (body.type === 'black-hole') {
    bodyGrad.addColorStop(0, '#1A0A2E');
    bodyGrad.addColorStop(0.5, '#0D0520');
    bodyGrad.addColorStop(1, '#050010');
  } else {
    bodyGrad.addColorStop(0, lightenColor(body.color, 40));
    bodyGrad.addColorStop(0.6, body.color);
    bodyGrad.addColorStop(1, darkenColor(body.color, 30));
  }

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();

  // Star surface shimmer
  if (body.type === 'star' || body.type === 'neutron-star') {
    const shimmerAlpha = Math.sin(time * 0.05 + body.age * 0.02) * 0.15 + 0.1;
    ctx.fillStyle = `rgba(255, 255, 255, ${shimmerAlpha})`;
    ctx.beginPath();
    ctx.arc(sx - r * 0.2, sy - r * 0.3, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Selection ring
  if (isSelected) {
    const pulse = Math.sin(time * 0.1) * 0.3 + 0.7;
    ctx.strokeStyle = `rgba(255, 255, 255, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(sx, sy, r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawVelocityVector(
  ctx: CanvasRenderingContext2D,
  body: CelestialBody,
  options: RenderOptions
): void {
  const { offsetX, offsetY, zoom } = options;
  const [sx, sy] = worldToScreen(body.x, body.y, offsetX, offsetY, zoom);

  const speed = Math.sqrt(body.vx * body.vx + body.vy * body.vy);
  if (speed < 1) return;

  const scale = 0.002 * zoom;
  const ex = sx + body.vx * scale;
  const ey = sy + body.vy * scale;

  // Arrow line
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.strokeStyle = 'rgba(100, 220, 255, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Arrow head
  const angle = Math.atan2(ey - sy, ex - sx);
  const headLen = 8;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(
    ex - headLen * Math.cos(angle - Math.PI / 6),
    ey - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    ex - headLen * Math.cos(angle + Math.PI / 6),
    ey - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fillStyle = 'rgba(100, 220, 255, 0.8)';
  ctx.fill();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  body: CelestialBody,
  options: RenderOptions
): void {
  const { offsetX, offsetY, zoom } = options;
  const [sx, sy] = worldToScreen(body.x, body.y, offsetX, offsetY, zoom);
  const r = Math.max(2, body.radius * zoom);

  ctx.font = `${Math.max(9, 11 * zoom)}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillText(body.name, sx, sy - r - 5);
}

export function renderSimulation(
  ctx: CanvasRenderingContext2D,
  state: SimulationState,
  options: RenderOptions,
  selectedBodyId: string | null,
  time: number,
  width: number,
  height: number
): void {
  // Background
  drawBackground(ctx, width, height, time);

  // Grid
  if (state.showGrid) {
    drawGrid(ctx, width, height, options.offsetX, options.offsetY, options.zoom);
  }

  // Trails
  if (state.showTrails) {
    for (const body of state.bodies) {
      drawTrail(ctx, body, options);
    }
  }

  // Bodies
  for (const body of state.bodies) {
    drawBody(ctx, body, options, body.id === selectedBodyId, time);
  }

  // Velocity vectors
  if (state.showVectors) {
    for (const body of state.bodies) {
      drawVelocityVector(ctx, body, options);
    }
  }

  // Labels
  if (state.showLabels) {
    for (const body of state.bodies) {
      drawLabel(ctx, body, options);
    }
  }
}

// Color manipulation utilities
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function lightenColor(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const r = Math.min(255, rgb.r + amount);
  const g = Math.min(255, rgb.g + amount);
  const b = Math.min(255, rgb.b + amount);
  return `rgb(${r}, ${g}, ${b})`;
}

function darkenColor(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const r = Math.max(0, rgb.r - amount);
  const g = Math.max(0, rgb.g - amount);
  const b = Math.max(0, rgb.b - amount);
  return `rgb(${r}, ${g}, ${b})`;
}
