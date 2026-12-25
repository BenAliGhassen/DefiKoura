import React, { useState } from "react";
import TimerComp from "../../Components/TimerComponent/TimerComp";
import { useNavigate } from 'react-router-dom';
import { ScoreHolder } from "../../Components/ScoreHolderComponent/ScoreHolderComp";
import { AgentCarrer } from "../../Questions/Agent";
import AutoComp from "../../Components/AutoCompleteComponent/AutoComp";
import CluesComp from "../../Components/CluesComponent/CluesComp";
import TeamLogosComp from "../../Components/TeamLogosComponent/TeamLogosComp";
import { isRight } from "../../Questions/CheckAnswer";
import ButtonComp from "../../Components/ButtonComponent/ButtonComp";
import { Correct } from "../../Alerts/CorrectAlert";
import { Faux } from "../../Alerts/FalseAlert";
import ScoreComp from "../../Components/ScoreComponent/ScoreComp";
import TourComp from "../../Components/TourComponent/TourComp";
import { ToRound2 } from '../../Functions/NextRound'
import ButtonBack from "../../Components/ButtonComponent/ButtonBackComp";
import { getMode } from "../../Data/Modes";
import { useRound } from "../../Functions/useRound";
import { useTheme } from '../../Functions/useTheme'
import { useLang } from '../../Data/Lang'
import TurnPopup from '../../Components/TurnComponent/TurnPopup'

const SECONDS = 30;
const TRIES = 2;
const CLUE_SECONDS = 6;
const NEXT_DELAY = 3700;
const RETRY_DELAY = 3000;

function RoundTwo() {
  const { lang, t } = useLang()
  const mode = getMode().id
  useTheme(mode)
  const navigate = useNavigate();
  const joueur1 = localStorage.getItem("joueur1")
  const joueur2 = localStorage.getItem("joueur2")

  const [careers] = useState(() => AgentCarrer(mode, lang)) // { answer, aliases } + teams (football) or clues (general)
  const [tries, setTries] = useState(TRIES)
  const [rep, setRep] = useState("")
  const [scoreJ1, setScoreJ1] = useState(() => Number(localStorage.getItem("ScoreJ1")) || 0)
  const [scoreJ2, setScoreJ2] = useState(() => Number(localStorage.getItem("ScoreJ2")) || 0)

  const goNext = () => {
    setRep("")
    setTries(TRIES) // the next player always starts with all the tries
    nextQuestion()
  }

  const { Qnumber, time, finished, pause, isPaused, nextQuestion, addTime } = useRound({
    nbQuestions: careers.length,
    seconds: SECONDS,
    onTimeout: () => {
      if (pause(NEXT_DELAY, goNext)) Faux(career.answer, t.timeUp)
    }
  })

  const career = careers[Qnumber]
  const isJ1 = Qnumber % 2 !== 0 // player 2 starts round 2

  // One more clue every CLUE_SECONDS, and all of them for the last try
  const visibleClues = tries < TRIES ? 4 : Math.min(4, 1 + Math.floor((SECONDS - time) / CLUE_SECONDS))

  const handleReponse = () => {
    if (isPaused()) return // already answered

    if (isRight(career, rep, !career.teams)) {
      pause(NEXT_DELAY, goNext)
      Correct(t.correct)
      if (isJ1) setScoreJ1(prev => prev + 1)
      else setScoreJ2(prev => prev + 1)
    } else if (tries > 1) {
      setTries(prev => prev - 1)
      if (time <= 10) addTime(8) // a little time for the last try
      pause(RETRY_DELAY)
      Faux(t.tryAgain, t.wrong)
    } else {
      pause(NEXT_DELAY, goNext)
      Faux(career.answer, t.wrong)
    }
  }

  if (finished) {
    return (
      <div className="gamePage">
        <ScoreComp scoreJ1={scoreJ1} scoreJ2={scoreJ2} joueur1={joueur1} joueur2={joueur2} />
        <ButtonComp text={t.next} onClick={() => ToRound2(scoreJ1, scoreJ2, navigate, "/RoundThree")} />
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
      {career.teams ?
        <div className="container mb-5 text-center">
          {career.teams.map((team, index) => (
            <TeamLogosComp key={`${Qnumber}-${index}`} team={team} />
          ))}
        </div>
        :
        <CluesComp clues={career.clues} visible={visibleClues} />
      }
      <AutoComp categ={career.teams ? "player" : "free"} setchoix={setRep} rep={rep} onSubmit={handleReponse} />
      {career.teams &&
        <p className="logoCredit">
          {t.logos} <a href="https://football-logos.cc" target="_blank" rel="noreferrer">football-logos.cc</a>
        </p>
      }
    </div>
  );
}

export default RoundTwo;
