export function SystematicPatternSVG({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 600"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="systematic" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
          {/* Symmetrical pattern */}
          <rect x="0" y="0" width="50" height="50" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
          <rect x="50" y="50" width="50" height="50" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
        </pattern>
      </defs>
      <rect width="600" height="600" fill="url(#systematic)" />
      
      {/* Central organized structure */}
      <g transform="translate(200, 200)">
        {/* Main grid */}
        <rect x="0" y="0" width="200" height="200" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3" />
        
        {/* Organized cells */}
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={col * 66.67}
              y={row * 66.67}
              width="66.67"
              height="66.67"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.2"
            />
          ))
        )}
        
        {/* Connecting lines showing organization */}
        <line x1="33.33" y1="0" x2="33.33" y2="200" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <line x1="166.67" y1="0" x2="166.67" y2="200" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <line x1="0" y1="33.33" x2="200" y2="33.33" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <line x1="0" y1="166.67" x2="200" y2="166.67" stroke="currentColor" strokeWidth="1" opacity="0.2" />
      </g>
    </svg>
  )
}

