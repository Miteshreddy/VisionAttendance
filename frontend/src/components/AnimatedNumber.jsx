import React, { useEffect, useState, useRef } from 'react'

export default function AnimatedNumber({ value, duration = 800, prefix = '', suffix = '', decimals = 0 }) {
  const [displayValue, setDisplayValue] = useState(0)
  const prevValueRef = useRef(0)

  useEffect(() => {
    let startVal = prevValueRef.current
    let targetVal = typeof value === 'number' ? value : parseFloat(value) || 0
    if (isNaN(targetVal)) targetVal = 0

    if (startVal === targetVal) {
      setDisplayValue(targetVal)
      return
    }

    const startTime = performance.now()

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // Smooth easeOutExpo curve
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const current = startVal + (targetVal - startVal) * ease

      setDisplayValue(current)

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        prevValueRef.current = targetVal
        setDisplayValue(targetVal)
      }
    }

    requestAnimationFrame(animate)
  }, [value, duration])

  const formatted = decimals > 0 
    ? displayValue.toFixed(decimals) 
    : Math.round(displayValue).toString()

  return (
    <span className="animated-number">
      {prefix}{formatted}{suffix}
    </span>
  )
}
