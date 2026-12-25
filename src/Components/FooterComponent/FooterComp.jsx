import React from 'react'
import { useLang } from '../../Data/Lang'

function FooterComp() {
  const { t } = useLang()
  return (
    <div className="d-flex flex-wrap gap-2 justify-content-between text-white px-3 py-2 bg-dark">
      <p className="mb-0">{t.madeWith}</p>
      <p className="mb-0 small">
        {t.questionsBy} <a className="text-white" href="https://www.openquizzdb.org" target="_blank" rel="noreferrer">OpenQuizzDB</a>
        {' '}(<a className="text-white" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>)
      </p>
      <p className="mb-0">© Ghassen Ben Ali</p>
    </div>
  )
}

export default FooterComp
