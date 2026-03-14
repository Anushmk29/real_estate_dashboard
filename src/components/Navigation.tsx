import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function Navigation() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()

  const navItems = [
    { label: 'Qualification Calls', path: '/qualification' },
    { label: 'Closing Calls', path: '/closing' },
    { label: 'Reports', path: '/reports' },
  ]

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white border-r border-gray-200 px-6 py-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-apple-blue rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CA</span>
            </div>
            <h1 className="text-xl font-bold">CallCoach AI</h1>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-3 rounded-apple-sm font-medium transition-colors border-l-4 ${
                  isActive(item.path)
                    ? 'border-apple-blue text-apple-blue bg-blue-50'
                    : 'border-transparent text-apple-secondary hover:text-apple-primary'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-gray-200">
            <button className="w-full px-4 py-2 text-sm text-apple-secondary hover:text-apple-primary font-medium">
              ⚙️ Settings
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 flex items-center px-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-gray-100 rounded-apple-sm"
        >
          ☰
        </button>
        <div className="ml-4 flex items-center gap-2">
          <div className="w-6 h-6 bg-apple-blue rounded flex items-center justify-center">
            <span className="text-white font-bold text-xs">CA</span>
          </div>
          <h1 className="text-lg font-bold">CallCoach</h1>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 top-16 bg-white z-40 flex flex-col p-4">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`px-4 py-3 rounded-apple-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'text-apple-blue bg-blue-50'
                    : 'text-apple-secondary hover:text-apple-primary'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}
