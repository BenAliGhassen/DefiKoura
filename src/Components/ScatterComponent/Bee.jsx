import React from 'react'

function Bee({ size }) {
  return (
    <svg width={size} height={size} viewBox='0 0 64 64'>
      <g stroke='#3a2a00' strokeWidth='2' strokeLinejoin='round' strokeLinecap='round'>
        <ellipse cx='27' cy='19' rx='8' ry='13' fill='#dff4ff' transform='rotate(-22 27 19)' />
        <ellipse cx='40' cy='19' rx='8' ry='13' fill='#dff4ff' transform='rotate(18 40 19)' />
        <ellipse cx='33' cy='39' rx='20' ry='14' fill='#ffc928' />
        <path d='M25 26.5 C21 34 21 44 25 51.5 M35 25.5 C31.5 34 31.5 44 35 52.5' fill='none' strokeWidth='5' />
        <path d='M13 39 L6 39' />
        <path d='M48 29 C50 23 54 21 57 22 M51 33 C54 28 57 27 60 28' fill='none' />
        <circle cx='46' cy='37' r='2' fill='#3a2a00' stroke='none' />
      </g>
    </svg>
  )
}

export default Bee
