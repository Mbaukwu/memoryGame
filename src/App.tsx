import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { GamePage } from './pages/GamePage';
import { InstructionsPage} from './pages/InstructionsPage';
import "./App.css"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game" element={<GamePage />} />
       
        <Route path="/instructions" element={<InstructionsPage/>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;