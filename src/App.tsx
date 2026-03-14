import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './components/Navigation'
import QualificationPage from './pages/QualificationPage'
import ClosingPage from './pages/ClosingPage'
import ReportsPage from './pages/ReportsPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-apple-bg">
        <Navigation />
        <main className="flex-1 lg:ml-64 overflow-y-auto">
          <div className="lg:hidden h-16" /> {/* Mobile top bar spacer */}
          <div className="p-6 max-w-7xl mx-auto">
            <Routes>
              <Route path="/qualification" element={<QualificationPage />} />
              <Route path="/closing" element={<ClosingPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/" element={<Navigate to="/qualification" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  )
}
