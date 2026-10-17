import { Star } from 'lucide-react'
import { classNames } from '../lib/utils'

interface StarRatingProps {
  rating: number
  size?: 'sm' | 'md' | 'lg'
  showCount?: boolean
  count?: number
  className?: string
}

export default function StarRating({ rating, size = 'sm', showCount = false, count, className }: StarRatingProps) {
  const sizes = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-5 w-5' }
  const starSize = sizes[size]

  return (
    <div className={classNames('flex items-center gap-1', className)}>
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={classNames(
              starSize,
              i <= Math.round(rating) ? 'fill-accent-400 text-accent-400' : 'fill-gray-200 text-gray-200'
            )}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-gray-600">{rating.toFixed(1)}</span>
      {showCount && count !== undefined && (
        <span className="text-xs text-gray-400">({count})</span>
      )}
    </div>
  )
}
