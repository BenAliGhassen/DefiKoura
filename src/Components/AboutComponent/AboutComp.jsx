import React from 'react'
import './AboutCss.css'
import dinho from '../../Images/dinho10.png'
import ball from '../../Images/ftball.png'
import { useLang } from '../../Data/Lang'

function AboutComp() {
  const { t } = useLang()
  return (
    <div className='About'>
      <img src={dinho} alt='ronaldinho' className='Dinho' />

      <div className='reglesCont'>
        <img src={ball} alt='' className='ball2' />
        <h1 className='title mt-auto mb-2'>{t.what}</h1>
      </div>

      <p className='aboutText'>
        {t.about[0]}
        <br/>
        {t.about[1]}
      </p>
    </div>
  )
}

export default AboutComp
