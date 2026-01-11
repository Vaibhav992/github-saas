interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Logo({ size = 'md', className = '' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  }

  const iconSizes = {
    sm: 16,
    md: 24,
    lg: 32
  }

  return (
    <div className={`relative ${sizeClasses[size]} bg-gradient-to-br from-purple-600 via-pink-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-300 group ${className}`}>
      {/* Main Logo Symbol */}
      <div className="relative z-10">
        <svg 
          width={iconSizes[size]} 
          height={iconSizes[size]} 
          viewBox="0 0 24 24" 
          fill="none" 
          className="text-white group-hover:scale-110 transition-transform duration-300"
        >
          {/* AI Brain + Code Symbol */}
          <path 
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" 
            fill="currentColor"
            opacity="0.2"
          />
          {/* Neural Network Nodes */}
          <circle cx="8" cy="8" r="1.5" fill="currentColor" opacity="0.8" />
          <circle cx="16" cy="8" r="1.5" fill="currentColor" opacity="0.8" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <circle cx="8" cy="16" r="1.5" fill="currentColor" opacity="0.8" />
          <circle cx="16" cy="16" r="1.5" fill="currentColor" opacity="0.8" />
          {/* Neural Connections */}
          <path d="M8 8L12 12L16 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          <path d="M8 16L12 12L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          <path d="M8 8L8 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
          <path d="M16 8L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
        </svg>
      </div>
      
      {/* Subtle Glow Effect */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-400/30 to-pink-400/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Corner Accent */}
      <div className="absolute top-0 right-0 w-3 h-3 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-bl-lg opacity-80" />
    </div>
  )
}

