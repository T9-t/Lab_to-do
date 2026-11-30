import type { TodoItem } from './todo'

export type TodoTab = 'search' | 'all' | 'today' | 'upcoming' | 'completed'

export interface TodoFilterOptions {
  tab: TodoTab
  now: Date
  searchQuery?: string
  selectedTag?: string
  showCompletedInDateTabs?: boolean
}

function compareOptionalDateAsc(a?: string, b?: string): number {
  const timeA = a ? Date.parse(a) : Number.NaN
  const timeB = b ? Date.parse(b) : Number.NaN
  const validA = !Number.isNaN(timeA)
  const validB = !Number.isNaN(timeB)

  if (validA && validB) return timeA - timeB
  if (validA) return -1
  if (validB) return 1
  return 0
}

export function sortTodos(tasks: readonly TodoItem[]): TodoItem[] {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) {
      return Number(a.done) - Number(b.done)
    }
    if (b.priority !== a.priority) {
      return b.priority - a.priority
    }
    const dueDiff = compareOptionalDateAsc(a.dueDate, b.dueDate)
    if (dueDiff !== 0) return dueDiff

    return compareOptionalDateAsc(a.startDate, b.startDate)
  })
}

export function isSameLocalDay(
  dateStr: string | undefined,
  now: Date
): boolean {
  if (!dateStr) return false
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return false

  return (
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate()
  )
}

export function isInCurrentLocalWeek(
  dateStr: string | undefined,
  now: Date
): boolean {
  if (!dateStr) return false
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return false

  const dayOfWeek = (now.getDay() + 6) % 7

  const weekStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - dayOfWeek,
    0,
    0,
    0,
    0
  )
  const weekEnd = new Date(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate() + 6,
    23,
    59,
    59,
    999
  )

  const time = parsed.getTime()
  return time >= weekStart.getTime() && time <= weekEnd.getTime()
}

export function filterTodos(
  tasks: readonly TodoItem[],
  options: TodoFilterOptions
): TodoItem[] {
  const {
    tab,
    now,
    searchQuery = '',
    selectedTag = '',
    showCompletedInDateTabs = false
  } = options

  const query = searchQuery.trim().toLowerCase()
  const tagFilter = selectedTag.trim().toLowerCase()

  const filtered = tasks.filter((task) => {
    switch (tab) {
      case 'search': {
        if (task.done) return false
        if (query && !task.title.toLowerCase().includes(query)) {
          return false
        }
        if (
          tagFilter &&
          !task.tags.some((t) => t.toLowerCase() === tagFilter)
        ) {
          return false
        }
        return true
      }

      case 'all':
        return true

      case 'today': {
        if (!showCompletedInDateTabs && task.done) return false
        return isSameLocalDay(task.dueDate, now)
      }

      case 'upcoming': {
        if (!showCompletedInDateTabs && task.done) return false
        return isInCurrentLocalWeek(task.dueDate, now)
      }

      case 'completed':
        return task.done
    }
  })

  return sortTodos(filtered)
}

export function extractUserTags(tasks: readonly TodoItem[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const task of tasks) {
    for (const tag of task.tags) {
      const key = tag.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        result.push(tag)
      }
    }
  }

  return result.sort((a, b) => a.localeCompare(b, 'ru'))
}
