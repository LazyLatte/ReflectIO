import { Navigate, Route, Routes } from 'react-router-dom';
import About from './pages/About';
import Home from './pages/Home';
import LevelSelect from './pages/LevelSelect';
import NotFound from './pages/NotFound';
import PlayLevel from './pages/PlayLevel';
import PlayTutorial from './pages/PlayTutorial';
import Tutorials from './pages/Tutorials';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/select" element={<Navigate to="/select/easy" replace />} />
      <Route path="/select/:difficulty" element={<LevelSelect />} />
      <Route path="/play/:difficulty/:number" element={<PlayLevel />} />
      <Route path="/tutorial" element={<Tutorials />} />
      <Route path="/tutorial/:number" element={<PlayTutorial />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
