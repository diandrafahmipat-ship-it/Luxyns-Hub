import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SpellingTool from './pages/SpellingTool';
import SpeechPractice from './pages/SpeechPractice';
import FillBlanksGame from './pages/FillBlanksGame';
import MemoryGame from './pages/MemoryGame';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/alat-eja" element={<SpellingTool />} />
        <Route path="/speech-practice" element={<SpeechPractice />} />
        <Route path="/fill-blanks" element={<FillBlanksGame />} />
        <Route path="/memory-game" element={<MemoryGame />} />
      </Routes>
    </Router>
  );
}

export default App;
