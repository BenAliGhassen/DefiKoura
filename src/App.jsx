import './App.css';
import Home from './Pages/HomePages/Home';
import PageOne from './Pages/PagesOne/PageOne';
import RoundOne from './Pages/RoundOnePage/RoundOne';
import RoundThree from './Pages/RoundThreePage/RoundThree';
import RoundTwo from './Pages/RoundTowPage/RoundTwo';
import BeeHive from './Pages/BeeHivePage/BeeHive';
import Logic from './Pages/LogicPage/Logic';
import { LangProvider } from './Data/Lang';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';

// A round needs two players: without them, go and register first
function Match({ children }) {
  const ready = localStorage.getItem('joueur1') && localStorage.getItem('joueur2');
  return ready ? children : <Navigate to='/Register' replace />;
}

// HashRouter (…/DefiKoura/#/RoundOne): GitHub Pages only knows index.html,
// so refreshing …/RoundOne gave a 404
function App() {
  return (
    <LangProvider>
    <div className="App">
      <HashRouter>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/Register' element={<PageOne />} />
          <Route path='/RoundOne' element={<Match><RoundOne /></Match>} />
          <Route path='/RoundTwo' element={<Match><RoundTwo /></Match>} />
          <Route path='/RoundThree' element={<Match><RoundThree /></Match>} />
          <Route path='/BeeHive' element={<Match><BeeHive /></Match>} />
          <Route path='/Logic' element={<Match><Logic /></Match>} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </HashRouter>
    </div>
    </LangProvider>
  );
}

export default App;
