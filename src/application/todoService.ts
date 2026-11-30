import {
  validateTodoDraft,
  type TodoDraft,
  type TodoItem
} from '../domain/todo'
import type { TodoRepository } from './TodoRepository'

export type ServiceResult<T> =
  { ok: true; data: T } | { ok: false; error: string }

function generateTodoId(): string {
  return (
    't_' +
    Date.now().toString(36) +
    '_' +
    Math.random().toString(36).slice(2, 6)
  )
}

export function createTodoService(repository: TodoRepository) {
  function loadUserTasks(userId: string): TodoItem[] {
    if (!userId) return []
    return repository.getUserTasks(userId)
  }

  function createTask(
    userId: string,
    draft: TodoDraft
  ): ServiceResult<TodoItem[]> {
    if (!userId) {
      return { ok: false, error: 'Пользователь не авторизован' }
    }

    const validation = validateTodoDraft(draft)
    if (!validation.ok) {
      return { ok: false, error: validation.error }
    }

    const currentTasks = repository.getUserTasks(userId)
    const newTask: TodoItem = {
      id: generateTodoId(),
      userId,
      title: validation.value.title,
      done: false,
      startDate: validation.value.startDate,
      dueDate: validation.value.dueDate,
      priority: validation.value.priority,
      tags: validation.value.tags
    }

    const updated = [...currentTasks, newTask]
    repository.saveUserTasks(userId, updated)
    return { ok: true, data: updated }
  }

  function updateTask(
    userId: string,
    taskId: string,
    draft: TodoDraft
  ): ServiceResult<TodoItem[]> {
    if (!userId) {
      return { ok: false, error: 'Пользователь не авторизован' }
    }

    const validation = validateTodoDraft(draft)
    if (!validation.ok) {
      return { ok: false, error: validation.error }
    }

    const currentTasks = repository.getUserTasks(userId)
    const index = currentTasks.findIndex((t) => t.id === taskId)
    if (index === -1) {
      return { ok: false, error: 'Задача не найдена' }
    }

    const updated = currentTasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            title: validation.value.title,
            startDate: validation.value.startDate,
            dueDate: validation.value.dueDate,
            priority: validation.value.priority,
            tags: validation.value.tags
          }
        : task
    )

    repository.saveUserTasks(userId, updated)
    return { ok: true, data: updated }
  }

  function toggleTask(
    userId: string,
    taskId: string
  ): ServiceResult<TodoItem[]> {
    if (!userId) {
      return { ok: false, error: 'Пользователь не авторизован' }
    }

    const currentTasks = repository.getUserTasks(userId)
    const exists = currentTasks.some((t) => t.id === taskId)
    if (!exists) {
      return { ok: false, error: 'Задача не найдена' }
    }

    const updated = currentTasks.map((task) =>
      task.id === taskId ? { ...task, done: !task.done } : task
    )

    repository.saveUserTasks(userId, updated)
    return { ok: true, data: updated }
  }

  function deleteTask(
    userId: string,
    taskId: string
  ): ServiceResult<TodoItem[]> {
    if (!userId) {
      return { ok: false, error: 'Пользователь не авторизован' }
    }

    const currentTasks = repository.getUserTasks(userId)
    const updated = currentTasks.filter((t) => t.id !== taskId)

    repository.saveUserTasks(userId, updated)
    return { ok: true, data: updated }
  }

  return {
    loadUserTasks,
    createTask,
    updateTask,
    toggleTask,
    deleteTask
  }
}

export type TodoService = ReturnType<typeof createTodoService>
