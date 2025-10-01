export interface WorldSettings {
  gravity: number;
  airResistance: number;
  timeScale: number;
}

export interface BallProperties {
  friction: number;
  bounciness: number;
  mass: number;
  appearance: 'default' | 'bowling' | 'glass' | 'tennis';
}

export enum GroundType {
  Flat = 'flat',
  Funnel = 'funnel',
  Trampoline = 'trampoline',
  Seesaw = 'seesaw',
}

export type ObstacleType = 'table' | 'chair' | 'car' | 'bird' | 'dog' | 'bomb';