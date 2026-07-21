import React from 'react'

type AudienceSwitcherHintProps = {
  label: string
}

/** Handwritten callout with a curved arrow aimed at the audience picker. */
export const AudienceSwitcherHint: React.FC<AudienceSwitcherHintProps> = ({ label }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-full z-20 hidden w-36 -translate-y-[70%] select-none sm:block md:w-40"
    >
      <p className="font-handwriting ml-10 -rotate-6 text-left leading-none text-primary-950 text-xl">
        {label}
      </p>
      {/* Curve starts under the label and ends pointing left into the radio */}
      <svg
        viewBox="0 0 100 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="-mt-1 -ml-3 h-16 w-24 text-primary-950 md:h-[4.5rem] md:w-28"
      >
        <path
          d="M72 10C68 28 48 48 14 42"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M26 34L12 42L28 50"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
