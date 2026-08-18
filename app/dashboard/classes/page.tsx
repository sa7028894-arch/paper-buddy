'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

type ClassRow = { id: string; name: string; room: string }

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [name, setName] = useState('')
  const [room, setRoom] = useState('')
  const supabase = createClient()

  async function load() {
    const { data } = await supabase.from('classes').select('*').order('name')
    setClasses(data ?? [])
  }

  useEffect(() => { load() }, [])

  async function addClass() {
    if (!name) return
    await supabase.from('classes').insert({ name, room })
    setName('')
    setRoom('')
    load()
  }

  async function removeClass(id: string) {
    await supabase.from('classes').delete().eq('id', id)
    load()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Classes</h1>
      <div className="mb-6 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Grade 8 - A" className="flex-1 rounded border px-3 py-2 text-gray-900" />
        <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="Room" className="flex-1 rounded border px-3 py-2 text-gray-900" />
        <button onClick={addClass} className="rounded bg-black px-4 py-2 text-white">Add</button>
      </div>
      <ul className="space-y-2">
        {classes.map((c) => (
          <li key={c.id} className="flex items-center justify-between rounded border bg-gray-50 px-4 py-2 text-gray-900">
            <span>{c.name} — Room {c.room}</span>
            <button onClick={() => removeClass(c.id)} className="text-sm text-red-600">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}