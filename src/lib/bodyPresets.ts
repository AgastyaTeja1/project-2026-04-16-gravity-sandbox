import type { BodyPreset, BodyType } from '../types';

export const BODY_PRESETS: Record<BodyType, BodyPreset> = {
  star: {
    type: 'star',
    name: 'Star',
    mass: 2e30,
    radius: 32,
    color: '#FFD700',
    glowColor: '#FF8C00',
    description: 'A main-sequence star — massive and luminous',
  },
  planet: {
    type: 'planet',
    name: 'Planet',
    mass: 6e24,
    radius: 12,
    color: '#4A90D9',
    glowColor: '#2A70B9',
    description: 'A rocky planet — medium mass and size',
  },
  moon: {
    type: 'moon',
    name: 'Moon',
    mass: 7e22,
    radius: 6,
    color: '#CCCCCC',
    glowColor: '#AAAAAA',
    description: 'A natural satellite — small and light',
  },
  asteroid: {
    type: 'asteroid',
    name: 'Asteroid',
    mass: 1e18,
    radius: 3,
    color: '#888888',
    glowColor: '#666666',
    description: 'A small rocky body — tiny mass',
  },
  'black-hole': {
    type: 'black-hole',
    name: 'Black Hole',
    mass: 4e31,
    radius: 20,
    color: '#0D0D1A',
    glowColor: '#8B00FF',
    description: 'An ultra-massive singularity — extreme gravity',
  },
  'neutron-star': {
    type: 'neutron-star',
    name: 'Neutron Star',
    mass: 4e30,
    radius: 10,
    color: '#E0E8FF',
    glowColor: '#8888FF',
    description: 'A collapsed stellar remnant — very dense',
  },
};

export const BODY_COLORS: Record<BodyType, string[]> = {
  star: ['#FFD700', '#FF8C00', '#FF6B35', '#FFF5AA', '#88CCFF', '#FF4444'],
  planet: ['#4A90D9', '#CC4420', '#D4A056', '#4CAF50', '#9C27B0', '#00BCD4'],
  moon: ['#CCCCCC', '#AAAAAA', '#E0D8C8', '#B0A090', '#D4C8B4'],
  asteroid: ['#888888', '#AAAAAA', '#665544', '#998877', '#777777'],
  'black-hole': ['#0D0D1A', '#1A0A1A', '#050510'],
  'neutron-star': ['#E0E8FF', '#C0C8FF', '#FFFFFF', '#8888FF'],
};

export function generateBodyId(): string {
  return `body_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
}

export function getBodyEmoji(type: BodyType): string {
  const map: Record<BodyType, string> = {
    star: '⭐',
    planet: '🪐',
    moon: '🌙',
    asteroid: '🪨',
    'black-hole': '⚫',
    'neutron-star': '💫',
  };
  return map[type];
}
