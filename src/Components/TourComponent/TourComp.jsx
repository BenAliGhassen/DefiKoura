import React from 'react'
import { getMode } from '../../Data/Modes'
import { useLang } from '../../Data/Lang'

function TourComp({joueur}) {
  const { t } = useLang()
  const say = t.tour[getMode().id] || t.tour.general
  return (
    <div>
        <h2>{say(joueur)}</h2>
    </div>
  )
}

export default TourComp