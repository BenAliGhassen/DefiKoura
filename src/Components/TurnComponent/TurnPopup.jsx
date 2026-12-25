import React, { useEffect, useState } from 'react'
import { useLang } from '../../Data/Lang'
import './TurnCss.css'

export const TURN_DELAY = 1300;

// Shows "Au tour de ..." each time the player changes. The timer waits (pause comes from useRound).
function TurnPopup({ player, name, pause }) {
  const { t } = useLang()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (pause(TURN_DELAY, () => setShown(false))) setShown(true)
  }, [player, pause])

  if (!shown) return null

  return (
    <div className='turnLayer' role='status'>
      <div key={player} className={`turnCard turn${player}`}>{t.turn(name)}</div>
    </div>
  )
}

export default TurnPopup
