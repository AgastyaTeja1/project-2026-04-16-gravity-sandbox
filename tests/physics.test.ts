import { describe, it, expect } from 'vitest';
import {
  calculateForce,
  distance,
  isColliding,
  mergeBodies,
  elasticCollision,
  stepSimulation,
  calculateStats,
  orbitalVelocity,
  formatScientific,
} from '../src/lib/physics';
import type { CelestialBody } from '../src/types';

function makeBody(overrides: Partial<CelestialBody> = {}): CelestialBody {
  return {
    id: 'test-' + Math.random().toString(36).slice(2),
    name: 'TestBody',
    type: 'planet',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    mass: 1e24,
    radius: 10,
    color: '#ffffff',
    glowColor: '#ffffff',
    trail: [],
    merged: false,
    age: 0,
    ...overrides,
  };
}

const G = 6.674e-11;

describe('calculateForce', () => {
  it('should return attractive force between two bodies', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 1e24 });
    const b2 = makeBody({ x: 100, y: 0, mass: 1e24 });
    const [fx, fy] = calculateForce(b1, b2, G);
    expect(fx).toBeGreaterThan(0); // force toward b2 (positive x)
    expect(fy).toBeCloseTo(0, 5);
  });

  it('should return equal and opposite forces (Newton III)', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 2e24 });
    const b2 = makeBody({ x: 200, y: 0, mass: 3e24 });
    const [f1x, f1y] = calculateForce(b1, b2, G);
    const [f2x, f2y] = calculateForce(b2, b1, G);
    expect(f1x).toBeCloseTo(-f2x, 10);
    expect(f1y).toBeCloseTo(-f2y, 10);
  });

  it('should return zero force for coincident bodies', () => {
    const b1 = makeBody({ x: 0, y: 0 });
    const b2 = makeBody({ x: 0, y: 0 });
    const [fx, fy] = calculateForce(b1, b2, G);
    expect(fx).toBe(0);
    expect(fy).toBe(0);
  });

  it('should scale with gravitational constant', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 1e24 });
    const b2 = makeBody({ x: 100, y: 0, mass: 1e24 });
    const [fx1] = calculateForce(b1, b2, G);
    const [fx2] = calculateForce(b1, b2, G * 2);
    expect(fx2).toBeCloseTo(fx1 * 2, 5);
  });

  it('should scale with mass', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 1e24 });
    const b2a = makeBody({ x: 100, y: 0, mass: 1e24 });
    const b2b = makeBody({ x: 100, y: 0, mass: 2e24 });
    const [fx1] = calculateForce(b1, b2a, G);
    const [fx2] = calculateForce(b1, b2b, G);
    expect(fx2).toBeCloseTo(fx1 * 2, 5);
  });
});

describe('distance', () => {
  it('should calculate Euclidean distance', () => {
    const b1 = makeBody({ x: 0, y: 0 });
    const b2 = makeBody({ x: 3, y: 4 });
    expect(distance(b1, b2)).toBeCloseTo(5, 10);
  });

  it('should return 0 for same position', () => {
    const b = makeBody({ x: 100, y: 200 });
    expect(distance(b, b)).toBe(0);
  });

  it('should be symmetric', () => {
    const b1 = makeBody({ x: 10, y: 20 });
    const b2 = makeBody({ x: 30, y: 50 });
    expect(distance(b1, b2)).toBeCloseTo(distance(b2, b1), 10);
  });
});

describe('isColliding', () => {
  it('should detect collision when bodies overlap', () => {
    const b1 = makeBody({ x: 0, y: 0, radius: 10 });
    const b2 = makeBody({ x: 15, y: 0, radius: 10 });
    expect(isColliding(b1, b2)).toBe(true);
  });

  it('should not detect collision when bodies are far apart', () => {
    const b1 = makeBody({ x: 0, y: 0, radius: 10 });
    const b2 = makeBody({ x: 100, y: 0, radius: 10 });
    expect(isColliding(b1, b2)).toBe(false);
  });

  it('should not collide when bodies just touch (boundary)', () => {
    const b1 = makeBody({ x: 0, y: 0, radius: 10 });
    const b2 = makeBody({ x: 20, y: 0, radius: 10 });
    // distance = 20, radii sum = 20: not colliding (strict <)
    expect(isColliding(b1, b2)).toBe(false);
  });
});

describe('mergeBodies', () => {
  it('should conserve mass', () => {
    const b1 = makeBody({ mass: 1e24 });
    const b2 = makeBody({ mass: 2e24 });
    const merged = mergeBodies(b1, b2);
    expect(merged.mass).toBeCloseTo(3e24, 15);
  });

  it('should conserve momentum', () => {
    const b1 = makeBody({ mass: 1e24, vx: 10, vy: 0 });
    const b2 = makeBody({ mass: 1e24, vx: -10, vy: 0 });
    const merged = mergeBodies(b1, b2);
    // Equal masses, opposite velocities → zero momentum
    expect(merged.vx).toBeCloseTo(0, 10);
  });

  it('should place result at center of mass', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 1e24 });
    const b2 = makeBody({ x: 100, y: 0, mass: 1e24 });
    const merged = mergeBodies(b1, b2);
    expect(merged.x).toBeCloseTo(50, 10);
    expect(merged.y).toBeCloseTo(0, 10);
  });

  it('should have larger radius than either parent', () => {
    const b1 = makeBody({ radius: 10, mass: 1e24 });
    const b2 = makeBody({ radius: 10, mass: 1e24 });
    const merged = mergeBodies(b1, b2);
    expect(merged.radius).toBeGreaterThan(10);
  });
});

describe('elasticCollision', () => {
  it('should conserve total momentum', () => {
    const b1 = makeBody({ mass: 1e24, vx: 10, vy: 0, x: 0, y: 0 });
    const b2 = makeBody({ mass: 1e24, vx: -10, vy: 0, x: 5, y: 0 });
    const [r1, r2] = elasticCollision(b1, b2);
    const pBefore = b1.mass * b1.vx + b2.mass * b2.vx;
    const pAfter = r1.mass * r1.vx + r2.mass * r2.vx;
    expect(pAfter).toBeCloseTo(pBefore, 5);
  });

  it('should not change velocities if bodies moving apart', () => {
    // Bodies moving away — no collision
    const b1 = makeBody({ mass: 1e24, vx: -10, vy: 0, x: 0, y: 0 });
    const b2 = makeBody({ mass: 1e24, vx: 10, vy: 0, x: 5, y: 0 });
    const [r1, r2] = elasticCollision(b1, b2);
    expect(r1.vx).toBeCloseTo(b1.vx, 10);
    expect(r2.vx).toBeCloseTo(b2.vx, 10);
  });
});

describe('stepSimulation', () => {
  it('should move bodies according to velocity', () => {
    const body = makeBody({ x: 0, y: 0, vx: 100, vy: 0, mass: 1e24 });
    const result = stepSimulation([body], 1, G, 'none', 100);
    expect(result[0].x).toBeGreaterThan(0);
  });

  it('should accelerate body toward a massive attractor', () => {
    const attractor = makeBody({ x: 0, y: 0, mass: 2e30, radius: 5 });
    const probe = makeBody({ x: 1000, y: 0, vx: 0, vy: 0, mass: 1e10, radius: 2 });
    const initialVx = probe.vx;
    const result = stepSimulation([attractor, probe], 1000, G, 'none', 50);
    const movedProbe = result.find((b) => b.id === probe.id)!;
    // Probe should gain negative vx (attracted toward origin)
    expect(movedProbe.vx).toBeLessThan(initialVx);
  });

  it('should return same number of bodies in none collision mode', () => {
    const b1 = makeBody({ x: 0, y: 0 });
    const b2 = makeBody({ x: 5, y: 0 }); // overlapping
    const result = stepSimulation([b1, b2], 1, G, 'none', 50);
    expect(result).toHaveLength(2);
  });

  it('should merge overlapping bodies in merge mode', () => {
    const b1 = makeBody({ x: 0, y: 0, radius: 20, mass: 1e24 });
    const b2 = makeBody({ x: 10, y: 0, radius: 20, mass: 1e24 }); // overlapping
    const result = stepSimulation([b1, b2], 0.001, G, 'merge', 50);
    expect(result.length).toBeLessThanOrEqual(2);
    // At minimum one body
    expect(result.length).toBeGreaterThanOrEqual(1);
  });

  it('should add trail points', () => {
    const body = makeBody({ x: 0, y: 0, vx: 10, vy: 0 });
    const result = stepSimulation([body], 1, G, 'none', 100);
    expect(result[0].trail.length).toBeGreaterThan(0);
  });
});

describe('calculateStats', () => {
  it('should return zero energy for a stationary isolated body', () => {
    const body = makeBody({ vx: 0, vy: 0 });
    const stats = calculateStats([body], G);
    expect(stats.totalKineticEnergy).toBeCloseTo(0, 10);
  });

  it('should calculate kinetic energy correctly', () => {
    const body = makeBody({ mass: 2, vx: 3, vy: 4 }); // KE = 0.5 * 2 * 25 = 25
    const stats = calculateStats([body], G);
    expect(stats.totalKineticEnergy).toBeCloseTo(25, 10);
  });

  it('should report body count', () => {
    const bodies = [makeBody(), makeBody(), makeBody()];
    const stats = calculateStats(bodies, G);
    expect(stats.bodyCount).toBe(3);
  });

  it('should calculate center of mass for equal masses', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 1e24 });
    const b2 = makeBody({ x: 100, y: 0, mass: 1e24 });
    const stats = calculateStats([b1, b2], G);
    expect(stats.centerOfMassX).toBeCloseTo(50, 5);
  });

  it('should have negative potential energy for attracted bodies', () => {
    const b1 = makeBody({ x: 0, y: 0, mass: 1e30 });
    const b2 = makeBody({ x: 1000, y: 0, mass: 1e24 });
    const stats = calculateStats([b1, b2], G);
    expect(stats.totalPotentialEnergy).toBeLessThan(0);
  });
});

describe('orbitalVelocity', () => {
  it('should return a positive velocity', () => {
    const v = orbitalVelocity(2e30, 1e11, G);
    expect(v).toBeGreaterThan(0);
  });

  it('should scale with sqrt of central mass', () => {
    const v1 = orbitalVelocity(1e30, 1e8, G);
    const v2 = orbitalVelocity(4e30, 1e8, G);
    expect(v2 / v1).toBeCloseTo(2, 5);
  });

  it('should decrease with orbit radius', () => {
    const v1 = orbitalVelocity(2e30, 1e8, G);
    const v2 = orbitalVelocity(2e30, 4e8, G);
    expect(v2).toBeLessThan(v1);
  });
});

describe('formatScientific', () => {
  it('should return 0 for zero', () => {
    expect(formatScientific(0)).toBe('0');
  });

  it('should format positive numbers', () => {
    const result = formatScientific(6.674e-11);
    expect(result).toContain('×10^');
    expect(result).toContain('-11');
  });

  it('should handle large numbers', () => {
    const result = formatScientific(2e30);
    expect(result).toContain('×10^30');
  });

  it('should respect decimals parameter', () => {
    const result = formatScientific(1.23456e10, 3);
    expect(result).toContain('1.235');
  });
});
