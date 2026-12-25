import React from 'react'
import { FaFutbol, FaTrophy, FaGlobeAfrica, FaLightbulb, FaBook, FaAtom, FaQuestion, FaPalette, FaTshirt, FaMedal, FaBrain, FaPuzzlePiece, FaShapes } from 'react-icons/fa'
import { GiBee, GiHoneycomb, GiHoneypot, GiWhistle, GiRunningShoe, GiFlowerPot } from 'react-icons/gi'
import { MODES } from '../../Data/Modes'
import { useLang } from '../../Data/Lang'
import Scatter from '../ScatterComponent/Scatter'
import ref from '../../Images/arbitre.png'
import './ModesCss.css'

const SCATTERED = {
  football: [
    [FaFutbol, 88, 10, 58, 15], [FaTrophy, 62, 7, 32, -12], [GiWhistle, 91, 38, 44, 20], [FaTshirt, 8, 46, 34, -18],
    [GiRunningShoe, 88, 66, 46, -15], [FaMedal, 10, 74, 34, 12], [FaFutbol, 14, 94, 46, 0], [FaTrophy, 86, 92, 40, 14],
  ],
  general: [
    [FaGlobeAfrica, 88, 10, 56, 10], [FaLightbulb, 64, 7, 30, -14], [FaAtom, 91, 38, 40, 0], [FaBook, 8, 46, 32, -16],
    [FaPalette, 88, 66, 40, 12], [FaQuestion, 10, 74, 32, -14], [FaBook, 14, 94, 40, 14], [FaGlobeAfrica, 86, 92, 38, -8],
  ],
  bee: [
    [GiBee, 88, 10, 58, 20], [GiHoneycomb, 64, 8, 36, 0], [GiHoneypot, 91, 38, 44, -10], [GiBee, 8, 46, 34, -25],
    [GiFlowerPot, 88, 66, 42, 8], [GiHoneycomb, 10, 74, 40, 15], [GiBee, 14, 94, 44, 10], [GiHoneycomb, 86, 92, 52, 0],
  ],
  logic: [
    [FaBrain, 88, 10, 56, 10], [FaPuzzlePiece, 64, 7, 32, -14], [FaShapes, 91, 38, 42, 0], [FaLightbulb, 8, 46, 32, -16],
    [FaPuzzlePiece, 88, 66, 44, 16], [FaQuestion, 10, 74, 32, -14], [FaBrain, 14, 94, 44, -10], [FaShapes, 86, 92, 42, 8],
  ],
};

function ModesComp({ onChoose }) {
  const { t } = useLang()
  return (
    <div className='modes'>
      <div className='modesTitle'>
        <img src={ref} alt='' className='modesRef' />
        <h1>{t.choose}</h1>
      </div>
      <div className='modesGrid'>
        {MODES.map(({ id, icon, first }) => {
          const { title, text, rules } = t.modes[id]
          return (
            <section key={id} className={`modeBox mode-${id}`}>
              <Scatter items={SCATTERED[id]} />
              <h2><span aria-hidden='true'>{icon}</span> {title}</h2>
              <p>{text}</p>
              <ol>
                {rules.map(rule => <li key={rule}>{rule}</li>)}
              </ol>
              <button className='modePlay' aria-label={t.playMode(title)} onClick={() => onChoose({ id, first })}>{t.play}</button>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default ModesComp
