export type TodoPriority = 0 | 1 | 2 | 3

export interface TodoItem {
  id: string
  userId: string
  title: string
  done: boolean
  startDate?: string
  dueDate?: string
  priority: TodoPriority
  tags: string[]
}

export interface TodoDraft {
  title: string
  startDate?: string
  dueDate?: string
  priority?: number
  tags?: string[]
}

export type ValidationResult<T> =
  { ok: true; value: T } | { ok: false; error: string }

export const PRIORITY_LABELS: Record<TodoPriority, string> = {
  0: 'Низкий',
  1: 'Обычный',
  2: 'Высокий',
  3: 'Срочный'
}

export function isValidPriority(value: unknown): value is TodoPriority {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 3
  )
}

export function isValidDateString(value: string): boolean {
  if (!value.trim()) return false
  const timestamp = Date.parse(value)
  return !Number.isNaN(timestamp)
}

export function normalizeTags(tags?: string[]): string[] {
  if (!Array.isArray(tags)) return []
  const seen = new Set<string>()
  const result: string[] = []

  for (const raw of tags) {
    if (typeof raw !== 'string') continue
    const trimmed = raw.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      result.push(trimmed)
    }
  }

  return result
}

export function validateTodoDraft(draft: TodoDraft): ValidationResult<{
  title: string
  startDate?: string
  dueDate?: string
  priority: TodoPriority
  tags: string[]
}> {
  const title = draft.title.trim()
  if (!title) {
    return { ok: false, error: 'Название задачи не может быть пустым' }
  }

  const rawPriority = draft.priority ?? 0
  if (!isValidPriority(rawPriority)) {
    return {
      ok: false,
      error: 'Приоритет должен быть целым числом от 0 до 3'
    }
  }

  const startDate = draft.startDate?.trim() || undefined
  const dueDate = draft.dueDate?.trim() || undefined

  if (startDate !== undefined && !isValidDateString(startDate)) {
    return { ok: false, error: 'Указана некорректная дата начала' }
  }

  if (dueDate !== undefined && !isValidDateString(dueDate)) {
    return { ok: false, error: 'Указана некорректная дата дедлайна' }
  }

  if (startDate !== undefined && dueDate !== undefined) {
    if (Date.parse(dueDate) < Date.parse(startDate)) {
      return {
        ok: false,
        error: 'Дедлайн не может быть раньше даты начала'
      }
    }
  }

  return {
    ok: true,
    value: {
      title,
      startDate,
      dueDate,
      priority: rawPriority,
      tags: normalizeTags(draft.tags)
    }
  }
}

export function normalizeStoredTodo(raw: unknown): TodoItem | null {
  if (typeof raw !== 'object' || raw === null) return null
  const record = raw as Record<string, unknown>

  if (
    typeof record.id !== 'string' ||
    typeof record.userId !== 'string' ||
    typeof record.title !== 'string' ||
    typeof record.done !== 'boolean'
  ) {
    return null
  }

  const title = record.title.trim()
  if (!title) return null

  const priority: TodoPriority = isValidPriority(record.priority)
    ? record.priority
    : 0

  const startDate =
    typeof record.startDate === 'string' && isValidDateString(record.startDate)
      ? record.startDate
      : undefined

  const dueDate =
    typeof record.dueDate === 'string' && isValidDateString(record.dueDate)
      ? record.dueDate
      : undefined

  const tags = Array.isArray(record.tags)
    ? normalizeTags(
        record.tags.filter((item): item is string => typeof item === 'string')
      )
    : []

  return {
    id: record.id,
    userId: record.userId,
    title,
    done: record.done,
    startDate,
    dueDate,
    priority,
    tags
  }
}
