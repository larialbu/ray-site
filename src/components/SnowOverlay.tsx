import { useMemo } from 'react'

interface SnowOverlayProps {
  active: boolean
}

export function SnowOverlay({ active }: SnowOverlayProps) {
  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        size: 3 + (i % 4) * 1.5,
        duration: 9 + (i % 7) * 2.1,
        delay: -((i * 1.7) % 12),
        opacity: 0.25 + (i % 4) * 0.14,
      })),
    []
  )

  if (!active) return null

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      aria-hidden="true"
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snow-flake absolute -top-4 rounded-full bg-[#b9c4b8]"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
