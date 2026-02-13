export function TableGridSVG({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Grid lines */}
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        </pattern>
        <linearGradient id="tableGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#grid)" />
      
      {/* Table structure with gradient */}
      <rect x="50" y="50" width="300" height="300" fill="url(#tableGradient)" stroke="currentColor" strokeWidth="2" />
      
      {/* Horizontal dividers */}
      <line x1="50" y1="150" x2="350" y2="150" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="50" y1="250" x2="350" y2="250" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      
      {/* Vertical dividers */}
      <line x1="150" y1="50" x2="150" y2="350" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="250" y1="50" x2="250" y2="350" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      
      {/* Corner accents */}
      <circle cx="50" cy="50" r="4" fill="currentColor" />
      <circle cx="350" cy="50" r="4" fill="currentColor" />
      <circle cx="50" cy="350" r="4" fill="currentColor" />
      <circle cx="350" cy="350" r="4" fill="currentColor" />
      
      {/* Inner cell highlights */}
      <rect x="52" y="52" width="96" height="96" fill="currentColor" opacity="0.05" />
      <rect x="152" y="52" width="96" height="96" fill="currentColor" opacity="0.05" />
      <rect x="252" y="52" width="96" height="96" fill="currentColor" opacity="0.05" />
    </svg>
  )
}

