import React from 'react'
import './Home.css'
import NavBarComp from '../../Components/NavBarComponent/NavBarComp'
import AboutComp from '../../Components/AboutComponent/AboutComp'
import ModesComp from '../../Components/ModesComponent/ModesComp'
import FooterComp from '../../Components/FooterComponent/FooterComp'
import Scatter from '../../Components/ScatterComponent/Scatter'
import Bee from '../../Components/ScatterComponent/Bee'
import Book from '../../Components/ScatterComponent/Book'
import { useTheme } from '../../Functions/useTheme'
import { useNavigate } from 'react-router-dom'
import ball from '../../Images/ftball.png'

const Ball = ({ size }) => <img src={ball} alt='' width={size} height={size} />

const RED = { color: '#d9483b' }
const GREEN = { color: '#2a9d63' }

// On the sides and between the sections, away from the texts
const SCATTERED = [
  [Bee, 40, 5, 52, -12], [Book, 58, 7, 44, 14], [Ball, 72, 14, 46],
  [Ball, 6, 14, 54], [Book, 16, 23, 50, -16, RED], [Bee, 27, 12, 44, 14],
  [Bee, 5, 33, 58, -18], [Ball, 20, 40, 42], [Book, 33, 33, 42, 18, GREEN],
  [Bee, 68, 31, 50, 16], [Book, 80, 40, 46, -14], [Ball, 94, 38, 56],
  [Book, 3, 56, 46, 12], [Ball, 97, 58, 44], [Bee, 3, 75, 50, 10], [Book, 97, 78, 48, -12, RED],
  [Ball, 14, 92, 46], [Bee, 35, 93, 50, -14], [Book, 57, 92, 44, 16, GREEN], [Bee, 86, 92, 54, 12],
];

function Home() {
  const navigate = useNavigate()
  useTheme('home')

  const choose = (mode) => {
    localStorage.setItem('mode', mode.id)
    navigate('/Register')
  }

  return (
    <div className='homePage'>
      <Scatter items={SCATTERED} />
      <NavBarComp/>
      <AboutComp/>
      <ModesComp onChoose={choose}/>
      <FooterComp/>
    </div>
  )
}

export default Home
