import React from 'react'

function Book({ size, color = '#1f7fc4' }) {
  return (
    <svg width={size} height={size} viewBox='0 0 64 64'>
      <path d='M12 12 Q12 6 18 6 H52 V48 H18 Q12 48 12 54 Z' fill={color} />
      <path d='M12 54 Q12 48 18 48 H52 V58 H18 Q12 58 12 54 Z' fill='#f4efe0' stroke={color} strokeWidth='2.5' />
      <path d='M20 6 V48' stroke='rgba(0,0,0,.25)' strokeWidth='2.5' />
      <rect x='27' y='16' width='18' height='4' rx='2' fill='white' />
      <rect x='27' y='25' width='12' height='4' rx='2' fill='white' />
    </svg>
  )
}

export default Book
