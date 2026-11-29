export interface WaveParameters {
  amplitude: number; // A in meters (m)
  wavelength: number; // lambda in meters (m)
  frequency: number; // f in Hertz (Hz)
  timeScale: number; // simulation speed multiplier
}

export interface WaveDerivedQuantities {
  waveNumber: number; // k = 2*pi / lambda (rad/m)
  angularFrequency: number; // omega = 2*pi * f (rad/s)
  period: number; // T = 1 / f (s)
  waveSpeed: number; // v = f * lambda (m/s)
  maxTransverseSpeed: number; // v_max = A * omega (m/s)
  maxTransverseAccel: number; // a_max = A * omega^2 (m/s^2)
}

export const DEFAULT_WAVE_PARAMS: WaveParameters = {
  amplitude: 0.85,
  wavelength: 4.0,
  frequency: 0.75,
  timeScale: 1.0,
};

export function computeWaveDerived(params: WaveParameters): WaveDerivedQuantities {
  const safeLambda = Math.max(0.2, params.wavelength);
  const safeFreq = Math.max(0.05, params.frequency);
  const waveNumber = (2 * Math.PI) / safeLambda;
  const angularFrequency = 2 * Math.PI * safeFreq;
  const period = 1 / safeFreq;
  const waveSpeed = safeFreq * safeLambda;
  const maxTransverseSpeed = params.amplitude * angularFrequency;
  const maxTransverseAccel = params.amplitude * angularFrequency * angularFrequency;

  return {
    waveNumber,
    angularFrequency,
    period,
    waveSpeed,
    maxTransverseSpeed,
    maxTransverseAccel,
  };
}

/**
 * Traveling sinusoidal wave equation: y(x, t) = A * sin(k*x - omega*t)
 */
export function evaluateTravelingWaveY(
  x: number,
  t: number,
  params: WaveParameters,
): number {
  const { waveNumber, angularFrequency } = computeWaveDerived(params);
  return params.amplitude * Math.sin(waveNumber * x - angularFrequency * t);
}

/**
 * Transverse particle velocity: v_y(x, t) = -A * omega * cos(k*x - omega*t)
 */
export function evaluateTransverseVelocity(
  x: number,
  t: number,
  params: WaveParameters,
): number {
  const { waveNumber, angularFrequency } = computeWaveDerived(params);
  return -params.amplitude * angularFrequency * Math.cos(waveNumber * x - angularFrequency * t);
}

export interface WaveSamplePoint {
  x: number;
  y: number;
  vy: number;
}

export function generateWaveProfile(
  t: number,
  params: WaveParameters,
  xMin: number,
  xMax: number,
  steps = 160,
): WaveSamplePoint[] {
  const { waveNumber, angularFrequency } = computeWaveDerived(params);
  const points: WaveSamplePoint[] = [];
  const dx = (xMax - xMin) / steps;

  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    const phase = waveNumber * x - angularFrequency * t;
    points.push({
      x,
      y: params.amplitude * Math.sin(phase),
      vy: -params.amplitude * angularFrequency * Math.cos(phase),
    });
  }
  return points;
}
