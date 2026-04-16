import { useRef, useCallback, useEffect, useState } from 'react';
import type { CelestialBody, SimulationState, Scenario } from '../types';
import { stepSimulation, calculateStats } from './physics';
import { SCENARIOS } from './scenarios';

const DEFAULT_G = 6.674e-11;

function createInitialState(): SimulationState {
  const scenario = SCENARIOS[0];
  return {
    bodies: scenario.bodies.map((b) => ({ ...b, trail: [], merged: false, age: 0 })),
    paused: false,
    timeScale: scenario.timeScale ?? 1000000,
    showTrails: true,
    showVectors: false,
    showLabels: true,
    showGrid: false,
    gravitationalConstant: scenario.gravitationalConstant ?? DEFAULT_G,
    collisionMode: 'merge',
    trailLength: 150,
    totalEnergy: 0,
    totalMomentum: 0,
    stepCount: 0,
  };
}

export interface UseSimulationReturn {
  state: SimulationState;
  loadScenario: (scenario: Scenario) => void;
  addBody: (body: CelestialBody) => void;
  removeBody: (id: string) => void;
  updateBody: (id: string, updates: Partial<CelestialBody>) => void;
  togglePause: () => void;
  reset: () => void;
  updateConfig: (updates: Partial<SimulationState>) => void;
  clearBodies: () => void;
}

export function useSimulation(): UseSimulationReturn {
  const [state, setState] = useState<SimulationState>(createInitialState);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const stateRef = useRef<SimulationState>(state);

  // Keep ref in sync
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const tick = useCallback((timestamp: number) => {
    const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05);
    lastTimeRef.current = timestamp;

    const current = stateRef.current;
    if (!current.paused && current.bodies.length > 0) {
      const physicsdt = dt * current.timeScale * 0.001;
      const substeps = 4;
      const subdT = physicsdt / substeps;

      let bodies = current.bodies;
      for (let i = 0; i < substeps; i++) {
        bodies = stepSimulation(
          bodies,
          subdT,
          current.gravitationalConstant,
          current.collisionMode,
          current.trailLength
        );
      }

      const stats = calculateStats(bodies, current.gravitationalConstant);

      setState((prev) => ({
        ...prev,
        bodies,
        totalEnergy: stats.totalEnergy,
        totalMomentum: Math.sqrt(
          stats.totalMomentumX ** 2 + stats.totalMomentumY ** 2
        ),
        stepCount: prev.stepCount + 1,
      }));
    }

    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    lastTimeRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [tick]);

  const loadScenario = useCallback((scenario: Scenario) => {
    setState((prev) => ({
      ...prev,
      bodies: scenario.bodies.map((b) => ({ ...b, trail: [], merged: false, age: 0 })),
      timeScale: scenario.timeScale ?? prev.timeScale,
      gravitationalConstant: scenario.gravitationalConstant ?? prev.gravitationalConstant,
      stepCount: 0,
      totalEnergy: 0,
      totalMomentum: 0,
    }));
  }, []);

  const addBody = useCallback((body: CelestialBody) => {
    setState((prev) => ({
      ...prev,
      bodies: [...prev.bodies, { ...body, trail: [], merged: false, age: 0 }],
    }));
  }, []);

  const removeBody = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bodies: prev.bodies.filter((b) => b.id !== id),
    }));
  }, []);

  const updateBody = useCallback((id: string, updates: Partial<CelestialBody>) => {
    setState((prev) => ({
      ...prev,
      bodies: prev.bodies.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }));
  }, []);

  const togglePause = useCallback(() => {
    setState((prev) => ({ ...prev, paused: !prev.paused }));
  }, []);

  const reset = useCallback(() => {
    setState(createInitialState());
  }, []);

  const clearBodies = useCallback(() => {
    setState((prev) => ({
      ...prev,
      bodies: [],
      stepCount: 0,
      totalEnergy: 0,
      totalMomentum: 0,
    }));
  }, []);

  const updateConfig = useCallback((updates: Partial<SimulationState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  return {
    state,
    loadScenario,
    addBody,
    removeBody,
    updateBody,
    togglePause,
    reset,
    updateConfig,
    clearBodies,
  };
}
