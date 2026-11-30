import type { TodoRepository } from '../application/TodoRepository'
import { normalizeStoredTodo, type TodoItem } from '../domain/todo'

const STORAGE_KEY = 'todo_app_tasks_v2'
const LEGACY_PINIA_KEY = 'todo'
const MIGRATION_FLAG_KEY = 'todo_app_migrated_v1_to_v2'

type TasksByUserMap = Record<string, TodoItem[]>

function readAllTasks(): TasksByUserMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}

    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {}
    }

    const result: TasksByUserMap = {}
    for (const [userId, items] of Object.entries(parsed)) {
      if (!Array.isArray(items)) continue
      result[userId] = items
        .map(normalizeStoredTodo)
        .filter((item): item is TodoItem => item !== null)
    }
    return result
  } catch {
    return {}
  }
}

function writeAllTasks(data: TasksByUserMap): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

function migrateLegacyTasksIfNeeded(): void {
  try {
    if (window.localStorage.getItem(MIGRATION_FLAG_KEY) === 'true') {
      return
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_PINIA_KEY)
    if (!legacyRaw) {
      window.localStorage.setItem(MIGRATION_FLAG_KEY, 'true')
      return
    }

    const legacyParsed: unknown = JSON.parse(legacyRaw)
    if (
      typeof legacyParsed !== 'object' ||
      legacyParsed === null ||
      !Array.isArray((legacyParsed as { tasks?: unknown }).tasks)
    ) {
      window.localStorage.setItem(MIGRATION_FLAG_KEY, 'true')
      return
    }

    const legacyTasks = (legacyParsed as { tasks: unknown[] }).tasks
      .map(normalizeStoredTodo)
      .filter((item): item is TodoItem => item !== null)

    if (legacyTasks.length === 0) {
      window.localStorage.setItem(MIGRATION_FLAG_KEY, 'true')
      return
    }

    const currentData = readAllTasks()

    for (const task of legacyTasks) {
      const userTasks = currentData[task.userId] ?? []
      const alreadyExists = userTasks.some(
        (existing) => existing.id === task.id
      )
      if (!alreadyExists) {
        userTasks.push(task)
      }
      currentData[task.userId] = userTasks
    }
    if (writeAllTasks(currentData)) {
      window.localStorage.setItem(MIGRATION_FLAG_KEY, 'true')
      window.localStorage.removeItem(LEGACY_PINIA_KEY)
    }
  } catch (error) {
    console.warn('Не удалось мигрировать задачи:', error)
  }
}

export function createLocalStorageTodoRepository(): TodoRepository {
  migrateLegacyTasksIfNeeded()

  return {
    getUserTasks(userId: string): TodoItem[] {
      const all = readAllTasks()
      return [...(all[userId] ?? [])]
    },

    saveUserTasks(userId: string, tasks: TodoItem[]): void {
      const all = readAllTasks()
      all[userId] = [...tasks]
      writeAllTasks(all)
    }
  }
}
