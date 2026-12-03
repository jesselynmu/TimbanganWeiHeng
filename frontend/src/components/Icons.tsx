/** Ikon SVG sederhana (tanpa library). Warna mengikuti warna teks (currentColor). */

interface IconProps {
  className?: string
}

function Svg({ className = 'h-5 w-5', children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function ScaleIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="4" r="2" />
      <path d="M12 6v3" />
      <rect x="4" y="9" width="16" height="11" rx="3.5" />
      <path d="M9 14.5h6" />
    </Svg>
  )
}

export function BluetoothIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m7 7 10 10-5 5V2l5 5L7 17" />
    </Svg>
  )
}

export function HistoryIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </Svg>
  )
}

export function LogoutIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </Svg>
  )
}

export function CheckCircleIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M22 11.1V12a10 10 0 1 1-5.9-9.1" />
      <path d="m22 4-10 10-3-3" />
    </Svg>
  )
}

export function AlertIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </Svg>
  )
}

export function EyeIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  )
}

export function EyeOffIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-3.2 4.3" />
      <path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M2 2l20 20" />
      <path d="M14.1 14.1a3 3 0 1 1-4.2-4.2" />
    </Svg>
  )
}

export function LockIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </Svg>
  )
}

export function ResetIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </Svg>
  )
}

export function InboxIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z" />
    </Svg>
  )
}

/** Baterai dengan 4 batang. level 0-4. */
export function BatteryIcon({ level, className = 'h-4 w-7' }: { level: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 16" className={className} aria-label={`Baterai ${level} dari 4`} role="img">
      <rect x="1" y="1" width="26" height="14" rx="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="28.5" y="5" width="2.5" height="6" rx="1" fill="currentColor" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={4 + i * 5.5}
          y="4.5"
          width="4"
          height="7"
          rx="1"
          fill="currentColor"
          opacity={i < level ? 1 : 0.2}
        />
      ))}
    </svg>
  )
}