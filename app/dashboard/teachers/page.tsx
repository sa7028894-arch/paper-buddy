'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

type Teacher = { id: string; name: string; subject: string; max_periods_per_day: number }

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('')
  const supabase = createClient()

  async function load() {
    const { data } = await supabase.from('teachers').select('*').order('name')
    setTeachers(data ?? [])
  }

  useEffect(() => { load() }, [])

  async function addTeacher() {
    if (!name) return
    await supabase.from('teachers').insert({ name, subject })
    setName('')
    setSubject('')
    load()
  }

  async function removeTeacher(id: string) {
    await supabase.from('teachers').delete().eq('id', id)
    load()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Teachers</h1>
      <div className="mb-6 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Teacher name" className="flex-1 rounded border px-3 py-2 text-gray-900" />
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Primary subject" className="flex-1 rounded border px-3 py-2 text-gray-900" />
        <button onClick={addTeacher} className="rounded bg-black px-4 py-2 text-white">Add</button>
      </div>
      <ul className="space-y-2">
        {teachers.map((t) => (
          <li key={t.id} className="flex items-center justify-between rounded border bg-gray-50 px-4 py-2 text-gray-900">
            <span>{t.name} — {t.subject}</span>
            <button onClick={() => removeTeacher(t.id)} className="text-sm text-red-600">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}