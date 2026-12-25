import React from 'react'
import './ButtonCss.css'
import { RiArrowGoBackFill } from "react-icons/ri";
import { useNavigate } from 'react-router-dom'
import { RemoveItems } from '../../Functions/RemoveLocalItems'
import { useLang } from '../../Data/Lang'

// Leaves the match and goes back to the home page
function ButtonBack() {
  const { t } = useLang()
  const navigate = useNavigate()
  return (
    <div className='d-flex justify-content-end'>
      <button className='btnBack' aria-label={t.back} onClick={() => RemoveItems(navigate)}>
        <RiArrowGoBackFill className='mirror' />
      </button>
    </div>
  )
}

export default ButtonBack
