import React, { useState } from 'react'
import { AgentLogic, NB_LEVELS } from '../../Questions/Agent'
import { isRight } from '../../Questions/CheckAnswer'
import { useRound } from '../../Functions/useRound'
import { useTheme } from '../../Functions/useTheme'
import { useLang } from '../../Data/Lang'
import { Correct } from '../../Alerts/CorrectAlert'
import { Faux } from '../../Alerts/FalseAlert'
import AutoComp from '../../Components/AutoCompleteComponent/AutoComp'
import ButtonBack from '../../Components/ButtonComponent/ButtonBackComp'
import QustionComp from '../../Components/QuestionComponent/QustionComp'
import ScoreComp from '../../Components/ScoreComponent/ScoreComp'
import { ScoreHolder } from '../../Components/ScoreHolderComponent/ScoreHolderComp'
import TimerComp from '../../Components/TimerComponent/TimerComp'
import TourComp from '../../Components/TourComponent/TourComp'
import TurnPopup from '../../Components/TurnComponent/TurnPopup'
import './Logic.css'

// Time for each level, from the easiest to the hardest
const SECONDS = [25, 30, 35, 40, 50, 60, 75, 90];
const POPUP = 3000;
const WHY_POPUP = 6500;    // longer, to read the explanation
const AFTER_POPUP = 700;

// Two questions per level, one for each player: 0 and 1 are level 1, 2 and 3 are level 2...
const levelOf = Qnumber => Math.min(Math.floor(Qnumber / 2), NB_LEVELS - 1)

function Logic() {
  const { lang, t } = useLang()
  useTheme('logic')
  const names = [localStorage.getItem('joueur1'), localStorage.getItem('joueur2')]

  const [levels] = useState(() => AgentLogic(lang)) // for each level: two questions and two spare ones
  const [rep, setRep] = useState('')
  const [scores, setScores] = useState([0, 0])
  const [jokers, setJokers] = useState([null, null]) // the question number where each joker was used

  const { Qnumber, time, finished, pause, isPaused, nextQuestion, addTime } = useRound({
    nbQuestions: NB_LEVELS * 2,
    seconds: SECONDS[0],
    onTimeout: () => miss(t.timeUp),
  })

  const level = levelOf(Qnumber)
  const seconds = SECONDS[level]
  const player = Qnumber % 2
  const points = level + 1
  const question = levels[level][player + (jokers[player] === Qnumber ? 2 : 0)]

  const goNext = () => {
    setRep('')
    nextQuestion(SECONDS[levelOf(Qnumber + 1)])
  }

  const miss = (title) => {
    const stay = question.why ? WHY_POPUP : POPUP
    if (pause(stay + AFTER_POPUP, goNext)) {
      Faux([t.answerWas(question.answer), question.why].filter(Boolean).join('\n'), title, stay)
    }
  }

  const handleReponse = () => {
    if (isPaused()) return // already answered
    if (!isRight(question, rep, true)) {
      miss(t.wrong)
      return
    }
    pause(POPUP + AFTER_POPUP, goNext)
    setScores(scores.map((score, i) => (i === player ? score + points : score)))
    Correct(t.logic.won(points))
  }

  // Once per match: another question of the same level, with all the time
  const useJoker = () => {
    if (isPaused() || jokers[player] !== null) return
    setJokers(jokers.map((joker, i) => (i === player ? Qnumber : joker)))
    setRep('')
    addTime(seconds, seconds)
  }

  if (finished) {
    return (
      <div className='gamePage'>
        <ScoreComp final scoreJ1={scores[0]} scoreJ2={scores[1]} joueur1={names[0]} joueur2={names[1]} />
        <ButtonBack />
      </div>
    )
  }

  const visual = question.visual || []

  return (
    <div className='gamePage logicPage'>
      <TurnPopup player={player + 1} name={names[player]} pause={pause} />
      <ScoreHolder home={scores[0]} away={scores[1]} />
      <div className='container'>
        <ButtonBack />
        <TourComp joueur={names[player]} />
      </div>

      <ol className='levels' aria-label={t.logic.level(level + 1, NB_LEVELS)}>
        {SECONDS.map((_, i) => (
          <li key={i} className={i === level ? 'levelNow' : i < level ? 'levelDone' : ''}>{i + 1}</li>
        ))}
      </ol>
      <p className='levelText'>{t.logic.level(level + 1, NB_LEVELS)} · {t.logic.points(points)}</p>

      <TimerComp time={time} timeCount={seconds} />
      <QustionComp question={question.question} />
      {visual.length > 0 &&
        // Numbers and signs are read from left to right, Arabic letters from right to left
        <div className='visual' dir={/[ء-ي]/.test(visual.join('')) ? 'rtl' : 'ltr'}>
          {visual.map((line, i) => <div key={i}>{line}</div>)}
        </div>
      }
      <AutoComp key={question.question} categ='free' setchoix={setRep} rep={rep} onSubmit={handleReponse} />
      <button className='joker' disabled={jokers[player] !== null} onClick={useJoker}>
        🃏 {jokers[player] === null ? t.logic.joker : t.logic.jokerUsed}
      </button>
    </div>
  )
}

export default Logic
