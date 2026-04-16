import type { CelestialBody, PhysicsStats, TrailPoint } from '../types';

const G_DEFAULT = 6.674e-11;
const SOFTENING = 1.0; // Softening factor to avoid singularities

/**
 * Calculate gravitational force between two bodies.
 * Returns force components [fx, fy] acting on body1.
 */
export function calculateForce(
  body1: CelestialBody,
  body2: CelestialBody,
  G: number = G_DEFAULT
): [number, number] {
  const dx = body2.x - body1.x;
  const dy = body2.y - body1.y;
  const distSq = dx * dx + dy * dy + SOFTENING;
  const dist = Math.sqrt(distSq);

  if (dist < 1e-10) return [0, 0];

  const forceMag = (G * body1.mass * body2.mass) / distSq;
  const fx = forceMag * (dx / dist);
  const fy = forceMag * (dy / dist);

  return [fx, fy];
}

/**
 * Calculate the distance between two bodies.
 */
export function distance(body1: CelestialBody, body2: CelestialBody): number {
  const dx = body2.x - body1.x;
  const dy = body2.y - body1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if two bodies are colliding based on their radii.
 */
export function isColliding(body1: CelestialBody, body2: CelestialBody): boolean {
  return distance(body1, body2) < body1.radius + body2.radius;
}

/**
 * Merge two bodies into one, conserving mass and momentum.
 */
export function mergeBodies(body1: CelestialBody, body2: CelestialBody): CelestialBody {
  const totalMass = body1.mass + body2.mass;
  const newVx = (body1.mass * body1.vx + body2.mass * body2.vx) / totalMass;
  const newVy = (body1.mass * body1.vy + body2.mass * body2.vy) / totalMass;

  // Center of mass position
  const newX = (body1.mass * body1.x + body2.mass * body2.x) / totalMass;
  const newY = (body1.mass * body1.y + body2.mass * body2.y) / totalMass;

  // Radius scales with cube root of volume (volume ~ mass)
  const newRadius = Math.cbrt(Math.pow(body1.radius, 3) + Math.pow(body2.radius, 3));

  // Larger body wins for visual properties
  const dominant = body1.mass >= body2.mass ? body1 : body2;

  return {
    ...dominant,
    x: newX,
    y: newY,
    vx: newVx,
    vy: newVy,
    mass: totalMass,
    radius: newRadius,
    trail: dominant.trail,
  };
}

/**
 * Perform elastic collision between two bodies.
 */
export function elasticCollision(
  body1: CelestialBody,
  body2: CelestialBody
): [CelestialBody, CelestialBody] {
  const dx = body2.x - body1.x;
  const dy = body2.y - body1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 1e-10) return [body1, body2];

  // Normal vector
  const nx = dx / dist;
  const ny = dy / dist;

  // Relative velocity along normal
  const dvx = body1.vx - body2.vx;
  const dvy = body1.vy - body2.vy;
  const dvn = dvx * nx + dvy * ny;

  // Only collide if bodies are approaching (dvn > 0 means approaching)
  if (dvn <= 0) return [body1, body2];

  const impulse = (2 * dvn) / (body1.mass + body2.mass);

  return [
    { ...body1, vx: body1.vx - impulse * body2.mass * nx, vy: body1.vy - impulse * body2.mass * ny },
    { ...body2, vx: body2.vx + impulse * body1.mass * nx, vy: body2.vy + impulse * body1.mass * ny },
  ];
}

/**
 * Step the simulation forward by dt seconds using Verlet integration.
 */
export function stepSimulation(
  bodies: CelestialBody[],
  dt: number,
  G: number,
  collisionMode: 'merge' | 'elastic' | 'none',
  trailLength: number
): CelestialBody[] {
  const n = bodies.length;
  const forces: [number, number][] = bodies.map(() => [0, 0]);

  // Calculate all pairwise forces
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const [fx, fy] = calculateForce(bodies[i], bodies[j], G);
      forces[i][0] += fx;
      forces[i][1] += fy;
      forces[j][0] -= fx;
      forces[j][1] -= fy;
    }
  }

  // Update velocities and positions (leapfrog / symplectic Euler)
  let updatedBodies: CelestialBody[] = bodies.map((body, i) => {
    const ax = forces[i][0] / body.mass;
    const ay = forces[i][1] / body.mass;

    const newVx = body.vx + ax * dt;
    const newVy = body.vy + ay * dt;
    const newX = body.x + newVx * dt;
    const newY = body.y + newVy * dt;

    const newTrailPoint: TrailPoint = { x: body.x, y: body.y, alpha: 1.0 };
    const updatedTrail: TrailPoint[] = [
      newTrailPoint,
      ...body.trail.slice(0, trailLength - 1).map((p) => ({
        ...p,
        alpha: p.alpha * 0.97,
      })),
    ].filter((p) => p.alpha > 0.01);

    return {
      ...body,
      x: newX,
      y: newY,
      vx: newVx,
      vy: newVy,
      trail: updatedTrail,
      age: body.age + 1,
    };
  });

  // Handle collisions
  if (collisionMode !== 'none') {
    const toMerge = new Set<number>();
    const mergedBodies: CelestialBody[] = [];

    for (let i = 0; i < updatedBodies.length; i++) {
      if (toMerge.has(i)) continue;
      let current = updatedBodies[i];

      for (let j = i + 1; j < updatedBodies.length; j++) {
        if (toMerge.has(j)) continue;
        if (isColliding(current, updatedBodies[j])) {
          if (collisionMode === 'merge') {
            current = mergeBodies(current, updatedBodies[j]);
            toMerge.add(j);
          } else if (collisionMode === 'elastic') {
            const [b1, b2] = elasticCollision(current, updatedBodies[j]);
            current = b1;
            updatedBodies[j] = b2;
          }
        }
      }
      mergedBodies.push(current);
    }

    if (collisionMode === 'merge') {
      return mergedBodies;
    }
  }

  return updatedBodies;
}

/**
 * Calculate physics statistics for the current simulation state.
 */
export function calculateStats(bodies: CelestialBody[], G: number): PhysicsStats {
  let totalKineticEnergy = 0;
  let totalPotentialEnergy = 0;
  let totalMomentumX = 0;
  let totalMomentumY = 0;
  let totalMass = 0;
  let cmX = 0;
  let cmY = 0;

  for (const body of bodies) {
    const v2 = body.vx * body.vx + body.vy * body.vy;
    totalKineticEnergy += 0.5 * body.mass * v2;
    totalMomentumX += body.mass * body.vx;
    totalMomentumY += body.mass * body.vy;
    totalMass += body.mass;
    cmX += body.mass * body.x;
    cmY += body.mass * body.y;
  }

  // Pairwise gravitational potential energy
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const dist = distance(bodies[i], bodies[j]);
      if (dist > 0) {
        totalPotentialEnergy -= (G * bodies[i].mass * bodies[j].mass) / dist;
      }
    }
  }

  return {
    totalKineticEnergy,
    totalPotentialEnergy,
    totalEnergy: totalKineticEnergy + totalPotentialEnergy,
    totalMomentumX,
    totalMomentumY,
    centerOfMassX: totalMass > 0 ? cmX / totalMass : 0,
    centerOfMassY: totalMass > 0 ? cmY / totalMass : 0,
    bodyCount: bodies.length,
  };
}

/**
 * Calculate the orbital velocity for a circular orbit around a central body.
 */
export function orbitalVelocity(
  centralMass: number,
  orbitRadius: number,
  G: number = G_DEFAULT
): number {
  return Math.sqrt((G * centralMass) / orbitRadius);
}

/**
 * Format a large number in scientific notation.
 */
export function formatScientific(value: number, decimals = 2): string {
  if (value === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / Math.pow(10, exp);
  return `${mantissa.toFixed(decimals)}×10^${exp}`;
}
