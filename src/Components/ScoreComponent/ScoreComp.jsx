import React from 'react'
import { useLang } from '../../Data/Lang'

// final: last page of the match, with the winner
function ScoreComp({scoreJ1,scoreJ2,joueur1,joueur2,final}) {
  const { t } = useLang()

  const result = scoreJ1 === scoreJ2
    ? t.draw
    : t.wins(scoreJ1 > scoreJ2 ? joueur1 : joueur2)

  return (
    <div>
      <div className="container d-flex flex-column justify-content-center align-items-center text-center" style={{ height: "75vh" }}>
        {final && <h1 className="mb-4">{result}</h1>}
        <h1>
          {t.score}
          <span className="mx-4">{joueur1}</span>
          {scoreJ1} - {scoreJ2}
          <span className="mx-4">{joueur2}</span>
        </h1>
      </div>
    </div>
  )
}

export default ScoreComp
