import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import About from './pages/About'
import ProjectDetail from './pages/ProjectDetail'
import Work2Detail from './pages/Work2Detail'
import Work3Detail from './pages/Work3Detail'
import Work4Detail from './pages/Work4Detail'
import Work5Detail from './pages/Work5Detail'
import Work6Detail from './pages/Work6Detail'
import Work7Detail from './pages/Work7Detail'
import Work8Detail from './pages/Work8Detail'
import Work9Detail from './pages/Work9Detail'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/work/temporal-slices" element={<ProjectDetail />} />
      <Route path="/work/plant-dual-temporalities" element={<Work2Detail />} />
      <Route path="/work/temporal-mismatch" element={<Work3Detail />} />
      <Route path="/work/plant-temporal-trauma" element={<Work4Detail />} />
      <Route path="/work/changjiang-seven" element={<Work5Detail />} />
      <Route path="/work/rhetoric-of-blank" element={<Work6Detail />} />
      <Route path="/work/chair-of-memory" element={<Work7Detail />} />
      <Route path="/work/batik-vitalita" element={<Work8Detail />} />
      <Route path="/work/accept-all-voices" element={<Work9Detail />} />
    </Routes>
  )
}
