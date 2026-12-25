import React from 'react'
import './NavbarCss.css'
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import { Link } from 'react-router-dom';
import LangSwitch from '../LangComponent/LangSwitch'
import ball from '../../Images/ftball.png'
function NavBarComp() {
  return (
    <Navbar>
      <Container>
        <Navbar.Brand as={Link} to="/" className='Logo' dir='ltr'>
          <img src={ball} alt='football' className='ball'/>
          <h1 className='title m-auto'>DefiKoura</h1>
          <h6 className='version mt-4 mx-2'>version 1.0</h6>
        </Navbar.Brand>
        <LangSwitch />
      </Container>
    </Navbar>
  )
}

export default NavBarComp
