import { addDays, differenceInCalendarDays, format } from 'date-fns'
import { useCallback, useMemo } from 'react'

const formatDate = (date) => format(date, 'yyyy-MM-dd')

const normalizeSubjects = (subjects) =>
  subjects
    .filter((subject) => subject.name.trim())
    .flatMap((subject) =>
      subject.topics
        .split(',')
        .map((topic) => topic.trim())
        .filter(Boolean)
        .map((topic) => ({
          subject: subject.name.trim(),
          title: topic,
          estimatedHours: Math.max(1, Math.min(3, Math.ceil(topic.length / 30))),
        })),
    )

const scheduleTopic = (topic, dueDate, intervalDays) => ({
  title: `${topic.title} — review`,
  subject: topic.subject,
  topic: topic.title,
  type: 'revision',
  dueDate: formatDate(addDays(dueDate, intervalDays)),
  revisionDay: intervalDays,
  status: 'pending',
  plannedHours: 0.5,
})

export const useStudyPlanner = ({ subjects, examDate, hoursPerDay }) => {
  const plan = useMemo(() => {
    const topics = normalizeSubjects(subjects)
    const today = new Date()
    const deadline = examDate ? new Date(examDate) : null

    if (!deadline || !topics.length || Number.isNaN(deadline.getTime())) {
      return {
        dailyPlan: [],
        revisionPlan: [],
        summary: { totalTopics: 0, dailyBudget: 0, totalDays: 0 },
      }
    }

    const totalDays = Math.max(1, differenceInCalendarDays(deadline, today) + 1)
    const dailyBudget = Math.max(1, hoursPerDay || 3)
    const workDays = Array.from({ length: totalDays }, (_, index) => ({
      date: formatDate(addDays(today, index)),
      remainingHours: dailyBudget,
      tasks: [],
    }))

    topics.forEach((topic) => {
      const item = {
        title: `${topic.title}`,
        subject: topic.subject,
        topic: topic.title,
        type: 'study',
        dueDate: '',
        status: 'pending',
        plannedHours: topic.estimatedHours,
      }
      let assigned = false
      for (const day of workDays) {
        if (day.remainingHours >= item.plannedHours) {
          item.dueDate = day.date
          day.tasks.push(item)
          day.remainingHours -= item.plannedHours
          assigned = true
          break
        }
      }
      if (!assigned) {
        const overflowDay = workDays[workDays.length - 1]
        item.dueDate = overflowDay.date
        overflowDay.tasks.push(item)
      }
    })

    const revisionPlan = workDays.flatMap((day) =>
      day.tasks.flatMap((task) =>
        [1, 3, 7].map((interval) => scheduleTopic(task, new Date(day.date), interval)),
      ),
    )

    return {
      dailyPlan: workDays,
      revisionPlan,
      summary: {
        totalTopics: topics.length,
        totalDays,
        dailyBudget,
        totalStudyHours: topics.reduce((sum, topic) => sum + topic.estimatedHours, 0),
      },
    }
  }, [subjects, examDate, hoursPerDay])

  const createPlan = useCallback(() => plan, [plan])
  return { ...plan, createPlan }
}
