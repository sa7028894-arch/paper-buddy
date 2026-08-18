'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

type Subject = { id: string; name: string }

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [name, setName] = useState('')
  const supabase = createClient()

  async function load() {
    const { data } = await supabase.from('subjects').select('*').order('name')
    setSubjects(data ?? [])
  }

  useEffect(() => { load() }, [])

  async function addSubject() {
    if (!name) return
    await supabase.from('subjects').insert({ name })
    setName('')
    load()
  }

  async function removeSubject(id: string) {
    await supabase.from('subjects').delete().eq('id', id)
    load()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Subjects</h1>
      <div className="mb-6 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mathematics" className="flex-1 rounded border px-3 py-2 text-gray-900" />
        <button onClick={addSubject} className="rounded bg-black px-4 py-2 text-white">Add</button>
      </div>
      <ul className="space-y-2">
        {subjects.map((s) => (
          <li key={s.id} className="flex items-center justify-between rounded border bg-gray-50 px-4 py-2 text-gray-900">
            <span>{s.name}</span>
            <button onClick={() => removeSubject(s.id)} className="text-sm text-red-600">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}