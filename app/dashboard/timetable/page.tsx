'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { generateTimetable, DAYS, PERIODS, Requirement, Slot } from '@/lib/timetable'

type Teacher = { id: string; name: string }
type ClassRow = { id: string; name: string }
type Subject = { id: string; name: string }

export default function TimetablePage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [requirements, setRequirements] = useState<Requirement[]>([])
  const [slots, setSlots] = useState<Slot[]>([])
  const [conflicts, setConflicts] = useState<string[]>([])
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedTeacher, setSelectedTeacher] = useState('')
  const [periodsPerWeek, setPeriodsPerWeek] = useState(3)
  const supabase = createClient()

  async function loadBaseData() {
    const [{ data: t }, { data: c }, { data: s }] = await Promise.all([
      supabase.from('teachers').select('id, name'),
      supabase.from('classes').select('id, name'),
      supabase.from('subjects').select('id, name'),
    ])
    setTeachers(t ?? [])
    setClasses(c ?? [])
    setSubjects(s ?? [])
  }

  async function loadExistingSlots() {
    const { data } = await supabase
      .from('timetable_slots')
      .select('day, period, class_id, subject_id, teacher_id, classes(name), subjects(name), teachers(name)')
    if (data) {
      const mapped: Slot[] = data.map((row: any) => ({
        day: row.day,
        period: row.period,
        classId: row.class_id,
        className: row.classes?.name ?? '',
        subjectId: row.subject_id,
        subjectName: row.subjects?.name ?? '',
        teacherId: row.teacher_id,
        teacherName: row.teachers?.name ?? '',
      }))
      setSlots(mapped)
    }
  }

  useEffect(() => {
    loadBaseData()
    loadExistingSlots()
  }, [])

  function addRequirement() {
    const cls = classes.find((c) => c.id === selectedClass)
    const subj = subjects.find((s) => s.id === selectedSubject)
    const teach = teachers.find((t) => t.id === selectedTeacher)
    if (!cls || !subj || !teach) return

    setRequirements([
      ...requirements,
      {
        classId: cls.id,
        className: cls.name,
        subjectId: subj.id,
        subjectName: subj.name,
        teacherId: teach.id,
        teacherName: teach.name,
        periodsPerWeek,
      },
    ])
  }

  async function handleGenerate() {
    const result = generateTimetable(requirements)
    setSlots(result.slots)
    setConflicts(result.conflicts)

    // clear old slots and insert new ones
    await supabase.from('timetable_slots').delete().neq('id', '00000000-0000-0000-0000-000000000000')

    if (result.slots.length > 0) {
      await supabase.from('timetable_slots').insert(
        result.slots.map((s) => ({
          day: s.day,
          period: s.period,
          class_id: s.classId,
          subject_id: s.subjectId,
          teacher_id: s.teacherId,
        }))
      )
    }

    // log conflicts as notifications
    for (const msg of result.conflicts) {
      await supabase.from('notifications').insert({
        type: 'conflict',
        message: msg,
        severity: 'warning',
      })
    }
  }

  function cellContent(day: string, period: number) {
    return slots.filter((s) => s.day === day && s.period === period)
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Smart Timetable</h1>

      <div className="mb-6 rounded border bg-gray-50 p-4">
        <h2 className="mb-3 font-semibold text-gray-900">Add requirement</h2>
        <div className="flex flex-wrap items-center gap-2">
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="rounded border px-2 py-1 text-gray-900">
            <option value="">Class</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="rounded border px-2 py-1 text-gray-900">
            <option value="">Subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)} className="rounded border px-2 py-1 text-gray-900">
            <option value="">Teacher</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input
            type="number"
            min={1}
            max={10}
            value={periodsPerWeek}
            onChange={(e) => setPeriodsPerWeek(Number(e.target.value))}
            className="w-20 rounded border px-2 py-1 text-gray-900"
          />
          <span className="text-sm text-gray-600">periods/week</span>
          <button onClick={addRequirement} className="rounded bg-black px-3 py-1 text-white">Add</button>
        </div>

        {requirements.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-gray-700">
            {requirements.map((r, i) => (
              <li key={i}>{r.className} — {r.subjectName} with {r.teacherName} ({r.periodsPerWeek}/wk)</li>
            ))}
          </ul>
        )}

        <button onClick={handleGenerate} className="mt-4 rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700">
          Generate Timetable
        </button>
      </div>

      {conflicts.length > 0 && (
        <div className="mb-4 rounded border-l-4 border-yellow-500 bg-yellow-50 p-3 text-sm text-yellow-900">
          {conflicts.map((c, i) => <p key={i}>{c}</p>)}
        </div>
      )}

      <div className="overflow-x-auto rounded border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left text-gray-900">Day</th>
              {PERIODS.map((p) => (
                <th key={p} className="border p-2 text-gray-900">Period {p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((day) => (
              <tr key={day}>
                <td className="border p-2 font-semibold text-gray-900">{day}</td>
                {PERIODS.map((period) => {
                  const entries = cellContent(day, period)
                  return (
                    <td key={period} className="border p-2 align-top">
                      {entries.length === 0 ? (
                        <span className="text-gray-300">—</span>
                      ) : (
                        entries.map((e, i) => (
                          <div key={i} className="mb-1 rounded bg-blue-50 p-1 text-gray-900">
                            <div className="font-medium">{e.subjectName}</div>
                            <div className="text-xs text-gray-600">{e.className}</div>
                            <div className="text-xs text-gray-600">{e.teacherName}</div>
                          </div>
                        ))
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}