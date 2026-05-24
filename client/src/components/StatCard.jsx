import React, { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

function useCountUp(target, duration = 1000) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === 0) { setCount(0); return }
    const start = Date.now()
    const tick = () => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [target, duration])
  return count
}

export default function StatCard({ label, value, icon: Icon, color, suffix = '', trend, trendLabel, loading }) {
  const animatedValue = useCountUp(loading ? 0 : (value || 0))

  if (loading) {
    return (
      <div className="stat-card bg-reddit-card border border-reddit-border rounded-xl p-5">
        <div className="shimmer-line h-4 w-20 mb-4" />
        <div className="shimmer-line h-8 w-16 mb-2" />
        <div className="shimmer-line h-3 w-24" />
      </div>
    )
  }

  return (
    <div className="stat-card card-hover bg-reddit-card border border-reddit-border rounded-xl p-5 cursor-default">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-mono ${
            trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-reddit-subtle'
          }`}>
            {trend > 0 ? <TrendingUp size={12} /> : trend < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="font-display font-bold text-3xl text-reddit-text mb-1">
        {animatedValue}{suffix}
      </div>
      <div className="text-sm text-reddit-subtle">{label}</div>
      {trendLabel && (
        <div className="text-xs text-reddit-subtle/60 mt-1">{trendLabel}</div>
      )}
    </div>
  )
}
