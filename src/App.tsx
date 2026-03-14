import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Navigation from './components/Navigation'

const QualificationPage = lazy(() => import('./pages/QualificationPage'))
const ClosingPage = lazy(() => import('./pages/ClosingPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-apple-bg">
        <Navigation />
        <main className="flex-1 lg:ml-64 overflow-y-auto">
          <div className="lg:hidden h-16" /> {/* Mobile top bar spacer */}
          <div className="p-6 max-w-7xl mx-auto">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/qualification" element={<QualificationPage />} />
                <Route path="/closing" element={<ClosingPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/" element={<Navigate to="/qualification" replace />} />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>
    </BrowserRouter>
  )
}
