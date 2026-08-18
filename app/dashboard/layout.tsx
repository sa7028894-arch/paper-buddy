'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(false)

  return (
    <div className={`flex min-h-screen ${darkMode ? 'bg-[#121212] text-[#e6dcc8]' : 'bg-[#f5f2eb] text-[#121212]'}`}>
      {/* Sidebar */}
      <aside className={`w-56 border-r p-4 flex flex-col ${darkMode ? 'border-[#2d2824] bg-[#1a1715] text-[#e6dcc8]' : 'border-[#e0d8cc] bg-[#eae3d5] text-[#121212]'}`}>
        <h2 className="mb-6 text-lg font-bold">Paper Buddy</h2>
        <nav className="space-y-2">
          <Link href="/dashboard" className="block rounded px-3 py-2 hover:opacity-75">Dashboard</Link>
          <Link href="/dashboard/documents" className="block rounded px-3 py-2 hover:opacity-75">Documents</Link>
          <Link href="/dashboard/timetable" className="block rounded px-3 py-2 hover:opacity-75">Timetable</Link>
          <Link href="/dashboard/students" className="block rounded px-3 py-2 hover:opacity-75">Students</Link>
          <Link href="/dashboard/teachers" className="block rounded px-3 py-2 hover:opacity-75">Teachers</Link>
        </nav>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        {/* Top bar with Theme Toggle */}
        <header className={`flex justify-end items-center px-8 py-4 border-b ${darkMode ? 'border-[#2d2824] bg-[#121212]' : 'border-[#e0d8cc] bg-[#f5f2eb]'}`}>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`rounded px-3 py-1.5 text-sm font-medium border transition-colors ${
              darkMode 
                ? 'border-[#333] bg-[#222] text-[#f5f2eb] hover:bg-[#333]' 
                : 'border-[#dcd4c5] bg-[#eae3d5] text-[#121212] hover:bg-[#e0d8cc]'
            }`}
          >
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </header>

        <main className={`flex-1 p-8 ${darkMode ? 'bg-[#121212] text-[#e6dcc8]' : 'bg-[#f5f2eb] text-[#121212]'}`}>
          {children}
        </main>
      </div>
    </div>
  )
}