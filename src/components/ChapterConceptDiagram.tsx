import { ChapterId } from '../types/physics';

export function ChapterConceptDiagram({ chapterId }: { chapterId: ChapterId }) {
  switch (chapterId) {
    case 1:
      return (
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
          <svg viewBox="0 0 680 220" className="h-auto w-full" role="img" aria-label="نمودارهای مکان-زمان و سرعت-زمان حرکت با شتاب ثابت">
            {/* Left panel: x-t parabola */}
            <g transform="translate(30, 20)">
              <text x="130" y="14" textAnchor="middle" fill="currentColor" className="text-slate-700 dark:text-slate-200" fontSize="12" fontWeight="700">
                نمودار مکان - زمان (شتاب مثبت)
              </text>
              <line x1="25" y1="165" x2="265" y2="165" stroke="#64748b" strokeWidth="1.5" />
              <line x1="25" y1="165" x2="25" y2="30" stroke="#64748b" strokeWidth="1.5" />
              <path d="M 25 165 Q 145 155 250 38" fill="none" stroke="#0ea5e9" strokeWidth="3" />
              <line x1="125" y1="128" x2="215" y2="68" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" />
              <circle cx="170" cy="98" r="4" fill="#f59e0b" />
              <text x="176" y="114" fill="#f59e0b" fontSize="11" fontFamily="JetBrains Mono, monospace">شیب مماس = v</text>
              <text x="260" y="182" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">t(s)</text>
              <text x="15" y="34" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">x</text>
            </g>

            {/* Right panel: v-t area */}
            <g transform="translate(360, 20)">
              <text x="140" y="14" textAnchor="middle" fill="currentColor" className="text-slate-700 dark:text-slate-200" fontSize="12" fontWeight="700">
                نمودار سرعت - زمان (مساحت = Δx)
              </text>
              <line x1="25" y1="165" x2="275" y2="165" stroke="#64748b" strokeWidth="1.5" />
              <line x1="25" y1="165" x2="25" y2="30" stroke="#64748b" strokeWidth="1.5" />
              <polygon points="25,135 255,48 255,165 25,165" fill="rgba(14,165,233,0.18)" />
              <line x1="25" y1="135" x2="255" y2="48" stroke="#0ea5e9" strokeWidth="3" />
              <text x="148" y="138" textAnchor="middle" fill="#0ea5e9" fontSize="12" fontFamily="JetBrains Mono, monospace">
                مساحت = Δx
              </text>
              <text x="110" y="82" fill="#38bdf8" fontSize="11" fontFamily="JetBrains Mono, monospace">شیب = a</text>
              <text x="270" y="182" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">t(s)</text>
              <text x="15" y="34" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">v</text>
            </g>
          </svg>
          <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            رابطه هندسی شیب و مساحت زیر نمودار در تحلیل حرکت با شتاب ثابت
          </figcaption>
        </figure>
      );

    case 2:
      return (
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
          <svg viewBox="0 0 680 220" className="h-auto w-full" role="img" aria-label="نمودار بردارهای سرعت و شتاب مرکزگرا در حرکت دایره‌ای">
            <g transform="translate(160, 110)">
              <circle cx="0" cy="0" r="76" fill="none" stroke="rgba(245,158,11,0.35)" strokeWidth="2" strokeDasharray="6 4" />
              <circle cx="0" cy="0" r="5" fill="#94a3b8" />
              <text x="-12" y="18" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">O</text>
              {/* Radius line */}
              <line x1="0" y1="0" x2="76" y2="0" stroke="#64748b" strokeWidth="1.5" />
              <text x="38" y="16" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">r</text>
              {/* Moving body */}
              <circle cx="76" cy="0" r="10" fill="#f59e0b" />
              {/* Tangent velocity vector */}
              <line x1="76" y1="0" x2="76" y2="-75" stroke="#0ea5e9" strokeWidth="3" />
              <polygon points="71,-70 76,-84 81,-70" fill="#0ea5e9" />
              <text x="90" y="-65" fill="#0ea5e9" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">v (مماسی)</text>
              {/* Centripetal acceleration vector */}
              <line x1="76" y1="0" x2="18" y2="0" stroke="#f43f5e" strokeWidth="3" />
              <polygon points="22,-5 8,0 22,5" fill="#f43f5e" />
              <text x="36" y="-12" fill="#f43f5e" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">a_c</text>
            </g>

            {/* Right side Free-body summary */}
            <g transform="translate(360, 42)">
              <rect width="275" height="136" rx="10" fill="rgba(245,158,11,0.08)" stroke="rgba(245,158,11,0.35)" />
              <text x="137" y="30" textAnchor="middle" fill="#f59e0b" fontSize="13" fontWeight="700">
                دینامیک مسیر دایره‌ای
              </text>
              <text x="137" y="60" textAnchor="middle" fill="currentColor" className="text-slate-700 dark:text-slate-200" fontSize="12" fontFamily="JetBrains Mono, monospace">
                v ⊥ a_c  (زاویه ۹۰ درجه)
              </text>
              <text x="137" y="88" textAnchor="middle" fill="currentColor" className="text-slate-700 dark:text-slate-200" fontSize="12" fontFamily="JetBrains Mono, monospace">
                F_c = m v² / r = m r ω²
              </text>
              <text x="137" y="116" textAnchor="middle" fill="#94a3b8" fontSize="11">
                جهت شتاب همواره به سوی مرکز دایره است
              </text>
            </g>
          </svg>
          <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            عمود بودن بردار سرعت خطی بر بردار شتاب و نیروی مرکزگرا در حرکت دایره‌ای یکنواخت
          </figcaption>
        </figure>
      );

    case 3:
      return (
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
          <svg viewBox="0 0 680 210" className="h-auto w-full" role="img" aria-label="نمودار دامنه و طول موج در حرکت نوسانی و موجی">
            <line x1="40" y1="110" x2="640" y2="110" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
            <path
              d="M 40 110 Q 95 25 150 110 T 260 110 T 370 110 T 480 110 T 590 110"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="3"
            />
            {/* Amplitude marker */}
            <line x1="95" y1="110" x2="95" y2="67" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="95" cy="67" r="4" fill="#f59e0b" />
            <text x="104" y="85" fill="#f59e0b" fontSize="12" fontFamily="JetBrains Mono, monospace">A (دامنه)</text>
            {/* Wavelength marker */}
            <line x1="95" y1="38" x2="315" y2="38" stroke="#8b5cf6" strokeWidth="2" />
            <line x1="95" y1="32" x2="95" y2="44" stroke="#8b5cf6" strokeWidth="2" />
            <line x1="315" y1="32" x2="315" y2="44" stroke="#8b5cf6" strokeWidth="2" />
            <text x="205" y="28" textAnchor="middle" fill="#8b5cf6" fontSize="12" fontFamily="JetBrains Mono, monospace">
              λ (طول موج = فاصله دو قله متوالی)
            </text>
            {/* Propagation */}
            <line x1="450" y1="175" x2="590" y2="175" stroke="#06b6d4" strokeWidth="2" />
            <polygon points="586,170 598,175 586,180" fill="#06b6d4" />
            <text x="520" y="195" textAnchor="middle" fill="#06b6d4" fontSize="11" fontFamily="JetBrains Mono, monospace">
              جهت انتشار موج (v = fλ)
            </text>
          </svg>
          <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            نمایش دامنه (A) و طول موج (λ) در یک موج عرضی سینوسی
          </figcaption>
        </figure>
      );

    case 4:
      return (
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
          <svg viewBox="0 0 680 220" className="h-auto w-full" role="img" aria-label="نمودار شکست نور در مرز دو محیط شفاف">
            {/* Medium 2 */}
            <rect x="40" y="110" width="600" height="90" fill="rgba(16,185,129,0.12)" />
            <line x1="40" y1="110" x2="640" y2="110" stroke="#10b981" strokeWidth="2" />
            {/* Normal line */}
            <line x1="320" y1="20" x2="320" y2="195" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
            {/* Incident ray */}
            <line x1="185" y1="25" x2="320" y2="110" stroke="#f59e0b" strokeWidth="3" />
            <polygon points="246,59 258,71 241,68" fill="#f59e0b" />
            {/* Refracted ray (closer to normal n2 > n1) */}
            <line x1="320" y1="110" x2="395" y2="195" stroke="#10b981" strokeWidth="3" />
            <polygon points="362,150 368,165 354,158" fill="#10b981" />
            <text x="275" y="60" fill="#f59e0b" fontSize="12" fontFamily="JetBrains Mono, monospace">θ₁ (تابش)</text>
            <text x="342" y="168" fill="#10b981" fontSize="12" fontFamily="JetBrains Mono, monospace">θ₂ (شکست)</text>
            <text x="70" y="50" fill="#94a3b8" fontSize="12" fontFamily="JetBrains Mono, monospace">محیط رقیق‌تر (n₁)</text>
            <text x="70" y="145" fill="#10b981" fontSize="12" fontFamily="JetBrains Mono, monospace">محیط غلیظ‌تر (n₂ &gt; n₁)</text>
            <text x="530" y="88" textAnchor="middle" fill="currentColor" className="text-slate-700 dark:text-slate-200" fontSize="12" fontFamily="JetBrains Mono, monospace">
              n₁ sinθ₁ = n₂ sinθ₂
            </text>
          </svg>
          <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            نزدیک شدن پرتو شکست به خط عمود هنگام ورود موج از محیط رقیق‌تر به محیط غلیظ‌تر
          </figcaption>
        </figure>
      );

    case 5:
      return (
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
          <svg viewBox="0 0 680 220" className="h-auto w-full" role="img" aria-label="نمودار ترازهای انرژی اتم هیدروژن و گذار فوتونی">
            {[
              { n: 4, e: '-0.85 eV', y: 34 },
              { n: 3, e: '-1.51 eV', y: 68 },
              { n: 2, e: '-3.40 eV', y: 118 },
              { n: 1, e: '-13.6 eV', y: 185 },
            ].map((lvl) => (
              <g key={lvl.n}>
                <line x1="120" y1={lvl.y} x2="490" y2={lvl.y} stroke="#8b5cf6" strokeWidth="2.2" />
                <text x="104" y={lvl.y + 4} textAnchor="end" fill="#8b5cf6" fontSize="12" fontFamily="JetBrains Mono, monospace">
                  n = {lvl.n}
                </text>
                <text x="506" y={lvl.y + 4} fill="#94a3b8" fontSize="12" fontFamily="JetBrains Mono, monospace">
                  E = {lvl.e}
                </text>
              </g>
            ))}
            {/* Transition 3 -> 2 (Balmer H-alpha) */}
            <line x1="250" y1="68" x2="250" y2="112" stroke="#f43f5e" strokeWidth="2.5" />
            <polygon points="245,108 250,118 255,108" fill="#f43f5e" />
            <text x="262" y="96" fill="#f43f5e" fontSize="11" fontFamily="JetBrains Mono, monospace">656 nm (بالمر)</text>
            {/* Transition 2 -> 1 (Lyman) */}
            <line x1="380" y1="118" x2="380" y2="179" stroke="#38bdf8" strokeWidth="2.5" />
            <polygon points="375,175 380,185 385,175" fill="#38bdf8" />
            <text x="392" y="154" fill="#38bdf8" fontSize="11" fontFamily="JetBrains Mono, monospace">لیمان (فرابنفش)</text>
          </svg>
          <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            ترازهای گسسته انرژی در مدل اتمی بور و گسیل فوتون با طول موج مشخص هنگام سقوط الکترون
          </figcaption>
        </figure>
      );

    case 6:
      return (
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
          <svg viewBox="0 0 680 220" className="h-auto w-full" role="img" aria-label="منحنی نیمه‌عمر و واپاشی نمایی هسته‌های پرتوزا">
            <line x1="70" y1="180" x2="620" y2="180" stroke="#64748b" strokeWidth="1.5" />
            <line x1="70" y1="180" x2="70" y2="25" stroke="#64748b" strokeWidth="1.5" />
            {/* Exponential curve N0 -> N0/2 -> N0/4 -> N0/8 */}
            <path
              d="M 70 40 C 130 95, 175 110, 210 110 C 265 110, 310 145, 350 145 C 410 145, 455 162, 490 162 C 535 162, 575 171, 605 171"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="3"
            />
            {[
              { x: 70, y: 40, tx: '0', ty: 'N₀' },
              { x: 210, y: 110, tx: 'T½', ty: 'N₀/2' },
              { x: 350, y: 145, tx: '2T½', ty: 'N₀/4' },
              { x: 490, y: 162, tx: '3T½', ty: 'N₀/8' },
            ].map((pt) => (
              <g key={pt.tx}>
                <line x1={pt.x} y1={pt.y} x2={pt.x} y2="180" stroke="#94a3b8" strokeDasharray="3 3" />
                <circle cx={pt.x} cy={pt.y} r="4.5" fill="#f43f5e" />
                <text x={pt.x} y="198" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  {pt.tx}
                </text>
                <text x={pt.x + 8} y={pt.y - 6} fill="#f43f5e" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  {pt.ty}
                </text>
              </g>
            ))}
          </svg>
          <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            کاهش نمایی تعداد هسته‌های پرتوزای فعال در گذر نیمه‌عمرهای متوالی
          </figcaption>
        </figure>
      );
  }
}
