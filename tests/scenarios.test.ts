import { describe, it, expect } from 'vitest';
import { SCENARIOS, getScenarioById } from '../src/lib/scenarios';

describe('scenarios', () => {
  it('should have at least 6 scenarios', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(6);
  });

  it('should have unique IDs', () => {
    const ids = SCENARIOS.map((s) => s.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('should have required fields for each scenario', () => {
    for (const scenario of SCENARIOS) {
      expect(scenario.id).toBeTruthy();
      expect(scenario.name).toBeTruthy();
      expect(scenario.description).toBeTruthy();
      expect(Array.isArray(scenario.bodies)).toBe(true);
    }
  });

  it('should have bodies with required fields', () => {
    for (const scenario of SCENARIOS) {
      for (const body of scenario.bodies) {
        expect(body.id).toBeTruthy();
        expect(body.name).toBeTruthy();
        expect(typeof body.x).toBe('number');
        expect(typeof body.y).toBe('number');
        expect(typeof body.mass).toBe('number');
        expect(body.mass).toBeGreaterThan(0);
        expect(typeof body.radius).toBe('number');
        expect(body.radius).toBeGreaterThan(0);
      }
    }
  });

  it('getScenarioById should find existing scenario', () => {
    const s = getScenarioById('solar-system');
    expect(s).toBeDefined();
    expect(s?.name).toBe('Mini Solar System');
  });

  it('getScenarioById should return undefined for missing id', () => {
    const s = getScenarioById('nonexistent-id-xyz');
    expect(s).toBeUndefined();
  });

  it('solar-system scenario should have a star and planets', () => {
    const s = getScenarioById('solar-system');
    expect(s).toBeDefined();
    const types = s!.bodies.map((b) => b.type);
    expect(types).toContain('star');
    expect(types).toContain('planet');
  });

  it('empty scenario should have no bodies', () => {
    const s = getScenarioById('empty');
    expect(s).toBeDefined();
    expect(s!.bodies.length).toBe(0);
  });

  it('binary-stars should have exactly 2 stars', () => {
    const s = getScenarioById('binary-stars');
    expect(s).toBeDefined();
    const stars = s!.bodies.filter((b) => b.type === 'star');
    expect(stars.length).toBe(2);
  });
});
