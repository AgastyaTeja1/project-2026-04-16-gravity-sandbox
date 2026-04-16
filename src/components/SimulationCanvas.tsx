import { useRef, useEffect, useCallback, useState } from 'react';
import type { CelestialBody, SimulationState, BodyType } from '../types';
import { renderSimulation, screenToWorld } from '../lib/renderer';
import { BODY_PRESETS, generateBodyId } from '../lib/bodyPresets';

interface SimulationCanvasProps {
  state: SimulationState;
  selectedBodyId: string | null;
  activeTool: 'select' | 'add' | 'delete' | 'drag';
  activeBodyType: BodyType;
  onBodySelect: (id: string | null) => void;
  onBodyAdd: (body: CelestialBody) => void;
  onBodyRemove: (id: string) => void;
  onBodyUpdate: (id: string, updates: Partial<CelestialBody>) => void;
}

export function SimulationCanvas({
  state,
  selectedBodyId,
  activeTool,
  activeBodyType,
  onBodySelect,
  onBodyAdd,
  onBodyRemove,
  onBodyUpdate,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const offsetRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef(1);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragOffsetStartRef = useRef({ x: 0, y: 0 });
  const draggingBodyRef = useRef<string | null>(null);

  const [_renderTick, setRenderTick] = useState(0);

  // Drawing velocity vector on new body placement
  const placingBodyRef = useRef<{ x: number; y: number } | null>(null);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const selectedBodyIdRef = useRef(selectedBodyId);
  useEffect(() => {
    selectedBodyIdRef.current = selectedBodyId;
  }, [selectedBodyId]);

  // Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (timestamp: number) => {
      timeRef.current = timestamp;
      const w = canvas.width;
      const h = canvas.height;

      renderSimulation(
        ctx,
        stateRef.current,
        { offsetX: offsetRef.current.x, offsetY: offsetRef.current.y, zoom: zoomRef.current },
        selectedBodyIdRef.current,
        timestamp,
        w,
        h
      );

      // Draw placing indicator
      if (placingBodyRef.current && activeTool === 'add') {
        const preset = BODY_PRESETS[activeBodyType];
        const zoom = zoomRef.current;
        const { x, y } = placingBodyRef.current;
        const r = Math.max(2, preset.radius * zoom);

        // Ghost body
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = preset.color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Velocity line preview
        const mx = mouseRef.current.x;
        const my = mouseRef.current.y;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(mx, my);
        ctx.strokeStyle = 'rgba(100, 220, 255, 0.7)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw cursor indicator for delete tool
      if (activeTool === 'delete') {
        const mx = mouseRef.current.x;
        const my = mouseRef.current.y;
        ctx.strokeStyle = 'rgba(255, 80, 80, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(mx - 12, my - 12);
        ctx.lineTo(mx + 12, my + 12);
        ctx.moveTo(mx + 12, my - 12);
        ctx.lineTo(mx - 12, my + 12);
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [activeTool, activeBodyType]);

  // Resize observer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    resize();
    const observer = new ResizeObserver(resize);
    const parent = canvas.parentElement;
    if (parent) observer.observe(parent);

    return () => observer.disconnect();
  }, []);

  const getBodyAtPoint = useCallback(
    (sx: number, sy: number): CelestialBody | null => {
      const bodies = stateRef.current.bodies;
      const { x: ox, y: oy } = offsetRef.current;
      const zoom = zoomRef.current;

      for (let i = bodies.length - 1; i >= 0; i--) {
        const body = bodies[i];
        const [bsx, bsy] = [(body.x + ox) * zoom, (body.y + oy) * zoom];
        const r = Math.max(2, body.radius * zoom) + 4;
        const dx = sx - bsx;
        const dy = sy - bsy;
        if (dx * dx + dy * dy < r * r) return body;
      }
      return null;
    },
    []
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (activeTool === 'select' || activeTool === 'drag') {
        const body = getBodyAtPoint(sx, sy);
        if (body) {
          onBodySelect(body.id);
          if (activeTool === 'drag') {
            draggingBodyRef.current = body.id;
          }
        } else {
          onBodySelect(null);
          // Pan
          isDraggingRef.current = true;
          dragStartRef.current = { x: e.clientX, y: e.clientY };
          dragOffsetStartRef.current = { ...offsetRef.current };
        }
      } else if (activeTool === 'add') {
        placingBodyRef.current = { x: sx, y: sy };
        mouseRef.current = { x: sx, y: sy };
      } else if (activeTool === 'delete') {
        const body = getBodyAtPoint(sx, sy);
        if (body) onBodyRemove(body.id);
      }
    },
    [activeTool, getBodyAtPoint, onBodySelect, onBodyRemove]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      mouseRef.current = { x: sx, y: sy };

      if (isDraggingRef.current) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        offsetRef.current = {
          x: dragOffsetStartRef.current.x + dx / zoomRef.current,
          y: dragOffsetStartRef.current.y + dy / zoomRef.current,
        };
        setRenderTick((t) => t + 1);
      }

      if (draggingBodyRef.current) {
        const [wx, wy] = screenToWorld(
          sx,
          sy,
          offsetRef.current.x,
          offsetRef.current.y,
          zoomRef.current
        );
        onBodyUpdate(draggingBodyRef.current, { x: wx, y: wy, vx: 0, vy: 0 });
      }
    },
    [onBodyUpdate]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (activeTool === 'add' && placingBodyRef.current) {
        const { x: placeX, y: placeY } = placingBodyRef.current;
        const [wx, wy] = screenToWorld(
          placeX,
          placeY,
          offsetRef.current.x,
          offsetRef.current.y,
          zoomRef.current
        );

        // Velocity from drag direction (scaled)
        const velScale = 50000 / zoomRef.current;
        const vx = (sx - placeX) * velScale;
        const vy = (sy - placeY) * velScale;

        const preset = BODY_PRESETS[activeBodyType];
        const newBody: CelestialBody = {
          id: generateBodyId(),
          name: preset.name,
          type: activeBodyType,
          x: wx,
          y: wy,
          vx,
          vy,
          mass: preset.mass,
          radius: preset.radius,
          color: preset.color,
          glowColor: preset.glowColor,
          trail: [],
          merged: false,
          age: 0,
        };

        onBodyAdd(newBody);
        placingBodyRef.current = null;
      }

      isDraggingRef.current = false;
      draggingBodyRef.current = null;
    },
    [activeTool, activeBodyType, onBodyAdd]
  );

  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(10, zoomRef.current * factor));

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    // Zoom toward cursor
    const wx = sx / zoomRef.current - offsetRef.current.x;
    const wy = sy / zoomRef.current - offsetRef.current.y;
    offsetRef.current = {
      x: sx / newZoom - wx,
      y: sy / newZoom - wy,
    };
    zoomRef.current = newZoom;
    setRenderTick((t) => t + 1);
  }, []);

  const cursorStyle =
    activeTool === 'add'
      ? 'crosshair'
      : activeTool === 'delete'
      ? 'not-allowed'
      : activeTool === 'drag'
      ? 'grab'
      : 'default';

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ cursor: cursorStyle }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        isDraggingRef.current = false;
        draggingBodyRef.current = null;
        placingBodyRef.current = null;
      }}
      onWheel={handleWheel}
    />
  );
}
