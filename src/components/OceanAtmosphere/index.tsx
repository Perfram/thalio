import React from 'react'

const OCEAN_BUBBLES = [
  { left: '12%', bottom: '8%', size: 'size-2', color: 'bg-primary-100/50', duration: 10, delay: 0 },
  { left: '38%', bottom: '5%', size: 'size-2.5', color: 'bg-primary-100/40', duration: 9, delay: 1.4 },
  { left: '62%', bottom: '10%', size: 'size-2', color: 'bg-primary-200/45', duration: 11, delay: 2.8 },
  { left: '81%', bottom: '6%', size: 'size-1.5', color: 'bg-primary-100/55', duration: 8, delay: 0.7 },
  { left: '24%', bottom: '12%', size: 'size-1.5', color: 'bg-primary-200/40', duration: 10, delay: 3.6 },
  { left: '7%', bottom: '4%', size: 'size-2.5', color: 'bg-primary-100/35', duration: 12, delay: 4.2 },
  { left: '52%', bottom: '7%', size: 'size-3', color: 'bg-primary-200/30', duration: 13, delay: 2.1 },
  { left: '69%', bottom: '2%', size: 'size-2', color: 'bg-primary-200/40', duration: 11.5, delay: 3.2 },
  { left: '88%', bottom: '13%', size: 'size-1.5', color: 'bg-primary-200/50', duration: 7, delay: 0.9 },
  { left: '45%', bottom: '11%', size: 'size-2', color: 'bg-primary-100/40', duration: 10.5, delay: 5.5 },
] as const

/** Shared surface → abyss ocean layers (footer + home hero). */
export const OceanAtmosphere: React.FC = () => {
  return (
    <>
      {/* Ocean depth: surface → abyss */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--background)_0%,var(--color-primary-200)_18%,var(--color-primary-700)_48%,var(--color-primary-950)_72%,#001018_100%)]"
      />
      {/* Soft surface shimmer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_50%_0%,rgb(255_255_255/45%)_0%,transparent_70%)] motion-safe:animate-ocean-surface"
      />
      {/* God rays filtering down */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 motion-safe:animate-ocean-rays [background:repeating-linear-gradient(105deg,transparent_0_8%,rgb(178_233_255/18%)_10%,transparent_14%_28%)] mask-[linear-gradient(180deg,rgb(0_0_0/55%)_0%,transparent_75%)]"
      />
      {/* Drifting caustics near the wordmark */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] opacity-30 motion-safe:animate-ocean-caustics [background:radial-gradient(ellipse_40%_30%_at_20%_60%,rgb(109_217_255/35%),transparent_55%),radial-gradient(ellipse_35%_25%_at_75%_40%,rgb(178_233_255/28%),transparent_50%),radial-gradient(ellipse_50%_35%_at_50%_80%,rgb(32_200_255/22%),transparent_60%)]"
      />
      {/* Rising bubbles — two phases per stream so they never gap */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {OCEAN_BUBBLES.flatMap((bubble, i) =>
          [0, 0.5].map((phase) => (
            <span
              key={`${i}-${phase}`}
              className={`absolute rounded-full motion-safe:animate-ocean-bubble ${bubble.size} ${bubble.color}`}
              style={{
                left: bubble.left,
                bottom: bubble.bottom,
                animationDuration: `${bubble.duration}s`,
                animationDelay: `${-(bubble.duration * phase + bubble.delay)}s`,
              }}
            />
          )),
        )}
      </div>
    </>
  )
}
