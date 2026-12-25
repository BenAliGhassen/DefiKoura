import React, { useState } from 'react'
import TimerComp from '../../Components/TimerComponent/TimerComp'
import TableComp from '../../Components/TableComponent/TableComp'
import { AgentFamilly } from '../../Questions/Agent'
import QustionComp from '../../Components/QuestionComponent/QustionComp'
import AutoComp, { isFree } from '../../Components/AutoCompleteComponent/AutoComp'
import { isRight } from '../../Questions/CheckAnswer'
import { Correct } from '../../Alerts/CorrectAlert'
import { Faux } from '../../Alerts/FalseAlert'
import { ScoreHolder } from '../../Components/ScoreHolderComponent/ScoreHolderComp'
import ScoreComp from '../../Components/ScoreComponent/ScoreComp'
import TourComp from '../../Components/TourComponent/TourComp'
import ButtonBack from '../../Components/ButtonComponent/ButtonBackComp'
import { getMode } from '../../Data/Modes'
import { useRound } from '../../Functions/useRound'
import { useTheme } from '../../Functions/useTheme'
import { useLang } from '../../Data/Lang'
import TurnPopup from '../../Components/TurnComponent/TurnPopup'

const SECONDS = 70;
const NEXT_DELAY = 3700;
const POPUP_DELAY = 3000;

function RoundThree() {
  const { lang, t } = useLang()
  const mode = getMode().id
  useTheme(mode)
  const joueur1 = localStorage.getItem("joueur1");
  const joueur2 = localStorage.getItem("joueur2");

  const [questions] = useState(() => AgentFamilly(mode, lang));
  const [scoreJ1, setScoreJ1] = useState(() => Number(localStorage.getItem("ScoreJ1")) || 0);
  const [scoreJ2, setScoreJ2] = useState(() => Number(localStorage.getItem("ScoreJ2")) || 0);
  const [rep, setRep] = useState("");
  const [isJ1, setIsJ1] = useState(true); // the turn changes after each answer
  const [found, setFound] = useState([]); // indexes of the answers already given

  const goNext = () => {
    setRep("")
    setFound([])
    nextQuestion()
  }

  const { Qnumber, time, finished, pause, isPaused, nextQuestion } = useRound({
    nbQuestions: questions.length,
    seconds: SECONDS,
    sound: false, // the ticking sound lasts 30 seconds only
    onTimeout: () => {
      if (pause(NEXT_DELAY, goNext)) Faux("", t.timeUp)
    }
  })

  const question = questions[Qnumber]

  const changeTurn = () => {
    setRep("")
    setIsJ1(prev => !prev)
  }

  const handleReponse = () => {
    if (isPaused()) return // already answered

    const index = question.answers.findIndex(a => isRight(a, rep, isFree(question.category)))

    if (index === -1) {
      pause(POPUP_DELAY, changeTurn)
      Faux(t.notInTable, t.wrong);
      return
    }

    if (found.includes(index)) { // no points and same player: try something else
      pause(POPUP_DELAY, () => setRep(""))
      Faux(t.another, t.already)
      return
    }

    if (isJ1) setScoreJ1(prev => prev + 1)
    else setScoreJ2(prev => prev + 1)

    const allFound = found.length + 1 === question.answers.length
    setFound([...found, index])
    pause(allFound ? NEXT_DELAY : POPUP_DELAY, () => {
      changeTurn()
      if (allFound) goNext()
    })
    Correct(t.correct)
  };

  if (finished) {
    return (
      <div className="gamePage">
        <ScoreComp final scoreJ1={scoreJ1} scoreJ2={scoreJ2} joueur1={joueur1} joueur2={joueur2} />
        <ButtonBack />
      </div>
    );
  }

  return (
    <div className="gamePage">
      <TurnPopup player={isJ1 ? 1 : 2} name={isJ1 ? joueur1 : joueur2} pause={pause} />
      <ScoreHolder home={scoreJ1} away={scoreJ2} />
      <div className="container">
        <ButtonBack />
        <TourComp joueur={isJ1 ? joueur1 : joueur2} />
      </div>
      <TimerComp time={time} timeCount={SECONDS} />
      <QustionComp question={question.question} />
      <TableComp answers={question.answers} found={found} showAll={time === 0} />
      <AutoComp categ={question.category} setchoix={setRep} rep={rep} onSubmit={handleReponse} />
    </div>
  );
}

export default RoundThree;
