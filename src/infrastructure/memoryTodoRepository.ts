import type { TodoRepository } from '../application/TodoRepository'
import type { TodoItem } from '../domain/todo'

export function createMemoryTodoRepository(
  initialTasks: TodoItem[] = []
): TodoRepository {
  const storage = new Map<string, TodoItem[]>()

  for (const task of initialTasks) {
    const list = storage.get(task.userId) ?? []
    list.push({ ...task, tags: [...task.tags] })
    storage.set(task.userId, list)
  }

  return {
    getUserTasks(userId: string): TodoItem[] {
      const list = storage.get(userId) ?? []
      return list.map((task) => ({ ...task, tags: [...task.tags] }))
    },

    saveUserTasks(userId: string, tasks: TodoItem[]): void {
      storage.set(
        userId,
        tasks.map((task) => ({ ...task, tags: [...task.tags] }))
      )
    }
  }
}
