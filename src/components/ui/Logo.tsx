import { Link } from 'react-router-dom'

interface LogoProps {
  size?: 'sm' | 'md'
  linkTo?: string
  hideText?: boolean
}

export default function Logo({ size = 'md', linkTo = '/', hideText = false }: LogoProps) {
  const iconSize = size === 'sm' ? 28 : 32
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl'

  return (
    <Link to={linkTo} className="flex items-center gap-2.5">
      <div style={{ width: iconSize, height: iconSize }} className="shrink-0">
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="40" height="40" rx="12" fill="url(#logo-grad)" />
          <path d="M20 10L28 15V25L20 30L12 25V15L20 10Z" fill="white" fillOpacity="0.9" />
          <path d="M20 14L24 16.5V21.5L20 24L16 21.5V16.5L20 14Z" fill="url(#logo-grad)" />
          <defs>
            <linearGradient id="logo-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8B5CF6" />
              <stop offset="1" stopColor="#6C3AED" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {!hideText && (
        <span className={`font-display font-bold ${textSize} tracking-tight whitespace-nowrap`}>
          Insure<span className="text-purple-600">One</span>
        </span>
      )}
    </Link>
  )
}
