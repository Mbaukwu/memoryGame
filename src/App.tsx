import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import { GamePage } from "./pages/GamePage";
import { HomePage } from "./pages/HomePage";
import { InstructionsPage } from "./pages/InstructionsPage";
import { ScoresPage } from "./pages/ScoresPage";
import { soundManager } from "./utils/soundUtils";

function App() {
  useEffect(() => {
    void soundManager.preloadSounds();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/scores" element={<ScoresPage />} />
        <Route path="/instructions" element={<InstructionsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
