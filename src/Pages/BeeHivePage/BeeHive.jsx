import React, { useState } from 'react'
import { AgentBee, rareLetters } from '../../Questions/Agent'
import { isRight } from '../../Questions/CheckAnswer'
import { makeBoard, winningPath, NB_CELLS } from '../../Functions/hive'
import { useRound } from '../../Functions/useRound'
import { useTheme } from '../../Functions/useTheme'
import { useLang } from '../../Data/Lang'
import TurnPopup from '../../Components/TurnComponent/TurnPopup'
import { Correct } from '../../Alerts/CorrectAlert'
import { Faux } from '../../Alerts/FalseAlert'
import AutoComp from '../../Components/AutoCompleteComponent/AutoComp'
import BeeHiveComp from '../../Components/BeeHiveComponent/BeeHiveComp'
import ButtonBack from '../../Components/ButtonComponent/ButtonBackComp'
import TimerComp from '../../Components/TimerComponent/TimerComp'

const SECONDS = 20;
const POPUP_DELAY = 3200; // the popup stays 3 seconds
const LAST_STEP = 3;      // 0: chooser, 1: the other steals, then the hint, 2: chooser, 3: the other

function BeeHive() {
  const { lang, t } = useLang()
  useTheme('bee')
  const names = [localStorage.getItem('joueur1'), localStorage.getItem('joueur2')]

  const [questions] = useState(() => AgentBee(lang))
  const [letters] = useState(() => makeBoard(Object.keys(questions), rareLetters(lang)))
  const [owners, setOwners] = useState(() => Array(NB_CELLS).fill(0))
  const [asked, setAsked] = useState({})        // questions already used, by letter
  const [chooser, setChooser] = useState(1)     // the player who chooses the letter
  const [current, setCurrent] = useState(null)  // { cell, question, step }
  const [rep, setRep] = useState('')

  const path = winningPath(owners, 1) || winningPath(owners, 2)
  const winner = path ? owners[path[0]] : 0

  const { time, pause, isPaused, nextQuestion: resetTime } = useRound({
    nbQuestions: Infinity,
    seconds: SECONDS,
    enabled: current !== null,
    onTimeout: () => miss(t.timeUp),
  })

  const other = player => 3 - player
  const player = current && current.step % 2 === 1 ? other(chooser) : chooser

  const choose = (cell) => {
    if (current || winner || isPaused()) return
    const letter = letters[cell]
    const list = questions[letter]
    const used = asked[letter] || 0
    setAsked({ ...asked, [letter]: used + 1 })
    setCurrent({ cell, question: list[used % list.length], step: 0 })
    setRep('')
    resetTime()
  }

  const endTurn = () => {
    setCurrent(null)
    setChooser(other(chooser)) // the players choose one after the other
  }

  const miss = (title) => {
    if (current.step === LAST_STEP) {
      pause(POPUP_DELAY, endTurn) // nobody: the cell stays free, with another question next time
      Faux(t.answerWas(current.question.answer), title)
      return
    }
    pause(POPUP_DELAY, () => {
      setCurrent({ ...current, step: current.step + 1 })
      setRep('')
      resetTime()
    })
    Faux(current.step === 1 ? t.hintComing : '', title)
  }

  const handleReponse = () => {
    if (!current || isPaused()) return
    if (!isRight(current.question, rep, true)) {
      miss(t.wrong)
      return
    }
    pause(POPUP_DELAY, () => {
      setOwners(owners.map((owner, cell) => (cell === current.cell ? player : owner)))
      endTurn()
    })
    Correct(t.correct)
  }

  const Name = ({ of }) => <bdi className={`name${of}`}>{names[of - 1]}</bdi>

  return (
    <div className='gamePage beePage'>
      {!winner && <TurnPopup player={player} name={names[player - 1]} pause={pause} />}
      <div className='container pt-3'>
        <ButtonBack />
        <p className='mt-3'>
          <Name of={1} /> {t.hive.sides1}
          <br/>
          <Name of={2} /> {t.hive.sides2}
        </p>
      </div>

      <div className='beeLayout'>
        <BeeHiveComp
          letters={letters}
          owners={owners}
          current={current?.cell}
          path={path}
          disabled={current !== null || winner !== 0}
          names={names}
          t={t}
          onChoose={choose}
        />

        <div className='beePanel' aria-live='polite'>
          {winner !== 0 && <h1>{t.wins(names[winner - 1])}</h1>}

          {!winner && !current && <h2><Name of={chooser} /> {t.hive.pick}</h2>}

          {current && (
            <>
              <h2><Name of={player} /> {t.hive.go}</h2>
              <TimerComp time={time} timeCount={SECONDS} />
              <div className='beeLetter'>{current.question.letter}</div>
              <h3>{current.question.question}</h3>
              {current.step >= 2 && <p className='beeHint'>💡 {current.question.hint}</p>}
              <AutoComp key={current.step} autoFocus setchoix={setRep} rep={rep} onSubmit={handleReponse} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default BeeHive
