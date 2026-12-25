import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PlayerComp from '../../Components/PlayerComponent/PlayerComp';
import NavBarComp from '../../Components/NavBarComponent/NavBarComp';
import ButtonComp from '../../Components/ButtonComponent/ButtonComp';
import VersusComp from '../../Components/VersusComponent/VersusComp';
import FieldComp from '../../Components/TextFieldsComponent/FieldComp';
import { getMode } from '../../Data/Modes';
import { useLang } from '../../Data/Lang';
import { useTheme } from '../../Functions/useTheme';
import './PageOneCss.css'

function PageOne() {

const navigate = useNavigate();
const mode = getMode()
const { t } = useLang()
useTheme(mode.id)
const [joueur1, setJoueur1] = useState("")
const [joueur2, setJoueur2] = useState("")
const ready = joueur1.trim() !== "" && joueur2.trim() !== ""

const startMatch = () => {
  localStorage.setItem("joueur1", joueur1.trim())
  localStorage.setItem("joueur2", joueur2.trim())
  localStorage.removeItem("ScoreJ1")
  localStorage.removeItem("ScoreJ2")
  navigate(mode.first)
}



  return (
    <div className='pageOne'>
      <NavBarComp />
      <h2 className='text-center text-white mt-4'>{mode.icon} {t.modes[mode.id].title}</h2>

      <div className="d-flex justify-content-between flex-wrap px-3 py-2 mt-5">
        <div className='mx-auto'>
          <PlayerComp />
          <FieldComp nb={1} setPlayer={setJoueur1} />
        </div>

      <div className="w-100 d-block d-md-none"></div>
        <VersusComp />
      <div className="w-100 d-block d-md-none"></div>

        <div className='mx-auto'>
          <PlayerComp />
          <FieldComp nb={2} setPlayer={setJoueur2}/>
        </div>
      </div>

      <div className="text-center mt-4">
        {
          ready ? <ButtonComp
          text={t.start}
          onClick={startMatch}
        /> : 
        ""
        }
      </div>
    </div>
  );
}

export default PageOne;
