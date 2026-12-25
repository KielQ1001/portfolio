import { motion } from 'framer-motion'
import { ArrowLeft, Moon, Sunrise, Sunset } from 'lucide-react'
import { windowViewPresets } from '../data/windowViewData'

const TIME_ICONS = {
  morning: Sunrise,
  goldenHour: Sunset,
  night: Moon,
}

const STARS = [
  { cx: 110, cy: 78, r: 2.1, delay: 0 },
  { cx: 185, cy: 130, r: 1.5, delay: 0.4 },
  { cx: 295, cy: 62, r: 2.2, delay: 0.8 },
  { cx: 380, cy: 112, r: 1.6, delay: 0.2 },
  { cx: 470, cy: 86, r: 2.0, delay: 1.1 },
  { cx: 590, cy: 70, r: 1.8, delay: 0.6 },
  { cx: 695, cy: 118, r: 2.3, delay: 0.9 },
  { cx: 790, cy: 84, r: 1.5, delay: 0.3 },
  { cx: 880, cy: 132, r: 2.0, delay: 1.2 },
  { cx: 940, cy: 76, r: 1.7, delay: 0.5 },
]

const BUILDINGS = [
  { x: 32, y: 392, w: 68, h: 168 },
  { x: 112, y: 355, w: 78, h: 205 },
  { x: 204, y: 410, w: 62, h: 150 },
  { x: 280, y: 378, w: 84, h: 182 },
  { x: 382, y: 344, w: 72, h: 216 },
  { x: 470, y: 398, w: 80, h: 162 },
  { x: 568, y: 365, w: 88, h: 195 },
  { x: 672, y: 332, w: 74, h: 228 },
  { x: 762, y: 388, w: 86, h: 172 },
  { x: 864, y: 360, w: 72, h: 200 },
  { x: 946, y: 404, w: 54, h: 156 },
]

export default function WindowViewScene({
  timeOfDay,
  onChangeTimeOfDay,
  onBackToDesk,
}) {
  const preset =
    windowViewPresets.find((item) => item.id === timeOfDay) ||
    windowViewPresets[1]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="no-print fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-stone-950"
    >
      {/* Full-viewport stylized SVG vista */}
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={`Window view showing ${preset.label} skyline`}
      >
        <defs>
          <linearGradient id="windowSkyView" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={preset.skyStops[0]} />
            <stop offset="38%" stopColor={preset.skyStops[1]} />
            <stop offset="76%" stopColor={preset.skyStops[2]} />
            <stop offset="100%" stopColor={preset.skyStops[3]} />
          </linearGradient>

          <radialGradient id="celestialGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={preset.sun.glow} stopOpacity="0.65" />
            <stop offset="100%" stopColor={preset.sun.glow} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#windowSkyView)" />

        {/* Twinkling stars at night */}
        {preset.showStars && (
          <g>
            {STARS.map((star, index) => (
              <motion.circle
                key={index}
                cx={star.cx}
                cy={star.cy}
                r={star.r}
                fill="#f8fafc"
                initial={{ opacity: 0.25 }}
                animate={{ opacity: [0.25, 0.95, 0.25] }}
                transition={{
                  duration: 3.4,
                  delay: star.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </g>
        )}

        {/* Sun / Moon */}
        <circle
          cx={preset.sun.cx}
          cy={preset.sun.cy}
          r={preset.sun.r * 3.1}
          fill="url(#celestialGlow)"
        />
        <circle
          cx={preset.sun.cx}
          cy={preset.sun.cy}
          r={preset.sun.r}
          fill={preset.sun.fill}
        />

        {/* Slowly drifting stylized clouds */}
        <motion.g
          fill={preset.cloudColor}
          opacity={preset.cloudOpacity}
          animate={{ x: [0, 26, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="220" cy="180" rx="88" ry="20" />
          <ellipse cx="268" cy="170" rx="58" ry="18" />
          <ellipse cx="760" cy="210" rx="96" ry="22" />
          <ellipse cx="810" cy="198" rx="60" ry="18" />
        </motion.g>

        {/* Layered hills */}
        <path
          d="M0 370 Q180 310 380 356 T780 342 T1000 364 L1000 560 L0 560 Z"
          fill={preset.farHill}
        />
        <path
          d="M0 412 Q240 365 500 404 T1000 392 L1000 560 L0 560 Z"
          fill={preset.nearHill}
        />

        {/* Skyline silhouette + warm apartment windows */}
        <g>
          {BUILDINGS.map((b, idx) => (
            <g key={idx}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                fill={preset.skylineColor}
              />
              {/* Tiny glowing windows */}
              {[0, 1, 2, 3].map((row) =>
                [0, 1, 2].map((col) => {
                  const isLit = (idx + row * 3 + col) % 2 === 0
                  if (!isLit) return null
                  return (
                    <rect
                      key={`${row}-${col}`}
                      x={b.x + 12 + col * 18}
                      y={b.y + 18 + row * 24}
                      width="8"
                      height="11"
                      rx="1"
                      fill="#fde68a"
                      opacity={preset.buildingLightsOpacity}
                    />
                  )
                }),
              )}
            </g>
          ))}
        </g>
      </svg>

      {/* Foreground architectural window sash frame */}
      <div className="pointer-events-none absolute inset-0 border-[14px] border-stone-900/95 shadow-[inset_0_0_80px_rgba(0,0,0,0.45)] sm:border-[22px]">
        <div className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 bg-stone-900/85 shadow-lg" />
        <div className="absolute inset-x-0 top-[56%] h-2 -translate-y-1/2 bg-stone-900/80 shadow-lg" />
      </div>

      {/* Top navigation & ambient metadata */}
      <div className="relative z-10 flex items-center justify-between p-6 sm:p-9">
        <button
          type="button"
          onClick={onBackToDesk}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-stone-950/75 px-4 py-2 text-xs font-medium text-stone-100 shadow-lg backdrop-blur-md transition hover:border-amber-300/60 hover:bg-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <ArrowLeft className="h-4 w-4 text-amber-300" />
          <span>Back to desk</span>
          <kbd className="ml-1 hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-stone-300 sm:inline">
            Esc
          </kbd>
        </button>

        <div className="rounded-full border border-white/15 bg-stone-950/70 px-4 py-2 text-right backdrop-blur-md">
          <div className="text-xs font-medium text-stone-100">
            {preset.time} · {preset.weather}
          </div>
          <div className="hidden text-[11px] text-stone-400 sm:block">
            {preset.location}
          </div>
        </div>
      </div>

      {/* Bottom caption + Time-of-day selector */}
      <div className="relative z-10 flex flex-col items-center gap-3 p-6 pb-8 sm:p-9">
        <p className="max-w-xl rounded-2xl border border-white/15 bg-stone-950/65 px-5 py-2.5 text-center text-sm text-stone-100 shadow-xl backdrop-blur-md">
          {preset.caption}
        </p>

        <div
          role="group"
          aria-label="Time of day lighting"
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-stone-950/80 p-1.5 shadow-2xl backdrop-blur-md"
        >
          {windowViewPresets.map((item) => {
            const Icon = TIME_ICONS[item.id] || Sunrise
            const isSelected = item.id === preset.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTimeOfDay(item.id)}
                className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  isSelected
                    ? 'bg-amber-300 text-stone-950 shadow'
                    : 'text-stone-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
