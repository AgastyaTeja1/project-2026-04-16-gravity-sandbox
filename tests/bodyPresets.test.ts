import { describe, it, expect } from 'vitest';
import { BODY_PRESETS, BODY_COLORS, generateBodyId, getBodyEmoji } from '../src/lib/bodyPresets';
import type { BodyType } from '../src/types';

const ALL_TYPES: BodyType[] = ['star', 'planet', 'moon', 'asteroid', 'black-hole', 'neutron-star'];

describe('BODY_PRESETS', () => {
  it('should have a preset for every body type', () => {
    for (const type of ALL_TYPES) {
      expect(BODY_PRESETS[type]).toBeDefined();
    }
  });

  it('each preset should have required fields', () => {
    for (const type of ALL_TYPES) {
      const preset = BODY_PRESETS[type];
      expect(preset.name).toBeTruthy();
      expect(preset.mass).toBeGreaterThan(0);
      expect(preset.radius).toBeGreaterThan(0);
      expect(preset.color).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(preset.glowColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(preset.description).toBeTruthy();
    }
  });

  it('star should be more massive than planet', () => {
    expect(BODY_PRESETS.star.mass).toBeGreaterThan(BODY_PRESETS.planet.mass);
  });

  it('black hole should be most massive', () => {
    const masses = ALL_TYPES.map((t) => BODY_PRESETS[t].mass);
    const maxMass = Math.max(...masses);
    expect(BODY_PRESETS['black-hole'].mass).toBe(maxMass);
  });

  it('asteroid should be least massive', () => {
    expect(BODY_PRESETS.asteroid.mass).toBeLessThan(BODY_PRESETS.moon.mass);
    expect(BODY_PRESETS.moon.mass).toBeLessThan(BODY_PRESETS.planet.mass);
  });
});

describe('BODY_COLORS', () => {
  it('should have color options for every type', () => {
    for (const type of ALL_TYPES) {
      expect(BODY_COLORS[type]).toBeDefined();
      expect(BODY_COLORS[type].length).toBeGreaterThan(0);
    }
  });
});

describe('generateBodyId', () => {
  it('should return a non-empty string', () => {
    const id = generateBodyId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('should generate unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateBodyId()));
    expect(ids.size).toBe(100);
  });

  it('should start with body_ prefix', () => {
    const id = generateBodyId();
    expect(id.startsWith('body_')).toBe(true);
  });
});

describe('getBodyEmoji', () => {
  it('should return an emoji for every type', () => {
    for (const type of ALL_TYPES) {
      const emoji = getBodyEmoji(type);
      expect(typeof emoji).toBe('string');
      expect(emoji.length).toBeGreaterThan(0);
    }
  });

  it('should return different emojis for different types', () => {
    const emojis = ALL_TYPES.map((t) => getBodyEmoji(t));
    const unique = new Set(emojis);
    expect(unique.size).toBe(ALL_TYPES.length);
  });
});
