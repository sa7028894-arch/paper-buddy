export type Requirement = {
  classId: string
  className: string
  subjectId: string
  subjectName: string
  teacherId: string
  teacherName: string
  periodsPerWeek: number
}

export type Slot = {
  day: string
  period: number
  classId: string
  className: string
  subjectId: string
  subjectName: string
  teacherId: string
  teacherName: string
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const PERIODS = [1, 2, 3, 4, 5, 6]

export function generateTimetable(requirements: Requirement[]): { slots: Slot[]; conflicts: string[] } {
  const slots: Slot[] = []
  const conflicts: string[] = []
  const teacherBusy = new Set<string>()
  const classBusy = new Set<string>()
  const teacherDailyCount: Record<string, number> = {}

  for (const req of requirements) {
    let placed = 0
    for (const day of DAYS) {
      for (const period of PERIODS) {
        if (placed >= req.periodsPerWeek) break
        const tKey = `${day}-${period}-${req.teacherId}`
        const cKey = `${day}-${period}-${req.classId}`
        const dayCountKey = `${day}-${req.teacherId}`

        if (teacherBusy.has(tKey) || classBusy.has(cKey)) continue
        if ((teacherDailyCount[dayCountKey] ?? 0) >= 6) continue

        teacherBusy.add(tKey)
        classBusy.add(cKey)
        teacherDailyCount[dayCountKey] = (teacherDailyCount[dayCountKey] ?? 0) + 1

        slots.push({
          day,
          period,
          classId: req.classId,
          className: req.className,
          subjectId: req.subjectId,
          subjectName: req.subjectName,
          teacherId: req.teacherId,
          teacherName: req.teacherName,
        })
        placed++
      }
    }
    if (placed < req.periodsPerWeek) {
      conflicts.push(
        `Only placed ${placed}/${req.periodsPerWeek} periods for ${req.subjectName} (${req.className}) — teacher ${req.teacherName} may be overbooked`
      )
    }
  }

  return { slots, conflicts }
}

export { DAYS, PERIODS }