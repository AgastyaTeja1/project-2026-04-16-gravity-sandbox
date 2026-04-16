export type BodyType = 'star' | 'planet' | 'moon' | 'asteroid' | 'black-hole' | 'neutron-star';

export interface Vector2D {
  x: number;
  y: number;
}

export interface TrailPoint extends Vector2D {
  alpha: number;
}

export interface CelestialBody {
  id: string;
  name: string;
  type: BodyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  radius: number;
  color: string;
  glowColor: string;
  trail: TrailPoint[];
  merged: boolean;
  age: number;
}

export interface SimulationState {
  bodies: CelestialBody[];
  paused: boolean;
  timeScale: number;
  showTrails: boolean;
  showVectors: boolean;
  showLabels: boolean;
  showGrid: boolean;
  gravitationalConstant: number;
  collisionMode: 'merge' | 'elastic' | 'none';
  trailLength: number;
  totalEnergy: number;
  totalMomentum: number;
  stepCount: number;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  bodies: Omit<CelestialBody, 'trail' | 'merged' | 'age'>[];
  timeScale?: number;
  gravitationalConstant?: number;
}

export interface BodyPreset {
  type: BodyType;
  name: string;
  mass: number;
  radius: number;
  color: string;
  glowColor: string;
  description: string;
}

export type Tool = 'select' | 'add' | 'delete' | 'drag';

export interface SimulationConfig {
  gravitationalConstant: number;
  collisionMode: 'merge' | 'elastic' | 'none';
  timeScale: number;
  trailLength: number;
  maxBodies: number;
}

export interface PhysicsStats {
  totalKineticEnergy: number;
  totalPotentialEnergy: number;
  totalEnergy: number;
  totalMomentumX: number;
  totalMomentumY: number;
  centerOfMassX: number;
  centerOfMassY: number;
  bodyCount: number;
}
