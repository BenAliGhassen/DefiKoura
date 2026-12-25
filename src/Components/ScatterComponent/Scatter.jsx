import React from 'react'
import './ScatterCss.css'

// Icons scattered behind the content, only for decoration.
// items: [Icon, x (%), y (%), size (px), rotation (deg), props]
function Scatter({ items, className = '' }) {
  return (
    <div className={`scatter ${className}`} aria-hidden='true'>
      {items.map(([Icon, x, y, size, rotation = 0, props], index) => (
        <span key={index} style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${rotation}deg)` }}>
          <Icon size={size} {...props} />
        </span>
      ))}
    </div>
  )
}

export default Scatter
