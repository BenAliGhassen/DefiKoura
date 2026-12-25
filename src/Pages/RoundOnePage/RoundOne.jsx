import React, { useState } from "react";
import AutoComp, { isFree } from "../../Components/AutoCompleteComponent/AutoComp";
import { agent } from "../../Questions/Agent";
import TimerComp from "../../Components/TimerComponent/TimerComp";
import QustionComp from "../../Components/QuestionComponent/QustionComp";
import ButtonComp from "../../Components/ButtonComponent/ButtonComp";
import { isRight } from "../../Questions/CheckAnswer";
import { Correct } from "../../Alerts/CorrectAlert";
import { Faux } from "../../Alerts/FalseAlert";
import ScoreComp from "../../Components/ScoreComponent/ScoreComp";
import { ScoreHolder } from "../../Components/ScoreHolderComponent/ScoreHolderComp";
import TourComp from "../../Components/TourComponent/TourComp";
import { useRound } from "../../Functions/useRound";
import { useTheme } from '../../Functions/useTheme'
import { useLang } from '../../Data/Lang'
import TurnPopup from '../../Components/TurnComponent/TurnPopup'
import { getMode } from "../../Data/Modes";
import { useNavigate } from "react-router-dom";
import { ToRound2 } from '../../Functions/NextRound'
import ButtonBack from "../../Components/ButtonComponent/ButtonBackComp";

const SECONDS = 30;
const NEXT_DELAY = 3700; // the popup stays 3 seconds

function RoundOne() {
  const { lang, t } = useLang()
  const mode = getMode().id
  useTheme(mode)
  const navigate = useNavigate();
  const joueur1 = localStorage.getItem("joueur1")
  const joueur2 = localStorage.getItem("joueur2")

  const [Questions] = useState(() => agent(mode, lang)) // new questions for each match
  const [rep, setRep] = useState("")
  const [scoreJ1, setScoreJ1] = useState(0)
  const [scoreJ2, setScoreJ2] = useState(0)

  const goNext = () => {
    setRep("")
    nextQuestion()
  }

  const { Qnumber, time, finished, pause, nextQuestion } = useRound({
    nbQuestions: Questions.length,
    seconds: SECONDS,
    onTimeout: () => {
      if (pause(NEXT_DELAY, goNext)) Faux(question.answer, t.timeUp)
    }
  })

  const question = Questions[Qnumber]
  const isJ1 = Qnumber % 2 === 0 // player 1 starts round 1

  const handleReponse = () => {
    if (!pause(NEXT_DELAY, goNext)) return // already answered

    if (isRight(question, rep, isFree(question.category))) {
      Correct(t.correct)
      if (isJ1) setScoreJ1(prev => prev + 1)
      else setScoreJ2(prev => prev + 1)
    } else {
      Faux(question.answer, t.wrong)
    }
  };

  if (finished) {
    return (
      <div className="gamePage">
        <ScoreComp scoreJ1={scoreJ1} scoreJ2={scoreJ2} joueur1={joueur1} joueur2={joueur2} />
        <ButtonComp text={t.next} onClick={() => ToRound2(scoreJ1, scoreJ2, navigate, "/RoundTwo")} />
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
      <AutoComp categ={question.category} setchoix={setRep} rep={rep} onSubmit={handleReponse} />
    </div>
  );
}

export default RoundOne;
