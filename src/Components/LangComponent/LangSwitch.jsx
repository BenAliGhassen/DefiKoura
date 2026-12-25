import React from 'react'
import { useLang } from '../../Data/Lang'
import './LangCss.css'

const LANGS = [
  { id: 'fr', name: 'Français' },
  { id: 'ar', name: 'العربية' },
];

function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className='langSwitch' role='group' aria-label='Langue / اللغة'>
      {LANGS.map(({ id, name }) => (
        <button key={id} lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}>{name}</button>
      ))}
    </div>
  )
}

export default LangSwitch
