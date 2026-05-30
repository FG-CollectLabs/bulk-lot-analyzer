import { useEffect } from 'react'
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Analyzer } from './pages/Analyzer'
import { History } from './pages/History'
import { useSettingsStore } from './store/useSettingsStore'
import { AuthGate } from './components/AuthGate'

function NavBar() {
  const cls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1 rounded text-sm ${isActive ? 'bg-sky-700 text-white' : 'text-slate-300 hover:bg-slate-800'}`
  return (
    <nav className="border-b border-slate-800 px-6 py-2 flex gap-2 bg-slate-950/60 sticky top-0 z-10">
      <NavLink to="/" end className={cls}>Analyzer</NavLink>
      <NavLink to="/history" className={cls}>History</NavLink>
    </nav>
  )
}

export default function App() {
  const load = useSettingsStore(s => s.load)
  useEffect(() => { load() }, [load])

  return (
    <AuthGate>
      <HashRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<Analyzer />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </HashRouter>
    </AuthGate>
  )
}
