export default function Logo({ className = '', showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 shadow-lg shadow-brand-600/30">
        <svg viewBox="0 0 100 100" className="h-5 w-5" fill="none">
          <path d="M30 35 L50 65 L70 35" stroke="white" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="5" fill="white" />
        </svg>
      </div>
      {showText && (
        <span className="text-xl font-bold tracking-tight text-gray-900">
          Smart<span className="text-brand-600">Buy</span>
        </span>
      )}
    </div>
  )
}
