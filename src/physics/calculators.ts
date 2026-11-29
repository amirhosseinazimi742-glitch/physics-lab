export interface CalculationResult {
  ok: boolean;
  error?: string;
  items?: {
    label: string;
    symbol: string;
    value: string;
    unit: string;
  }[];
  formulaLatex?: string;
  steps?: string[];
}

function isFinitePositive(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

function isFiniteNonNegative(n: number): boolean {
  return Number.isFinite(n) && n >= 0;
}

export function formatSci(val: number, decimals = 3): string {
  if (!Number.isFinite(val)) return '—';
  const abs = Math.abs(val);
  if (abs !== 0 && (abs < 0.001 || abs >= 100000)) {
    return val.toExponential(2);
  }
  return Number(val.toFixed(decimals)).toString();
}

/**
 * 1. Linear Motion with Constant Acceleration
 */
export function calculateLinearMotion(
  v0: number,
  a: number,
  t: number,
): CalculationResult {
  if (!Number.isFinite(v0) || !Number.isFinite(a) || !isFiniteNonNegative(t)) {
    return {
      ok: false,
      error: 'مقادیر عددی معتبر وارد کنید. زمان حرکت نمی‌تواند منفی باشد.',
    };
  }
  if (t > 10000) {
    return {
      ok: false,
      error: 'بازه زمانی بیش از حد بزرگ است (حداکثر ۱۰۰۰۰ ثانیه).',
    };
  }

  const v = v0 + a * t;
  const dx = 0.5 * a * t * t + v0 * t;
  const vAvg = t > 0 ? dx / t : v0;

  return {
    ok: true,
    formulaLatex: 'v = v_0 + at \\quad , \\quad \\Delta x = \\frac{1}{2}at^2 + v_0 t',
    items: [
      { label: 'سرعت نهایی', symbol: 'v', value: formatSci(v), unit: 'm/s' },
      { label: 'جابه‌جایی', symbol: 'Δx', value: formatSci(dx), unit: 'm' },
      { label: 'سرعت متوسط', symbol: 'v_avg', value: formatSci(vAvg), unit: 'm/s' },
    ],
    steps: [
      `محاسبه سرعت نهایی: v = ${v0} + (${a}) × ${t} = ${formatSci(v)} m/s`,
      `محاسبه جابه‌جایی: Δx = 0.5 × (${a}) × ${t}² + (${v0}) × ${t} = ${formatSci(dx)} m`,
    ],
  };
}

/**
 * 2A. Uniform Circular Motion & Centripetal Force
 */
export function calculateCircularMotion(
  mass: number,
  radius: number,
  speed: number,
): CalculationResult {
  if (!isFinitePositive(mass) || !isFinitePositive(radius) || !isFiniteNonNegative(speed)) {
    return {
      ok: false,
      error: 'جرم و شعاع مسیر باید مثبت و تندی غیرمنفی باشند.',
    };
  }

  const ac = (speed * speed) / radius;
  const fc = mass * ac;
  const omega = speed / radius;
  const period = omega > 0 ? (2 * Math.PI) / omega : Infinity;

  return {
    ok: true,
    formulaLatex: 'a_c = \\frac{v^2}{r} \\quad , \\quad F_c = m a_c \\quad , \\quad \\omega = \\frac{v}{r}',
    items: [
      { label: 'شتاب مرکزگرا', symbol: 'a_c', value: formatSci(ac), unit: 'm/s²' },
      { label: 'نیروی مرکزگرا', symbol: 'F_c', value: formatSci(fc), unit: 'N' },
      { label: 'تندی زاویه‌ای', symbol: 'ω', value: formatSci(omega), unit: 'rad/s' },
      { label: 'دوره تناوب', symbol: 'T', value: period === Infinity ? '∞' : formatSci(period), unit: 's' },
    ],
    steps: [
      `شتاب مرکزگرا: a_c = ${speed}² / ${radius} = ${formatSci(ac)} m/s²`,
      `نیروی خالص مرکزگرا: F_c = ${mass} × ${formatSci(ac)} = ${formatSci(fc)} N`,
    ],
  };
}

/**
 * 2B. Momentum, Impulse & Average Force
 */
export function calculateMomentumImpulse(
  mass: number,
  vInitial: number,
  vFinal: number,
  deltaT: number,
): CalculationResult {
  if (
    !isFinitePositive(mass) ||
    !Number.isFinite(vInitial) ||
    !Number.isFinite(vFinal) ||
    !isFinitePositive(deltaT)
  ) {
    return {
      ok: false,
      error: 'جرم و مدت زمان تماس باید مثبت و سرعت‌ها مقادیر عددی معتبر باشند.',
    };
  }

  const p1 = mass * vInitial;
  const p2 = mass * vFinal;
  const deltaP = p2 - p1;
  const fAvg = deltaP / deltaT;

  return {
    ok: true,
    formulaLatex: '\\Delta \\vec{p} = m(\\vec{v}_2 - \\vec{v}_1) \\quad , \\quad \\vec{F}_{\\text{avg}} = \\frac{\\Delta \\vec{p}}{\\Delta t}',
    items: [
      { label: 'تکانه اولیه', symbol: 'p₁', value: formatSci(p1), unit: 'kg·m/s' },
      { label: 'تکانه نهایی', symbol: 'p₂', value: formatSci(p2), unit: 'kg·m/s' },
      { label: 'تغییر تکانه (ضربه)', symbol: 'Δp', value: formatSci(deltaP), unit: 'N·s' },
      { label: 'نیروی متوسط', symbol: 'F_avg', value: formatSci(fAvg), unit: 'N' },
    ],
    steps: [
      `تغییر تکانه: Δp = ${mass} × (${vFinal} - (${vInitial})) = ${formatSci(deltaP)} kg·m/s`,
      `نیروی متوسط: F_avg = ${formatSci(deltaP)} / ${deltaT} = ${formatSci(fAvg)} N`,
    ],
  };
}

/**
 * 3. Simple Harmonic Oscillator (Spring-Mass)
 */
export function calculateSpringOscillator(
  mass: number,
  springK: number,
  amplitude: number,
): CalculationResult {
  if (!isFinitePositive(mass) || !isFinitePositive(springK) || !isFiniteNonNegative(amplitude)) {
    return {
      ok: false,
      error: 'جرم و ثابت فنر باید مثبت و دامنه نوسان غیرمنفی باشند.',
    };
  }

  const omega = Math.sqrt(springK / mass);
  const period = (2 * Math.PI) / omega;
  const frequency = 1 / period;
  const vMax = amplitude * omega;
  const energy = 0.5 * springK * amplitude * amplitude;

  return {
    ok: true,
    formulaLatex: 'T = 2\\pi\\sqrt{\\frac{m}{k}} \\quad , \\quad E = \\frac{1}{2}kA^2 \\quad , \\quad v_{\\max} = A\\omega',
    items: [
      { label: 'دوره تناوب', symbol: 'T', value: formatSci(period), unit: 's' },
      { label: 'بسامد نوسان', symbol: 'f', value: formatSci(frequency), unit: 'Hz' },
      { label: 'بیشینه تندی', symbol: 'v_max', value: formatSci(vMax), unit: 'm/s' },
      { label: 'انرژی مکانیکی کل', symbol: 'E', value: formatSci(energy), unit: 'J' },
    ],
    steps: [
      `بسامد زاویه‌ای: ω = √(k/m) = √(${springK}/${mass}) = ${formatSci(omega)} rad/s`,
      `دوره تناوب: T = 2π / ${formatSci(omega)} = ${formatSci(period)} s`,
      `انرژی کل نوسانگر: E = 0.5 × ${springK} × ${amplitude}² = ${formatSci(energy)} J`,
    ],
  };
}

/**
 * 4. Wave Propagation & Young's Double-Slit Interference
 */
export function calculateWaveAndInterference(
  wavelengthNm: number,
  slitSepMm: number,
  screenDistM: number,
): CalculationResult {
  if (!isFinitePositive(wavelengthNm) || !isFinitePositive(slitSepMm) || !isFinitePositive(screenDistM)) {
    return {
      ok: false,
      error: 'طول موج، فاصله دو شکاف و فاصله پرده باید مقادیر مثبت باشند.',
    };
  }

  const c = 3e8;
  const lambdaM = wavelengthNm * 1e-9;
  const dM = slitSepMm * 1e-3;
  const freq = c / lambdaM;
  const fringeSpacingM = (lambdaM * screenDistM) / dM;
  const fringeSpacingMm = fringeSpacingM * 1e3;

  return {
    ok: true,
    formulaLatex: 'f = \\frac{c}{\\lambda} \\quad , \\quad \\Delta y = \\frac{\\lambda L}{d}',
    items: [
      { label: 'فاصله دو نوار متوالی', symbol: 'Δy', value: formatSci(fringeSpacingMm), unit: 'mm' },
      { label: 'بسامد موج نور', symbol: 'f', value: formatSci(freq), unit: 'Hz' },
      { label: 'طول موج در SI', symbol: 'λ', value: formatSci(lambdaM), unit: 'm' },
    ],
    steps: [
      `تبدیل یکاها به SI: λ = ${wavelengthNm} × 10⁻⁹ m ، d = ${slitSepMm} × 10⁻³ m`,
      `فاصله نوارهای هم‌نام متوالی: Δy = (λ·L)/d = ${formatSci(fringeSpacingMm)} mm`,
    ],
  };
}

/**
 * 5. Atomic (Photoelectric)
 */
export function calculatePhotoelectric(
  wavelengthNm: number,
  workFunctionEv: number,
): CalculationResult {
  if (!isFinitePositive(wavelengthNm) || !isFiniteNonNegative(workFunctionEv)) {
    return {
      ok: false,
      error: 'طول موج نور فرودی باید مثبت و تابع کار غیرمنفی باشد.',
    };
  }

  const hcEvNm = 1239.84;
  const photonEnergyEv = hcEvNm / wavelengthNm;
  const kMaxEv = photonEnergyEv - workFunctionEv;
  const emitted = kMaxEv > 0;
  const thresholdNm = workFunctionEv > 0 ? hcEvNm / workFunctionEv : Infinity;

  return {
    ok: true,
    formulaLatex: 'E_{\\text{photon}} = \\frac{hc}{\\lambda} \\quad , \\quad K_{\\max} = E_{\\text{photon}} - W_0',
    items: [
      { label: 'انرژی هر فوتون', symbol: 'E', value: formatSci(photonEnergyEv), unit: 'eV' },
      {
        label: 'بیشینه انرژی جنبشی الکترون',
        symbol: 'K_max',
        value: emitted ? formatSci(kMaxEv) : '0 (پدیده رخ نمی‌دهد)',
        unit: emitted ? 'eV' : '',
      },
      {
        label: 'طول موج آستانه',
        symbol: 'λ_0',
        value: thresholdNm === Infinity ? '∞' : formatSci(thresholdNm, 1),
        unit: 'nm',
      },
    ],
    steps: [
      `محاسبه انرژی فوتون: E = 1239.84 / ${wavelengthNm} = ${formatSci(photonEnergyEv)} eV`,
      emitted
        ? `چون E > W₀ است، فوتوالکترون گسیل می‌شود: K_max = ${formatSci(photonEnergyEv)} - ${workFunctionEv} = ${formatSci(kMaxEv)} eV`
        : `چون انرژی فوتون (${formatSci(photonEnergyEv)} eV) از تابع کار (${workFunctionEv} eV) کمتر است، الکترون آزاد نمی‌شود.`,
    ],
  };
}

/**
 * 6. Nuclear (Half-Life Decay)
 */
export function calculateNuclearDecay(
  n0: number,
  halfLife: number,
  elapsedTime: number,
): CalculationResult {
  if (!isFinitePositive(n0) || !isFinitePositive(halfLife) || !isFiniteNonNegative(elapsedTime)) {
    return {
      ok: false,
      error: 'تعداد هسته اولیه و نیمه‌عمر باید مثبت و زمان غیرمنفی باشد.',
    };
  }

  const nHalfLives = elapsedTime / halfLife;
  const remaining = n0 * Math.pow(0.5, nHalfLives);
  const decayed = n0 - remaining;
  const percentRemaining = (remaining / n0) * 100;

  return {
    ok: true,
    formulaLatex: 'N(t) = N_0 \\left(\\frac{1}{2}\\right)^{\\frac{t}{T_{1/2}}}',
    items: [
      { label: 'هسته‌های باقی‌مانده', symbol: 'N(t)', value: formatSci(remaining, 2), unit: 'هسته' },
      { label: 'هسته‌های واپاشیده', symbol: 'ΔN', value: formatSci(decayed, 2), unit: 'هسته' },
      { label: 'درصد باقی‌مانده', symbol: '%', value: formatSci(percentRemaining, 2), unit: '%' },
      { label: 'تعداد نیمه‌عمر طی‌شده', symbol: 'n', value: formatSci(nHalfLives, 2), unit: '' },
    ],
    steps: [
      `تعداد نیمه‌عمرها: n = t / T½ = ${elapsedTime} / ${halfLife} = ${formatSci(nHalfLives, 2)}`,
      `هسته‌های باقی‌مانده: N(t) = ${n0} × (0.5)^${formatSci(nHalfLives, 2)} = ${formatSci(remaining, 2)}`,
    ],
  };
}
