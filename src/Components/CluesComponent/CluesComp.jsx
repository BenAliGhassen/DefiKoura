import React from 'react'
import './CluesCss.css'

// visible: number of clues already shown
function CluesComp({ clues, visible }) {
  return (
    <ol className='clues'>
      {clues.map((clue, index) => (
        <li key={clue} className={index < visible ? 'clue' : 'clue clueHidden'}>
          {index < visible ? clue : '?'}
        </li>
      ))}
    </ol>
  )
}

export default CluesComp
