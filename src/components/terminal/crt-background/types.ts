export interface CRTConfig {
  color: [number, number, number];
  intensity: number;
  scanlineDensity: number;
  flickerSpeed: number;
  vignetteStrength: number;
  aberrationStrength: number;
  glitchSpeed: number;
  glitchIntensity: number;
}

export interface CRTShader {
  start(): void;
  stop(): void;
  resize(width: number, height: number): void;
  destroy(): void;
}
