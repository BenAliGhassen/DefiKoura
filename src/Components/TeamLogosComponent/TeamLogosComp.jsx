import React, { useState } from 'react'
import { FaArrowRight } from "react-icons/fa";
import { useLang } from '../../Data/Lang';
import { logosOf, nameIn } from '../../Data/Names';
import './TeamLogoCss.css'

function TeamLogosComp({team}) {
  const { lang } = useLang()
  const [failed, setFailed] = useState(0) // number of addresses that did not work
  const url = logosOf(team)[failed]

  return (
    <div className='d-inline-flex align-items-center'>
      <FaArrowRight className="mx-2 mirror"/>
      {url ?
        <img
          key={url}
          src={url}
          alt={`${team} logo`}
          title={nameIn(team, lang)}
          className="teamLogo mx-2"
          onError={() => setFailed(prev => prev + 1)}
        />
        :
        // No logo for this club: its name is enough to play
        <span className="teamName mx-2">{nameIn(team, lang)}</span>
      }
    </div>
  )
}

export default TeamLogosComp
